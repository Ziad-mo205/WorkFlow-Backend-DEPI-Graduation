
const { port } = require("./config/env");
const connectdb = require("./config/db");
const app = require("./app.js");

process.on("unhandledRejection", (reason) =>
  console.error("Unhandled rejection:", reason),
);

const start = async () => {
  try {
    await connectdb();
  } catch (err) {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  }

  const server = app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });

  server.on("error", (err) => {
    console.error("Server error:", err.message);
    process.exit(1);
  });
};

start();
