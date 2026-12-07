const sendResponse = require("../../utils/response");
const { findTaskOrFail } = require("../../services/task.service");

const deleteTask = async (req, res) => {
  const task = await findTaskOrFail(req.params.id);
  await task.deleteOne();
  return sendResponse(res, 200, "Task deleted.");
};

module.exports = deleteTask;
