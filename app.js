const express = require("express");
const connectdb = require("./config/db.js");
require("dotenv").config();
const user_router = require("./routes/users/user.routes.js");

const app = express();

connectdb();
app.use(express.json())





app.use((req, res) => {
  return res.status(404).json({
    status: 404,
    message: "page not found",
    data: null,
  });
});

module.exports = app;
