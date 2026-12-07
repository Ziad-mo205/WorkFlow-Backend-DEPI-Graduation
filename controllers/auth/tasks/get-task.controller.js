const sendResponse = require("../../utils/response");
const {
  TASK_POPULATE,
  findTaskOrFail,
} = require("../../services/task.service");

const getTask = async (req, res) => {
  const task = await findTaskOrFail(req.params.id);
  await task.populate(TASK_POPULATE);
  return sendResponse(res, 200, "Task loaded.", task);
};

module.exports = getTask;
