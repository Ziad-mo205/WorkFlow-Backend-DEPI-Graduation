const mongoose = require("mongoose");
const Task = require("../../model/task.model.js");
const updateProjectProgress = require("./update-progress.js");

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid task ID",
        data: null,
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({
        status: 404,
        message: "Task not found",
        data: null,
      });
    }

    await updateProjectProgress(deletedTask.project);

    return res.status(200).json({
      status: 200,
      message: "Task deleted successfully",
      data: null,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

module.exports = deleteTask;