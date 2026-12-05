const mongoose = require("mongoose");
const Project = require("../../model/project.model.js");

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid project ID",
        data: null,
      });
    }

    const updatedProject = await Project.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedProject) {
      return res.status(404).json({
        status: 404,
        message: "Project not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Project updated successfully",
      data: updatedProject,
    });
  } catch (error) {
    return res.status(400).json({
      status: 400,
      message: error.message,
      data: null,
    });
  }
};

module.exports = updateProject;