const mongoose = require("mongoose");
const Project = require("../../model/project.model.js");

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid project ID",
        data: null,
      });
    }

    let query = Project.findById(id);

    if (mongoose.models.User) {
      query = query
        .populate("manager", "-password")
        .populate("members", "-password");
    }

    const project = await query;

    if (!project) {
      return res.status(404).json({
        status: 404,
        message: "Project not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Project fetched successfully",
      data: project,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
};

module.exports = getProjectById;