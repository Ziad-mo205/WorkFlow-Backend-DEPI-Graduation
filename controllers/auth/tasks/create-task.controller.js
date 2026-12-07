const Task = require("../../model/task.model");
const sendResponse = require("../../utils/response");
const { parseISODate } = require("../../utils/dates");
const { nextTaskCode } = require("../../services/code.service");
const {
  TASK_POPULATE,
  loadProject,
  loadAssignee,
} = require("../../services/task.service");

const createTask = async (req, res) => {
  const {
    project: projectId,
    assignee: assigneeId,
    dueDate,
    ...rest
  } = req.body;
  const [project, assignee] = await Promise.all([
    loadProject(projectId),
    loadAssignee(assigneeId),
  ]);

  const task = await Task.create({
    ...rest,
    code: await nextTaskCode(),
    project: project._id,
    assignee: assignee._id,
    dueDate: parseISODate(dueDate),
    createdBy: req.user._id,
  });

  await task.populate(TASK_POPULATE);
  return sendResponse(res, 201, "Task created.", task);
};

module.exports = createTask;
