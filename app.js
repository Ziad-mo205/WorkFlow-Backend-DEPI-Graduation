const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { clientUrls } = require("./config/env");
const connectdb = require("./config/db");
const ApiError = require("./utils/ApiError");
const routes = require("./routes");
const custom_error = require("./middleware/error.middleware");

const app = express();

app.use(helmet());
app.use(cors({ origin: clientUrls }));
app.use(express.json({ limit: "1mb" }));

app.use(async (req, res, next) => {
  try {
    await connectdb();
  } catch (err) {
    console.error("DB connection failed:", err.message);
    throw new ApiError(503, "The database is unavailable. Try again shortly.");
  }
  next();
});

app.use("/api", routes);

app.use((req, res) => {
  return res.status(404).json({
    status: 404,
    message: "page not found",
    data: null,
  });
});

app.use(custom_error);

module.exports = app;
