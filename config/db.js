const mongoose = require("mongoose");
const { mongodbUrl } = require("./env");

let connecting = null;

const connectdb = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!connecting) {
    connecting = mongoose
      .connect(mongodbUrl, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      })
      .then(() => {
        console.log("DB connected successfully");
        return mongoose.connection;
      })
      .catch((err) => {
        connecting = null;
        throw err;
      });
  }

  return connecting;
};

module.exports = connectdb;
