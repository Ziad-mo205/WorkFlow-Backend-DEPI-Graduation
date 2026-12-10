const Task = require("../../model/task.model");
const { TASK_POPULATE } = require("../../services/task.service");
const sendResponse = require("../../utils/response");

const getProjectTasks = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.query.project;
    const { status, priority, assignee, search } = req.query;
    const filter = {};

    if (projectId) filter.project = projectId;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: 1 })
      .populate(TASK_POPULATE);

    return sendResponse(res, 200, "Tasks fetched successfully", tasks);
  } catch (err) {
    next(err);
  }
};

module.exports = getProjectTasks;