const mongoose = require("mongoose");
const Task = require("../../model/task.model.js");

const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid task ID",
        data: null,
      });
    }

    let query = Task.findById(id);

    if (mongoose.models.User) {
      query = query.populate("assignee", "-password");
    }

    const task = await query;

    if (!task) {
      return res.status(404).json({
        status: 404,
        message: "Task not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Task fetched successfully",
      data: task,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

module.exports = getTaskById;