const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nextstop', {
      serverSelectionTimeoutMS: 3000 // 3 seconds timeout
    });
    console.log(`\x1b[32m[MongoDB Connected]: ${conn.connection.host}\x1b[0m`);
    global.dbConnected = true;
  } catch (error) {
    console.error(`\x1b[31m[Database Connection Error]: ${error.message}\x1b[0m`);
    console.log('\x1b[33m[Warning]: MongoDB connection failed. NextStop will run in In-Memory Mock Database mode. Data will reset on server restart.\x1b[0m');
    global.dbConnected = false;
  }
};

module.exports = connectDB;
