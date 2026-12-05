const mongoose = require("mongoose");
const Task = require("../../model/task.model.js");

const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid project ID",
        data: null,
      });
    }

    let query = Task.find({ project: projectId }).sort({ createdAt: 1 });

    if (mongoose.models.User) {
      query = query.populate("assignee", "-password");
    }

    const tasks = await query;

    return res.status(200).json({
      status: 200,
      message: "Project tasks fetched successfully",
      data: tasks,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

module.exports = getTasksByProject;