const sendResponse = require("../../utils/response");
const { parseISODate } = require("../../utils/dates");
const {
  TASK_POPULATE,
  findTaskOrFail,
  loadProject,
  loadAssignee,
} = require("../../services/task.service");

const updateTask = async (req, res) => {
  const task = await findTaskOrFail(req.params.id);
  const { project, assignee, dueDate, ...rest } = req.body;

  task.set(rest);
  if (project) task.project = (await loadProject(project))._id;
  if (assignee) task.assignee = (await loadAssignee(assignee))._id;
  if (dueDate) task.dueDate = parseISODate(dueDate);

  await task.save();
  await task.populate(TASK_POPULATE);
  return sendResponse(res, 200, "Task updated.", task);
};

module.exports = updateTask;
