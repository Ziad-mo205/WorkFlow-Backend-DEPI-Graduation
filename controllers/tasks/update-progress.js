const Task = require("../../model/task.model");
const Project = require("../../model/project.model");

const updateProjectProgress = async (projectId) => {
  if (!projectId) return 0;

  const [totalTasks, completedTasks] = await Promise.all([
    Task.countDocuments({ project: projectId }),
    Task.countDocuments({ project: projectId, status: "Completed" }),
  ]);

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  await Project.findByIdAndUpdate(projectId, { progress });
  return progress;
};

module.exports = updateProjectProgress;