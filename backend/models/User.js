const { createModel } = require('./storeAdapter');

const userSchema = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'reviewer', 'admin'], default: 'customer' },
  createdAt: { type: Date, default: Date.now }
};

module.exports = createModel('User', userSchema);
