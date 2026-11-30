const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isConnectedToMongo = false;

// Local JSON store fallback directory
const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kyc_smartcheck';
  try {
    // Attempt Mongoose connection with 1-second timeout for quick local fallback
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 1000
    });
    isConnectedToMongo = true;
    console.log(`[DB] Connected successfully to MongoDB at ${uri}`);
  } catch (err) {
    console.warn(`[DB] Notice: MongoDB daemon not reachable at ${uri}.`);
    console.log(`[DB] Activating built-in persistent document store in ${DATA_DIR}. Seamless full functionality enabled!`);
    isConnectedToMongo = false;
  }
};

const getDBMode = () => (isConnectedToMongo ? 'mongodb' : 'local_store');

module.exports = { connectDB, getDBMode, DATA_DIR };
