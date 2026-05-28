const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Database Operational on Host: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connectivity Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;