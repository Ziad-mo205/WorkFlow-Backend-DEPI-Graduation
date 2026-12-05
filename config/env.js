require("dotenv").config({ quiet: true });

const missing = ["MONGODB_URL", "JWT_SECRET"].filter(
  (key) => !process.env[key],
);
if (missing.length) {
  throw new Error(`Missing in .env file: ${missing.join(", ")}`);
}

const nodeEnv = process.env.NODE_ENV || "development";
if (nodeEnv === "production" && process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production");
}

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUrl: process.env.MONGODB_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim()),
};
