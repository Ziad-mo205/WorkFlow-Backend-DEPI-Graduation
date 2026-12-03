const mongoose = require("mongoose");

let cached_connection = null;

const connectdb = async () => {
  try {
    const MONGODB_URL = process.env.MONGODB_URL;

    if (!MONGODB_URL) {
      throw new Error("MONGODB_URL is missing in .env file");
    }

    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    if (cached_connection) {
      return cached_connection;
    }

    cached_connection = mongoose
      .connect(MONGODB_URL, {
        maxPoolSize: 5,
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      })
      .then(() => {
        console.log("DB connected successfully");
        return mongoose.connection;
      })
      .catch((err) => {
        cached_connection = null;
        console.log("DB connection failed:", err.message);
        return null;
      });

    return await cached_connection;
  } catch (e) {
    console.log(`DB disconnected due to: ${e.message}`);
  }
};

module.exports = connectdb;