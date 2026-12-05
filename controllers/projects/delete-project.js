const mongoose = require("mongoose");
const Project = require("../../model/project.model.js");

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 400,
        message: "Invalid project ID",
        data: null,
      });
    }

    const deletedProject = await Project.findByIdAndDelete(id);

    if (!deletedProject) {
      return res.status(404).json({
        status: 404,
        message: "Project not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Project deleted successfully",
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

module.exports = deleteProject;