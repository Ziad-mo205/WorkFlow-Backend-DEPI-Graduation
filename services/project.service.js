const Task = require("../model/task.model");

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

module.exports = { withProgress };
