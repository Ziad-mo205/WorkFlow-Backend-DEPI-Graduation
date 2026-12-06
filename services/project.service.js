const Project = require("../model/project.model");
const Task = require("../model/task.model");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");

const PROJECT_POPULATE = [
  { path: "manager", select: "name avatar jobTitle" },
  { path: "members", select: "name avatar jobTitle" },
];

const findProjectOrFail = async (id) => {
  const project = await Project.findById(id);
  if (!project) throw new ApiError(404, "Project not found.");
  return project;
};

const isProjectMember = (project, user) =>
  project.manager.equals(user._id) ||
  project.members.some((m) => m.equals(user._id));

const assertCanManageProject = (project, user) => {
  if (user.role !== "Admin" && !project.manager.equals(user._id)) {
    throw new ApiError(
      403,
      "Only the project manager or an Admin can do this.",
    );
  }
};

const assertPeopleExist = async (ids) => {
  const found = await User.countDocuments({
    _id: { $in: ids },
    status: { $ne: "Inactive" },
  });
  if (found !== ids.length) {
    throw new ApiError(
      400,
      "One or more selected people don’t exist or are inactive.",
    );
  }
};

const withProgress = async (projects) => {
  const stats = await Task.aggregate([
    { $match: { project: { $in: projects.map((p) => p._id) } } },
    {
      $group: {
        _id: "$project",
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
      },
    },
  ]);
  const byId = new Map(stats.map((s) => [String(s._id), s]));

  return projects.map((project) => {
    const { total, done } = byId.get(String(project._id)) || {
      total: 0,
      done: 0,
    };
    return {
      ...project.toJSON(),
      tasksTotal: total,
      tasksDone: done,
      progress: total ? Math.round((done / total) * 100) : 0,
    };
  });
};

module.exports = {
  PROJECT_POPULATE,
  findProjectOrFail,
  isProjectMember,
  assertCanManageProject,
  assertPeopleExist,
  withProgress,
};
