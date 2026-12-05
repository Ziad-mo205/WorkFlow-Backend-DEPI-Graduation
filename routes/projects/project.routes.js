const express = require("express");
const router = express.Router();

const createProject = require("../../controllers/projects/create-project.js");
const getAllProjects = require("../../controllers/projects/get-all-projects.js");
const getProjectById = require("../../controllers/projects/get-project.js");
const updateProject = require("../../controllers/projects/update-project.js");
const deleteProject = require("../../controllers/projects/delete-project.js");

router.post("/", createProject);
router.get("/", getAllProjects);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

module.exports = router;