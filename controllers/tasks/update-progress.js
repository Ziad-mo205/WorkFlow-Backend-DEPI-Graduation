const Task = require("../../model/task.model.js");
const Project = require("../../model/project.model.js");

const updateProjectProgress = async (projectId) => {
  const tasks = await Task.find({ project: projectId });
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "Completed").length;
  const progress = total ? Math.round((done / total) * 100) : 0;

  await Project.findByIdAndUpdate(projectId, { progress });
};

module.exports = updateProjectProgress;