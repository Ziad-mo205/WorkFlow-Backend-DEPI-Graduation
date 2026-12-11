const { TASK_POPULATE, findTaskOrFail } = require("../../services/task.service");
const sendResponse = require("../../utils/response");

const getTask = async (req, res, next) => {
  try {
    const task = await findTaskOrFail(req.params.id);
    await task.populate(TASK_POPULATE);

    return sendResponse(res, 200, "Task fetched successfully", task);
  } catch (err) {
    next(err);
  }
};

module.exports = getTask;