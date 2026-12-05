const mongoose = require("mongoose");
const Task = require("../../model/task.model.js");
const updateProjectProgress = require("./update-progress.js");

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid task ID",
        data: null,
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return res.status(404).json({
        status: 404,
        message: "Task not found",
        data: null,
      });
    }

    await updateProjectProgress(updatedTask.project);

    return res.status(200).json({
      status: 200,
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    return res.status(400).json({
      status: 400,
      message: error.message,
      data: null,
    });
  }
};

module.exports = updateTask;