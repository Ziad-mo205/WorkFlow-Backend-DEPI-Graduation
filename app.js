const express = require("express");
const connectdb = require("./config/db.js");
const projectRoutes = require("./routes/projects/project.routes.js");
const taskRoutes = require("./routes/tasks/task.routes.js");
const app = express();

connectdb();
app.use(express.json())

app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);


app.use((req, res) => {
  return res.status(404).json({
    status: 404,
    message: "page not found",
    data: null,
  });
});

module.exports = app;
