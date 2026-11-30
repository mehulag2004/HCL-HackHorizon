const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { DATA_DIR } = require('../config/db');

// Helper to generate IDs
const generateId = () => {
  return new mongoose.Types.ObjectId().toString();
};

class LocalCollection {
  constructor(collectionName) {
    this.name = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    this.items = this._load();
  }

  _load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error(`Error loading store ${this.name}:`, e.message);
    }
    return [];
  }

  _save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.items, null, 2), 'utf-8');
    } catch (e) {
      console.error(`Error saving store ${this.name}:`, e.message);
    }
  }

  _match(item, query = {}) {
    if (!query || Object.keys(query).length === 0) return true;
    for (const [key, val] of Object.entries(query)) {
      if (key === '_id') {
        const itemId = String(item._id || item.id);
        const queryId = String(val?._id || val);
        if (itemId !== queryId) return false;
        continue;
      }
      if (val && typeof val === 'object' && val.$in) {
        if (!val.$in.map(String).includes(String(item[key]))) return false;
        continue;
      }
      if (val && typeof val === 'object' && val.$ne !== undefined) {
        if (item[key] === val.$ne) return false;
        continue;
      }
      if (val instanceof RegExp) {
        if (!val.test(String(item[key] || ''))) return false;
        continue;
      }
      if (item[key] !== val) return false;
    }
    return true;
  }

  _wrap(doc) {
    if (!doc) return null;
    const self = this;
    const clone = { ...doc };
    // Attach Mongoose document-like methods
    Object.defineProperty(clone, 'save', {
      enumerable: false,
      value: async function () {
        const idx = self.items.findIndex(i => String(i._id) === String(clone._id));
        if (idx !== -1) {
          self.items[idx] = { ...clone, updatedAt: new Date() };
        } else {
          self.items.push(clone);
        }
        self._save();
        return clone;
      }
    });
    return clone;
  }

  async find(query = {}) {
    this.items = this._load();
    const results = this.items.filter(item => this._match(item, query));
    const wrapped = results.map(r => this._wrap(r));
    // Provide sort and limit chaining
    const queryObj = {
      _data: wrapped,
      sort(criteria = {}) {
        const [field, order] = Object.entries(criteria)[0] || ['createdAt', -1];
        this._data.sort((a, b) => {
          const valA = a[field] || '';
          const valB = b[field] || '';
          if (valA < valB) return order === 1 ? -1 : 1;
          if (valA > valB) return order === 1 ? 1 : -1;
          return 0;
        });
        return this;
      },
      limit(n) {
        this._data = this._data.slice(0, n);
        return this;
      },
      skip(n) {
        this._data = this._data.slice(n);
        return this;
      },
      then(resolve) {
        resolve(this._data);
      }
    };
    return queryObj;
  }

  async findOne(query = {}) {
    this.items = this._load();
    const found = this.items.find(item => this._match(item, query));
    return this._wrap(found);
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(data) {
    this.items = this._load();
    const now = new Date();
    const doc = {
      _id: generateId(),
      ...data,
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now
    };
    this.items.push(doc);
    this._save();
    return this._wrap(doc);
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    this.items = this._load();
    const idx = this.items.findIndex(i => String(i._id) === String(id));
    if (idx === -1) return null;

    let target = { ...this.items[idx] };
    if (update.$set) {
      target = { ...target, ...update.$set };
    } else {
      target = { ...target, ...update };
    }
    target.updatedAt = new Date();
    this.items[idx] = target;
    this._save();
    return this._wrap(target);
  }

  async deleteOne(query = {}) {
    this.items = this._load();
    const idx = this.items.findIndex(item => this._match(item, query));
    if (idx !== -1) {
      this.items.splice(idx, 1);
      this._save();
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  }

  async countDocuments(query = {}) {
    this.items = this._load();
    return this.items.filter(item => this._match(item, query)).length;
  }
}

// Function that creates a hybrid model: returns Mongoose model if connected, else LocalCollection
function createModel(name, schemaDefinition) {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  let mongooseModel;
  try {
    mongooseModel = mongoose.model(name, schema);
  } catch (e) {
    mongooseModel = mongoose.model(name);
  }

  const localStore = new LocalCollection(name.toLowerCase() + 's');

  return new Proxy(mongooseModel, {
    get(target, prop) {
      if (mongoose.connection.readyState === 1) {
        return target[prop];
      }
      if (typeof localStore[prop] === 'function') {
        return localStore[prop].bind(localStore);
      }
      return target[prop];
    }
  });
}

module.exports = { createModel, generateId };
