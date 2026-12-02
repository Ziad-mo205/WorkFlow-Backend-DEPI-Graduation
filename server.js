const app = require("./app.js");
require("dotenv").config();

const port = process.env.PORT;

const server = app.listen(port, () => {
  console.log("Server is running");
});

server.on("error", () => {
  console.log("server down");
  process.exit(1);
});

module.exports = server;
