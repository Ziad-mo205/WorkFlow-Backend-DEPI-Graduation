const mongoose = require("mongoose");
const Task = require("../model/task.model");
const Project = require("../model/project.model");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");

const TASK_POPULATE = [
  { path: "project", select: "name" },
  { path: "assignee", select: "name jobTitle" },
  { path: "comments.user", select: "name jobTitle" },
];

const findTaskOrFail = async (idOrCode) => {
  const query = mongoose.Types.ObjectId.isValid(idOrCode)
    ? { _id: idOrCode }
    : { code: idOrCode.toUpperCase() };

  const task = await Task.findOne(query);
  if (!task) throw new ApiError(404, "Task not found.");
  return task;
};

const loadProject = async (id) => {
  const project = await Project.findById(id);
  if (!project) {
    throw new ApiError(400, "Project not found.", [
      { field: "project", message: "Project not found." },
    ]);
  }
  return project;
};

const loadAssignee = async (id) => {
  const user = await User.findById(id);
  if (!user || user.status === "Inactive") {
    const message = "Assignee not found or inactive.";
    throw new ApiError(400, message, [{ field: "assignee", message }]);
  }
  return user;
};

module.exports = { TASK_POPULATE, findTaskOrFail, loadProject, loadAssignee };