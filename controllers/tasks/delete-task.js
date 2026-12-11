const { findTaskOrFail } = require("../../services/task.service");
const sendResponse = require("../../utils/response");
const updateProjectProgress = require("./update-progress");

const deleteTask = async (req, res, next) => {
  try {
    const task = await findTaskOrFail(req.params.id);
    const projectId = task.project;

    await task.deleteOne();
    await updateProjectProgress(projectId);

    return sendResponse(res, 200, "Task deleted successfully", null);
  } catch (err) {
    next(err);
  }
};

module.exports = deleteTask;