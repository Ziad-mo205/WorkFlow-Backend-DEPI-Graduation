const Task = require("../../model/task.model");
const {
  TASK_POPULATE,
  loadProject,
  loadAssignee,
} = require("../../services/task.service");
const { nextTaskCode } = require("../../services/code.service");
const sendResponse = require("../../utils/response");
const updateProjectProgress = require("./update-progress");

const createTask = async (req, res, next) => {
  try {
    const { title, description, project, assignee, priority, status, dueDate } =
      req.body;

    const targetProject = await loadProject(project);
    const assigneeId = assignee || req.user._id;
    await loadAssignee(assigneeId);

    const code = await nextTaskCode();

    const task = await Task.create({
      code,
      title,
      description,
      project: targetProject._id,
      assignee: assigneeId,
      priority,
      status,
      dueDate,
      createdBy: req.user._id,
    });

    await updateProjectProgress(targetProject._id);
    await task.populate(TASK_POPULATE);

    return sendResponse(res, 201, "Task created successfully", task);
  } catch (err) {
    next(err);
  }
};

module.exports = createTask;