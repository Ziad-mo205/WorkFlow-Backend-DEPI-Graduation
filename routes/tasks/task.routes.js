const express = require("express");
const router = express.Router();

const getTasksByProject = require("../../controllers/tasks/get-project-tasks.js");
const getTaskById = require("../../controllers/tasks/get-task.js");
const createProjectTask = require("../../controllers/tasks/create-task.js");
const updateTask = require("../../controllers/tasks/update-task.js");
const deleteTask = require("../../controllers/tasks/delete-task.js");

router.get("/project/:projectId", getTasksByProject);
router.post("/project/:projectId", createProjectTask);
router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;