const mongoose = require("mongoose");

let cashed_connection = null;
const connectdb = async () => {
  try {
    const MONGODB_URL = process.env.MONGODB_URL;

    if (!MONGODB_URL) {
      throw new error("error in connection string");
    }
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }
    if (cashed_connection) { 
      return cashed_connection;
    }

    cashed_connection = mongoose
      .connect(MONGODB_URL, {
        maxPoolSize: 5,
        buffCommands: false,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000 
      })
      .then(() => {
        console.log("DB connected successfully");
        return mongoose.connection;
      })
      .catch(() => {
        console.log("DB connection failed");
        return null;
      });

    return await cashed_connection;
  } catch (e) {
    console.log(`DB dis connected due to ${e.message}`);
  }
};

module.exports = connectdb;
