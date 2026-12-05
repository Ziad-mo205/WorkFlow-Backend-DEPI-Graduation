const Project = require("../../model/project.model.js");

const createProject = async (req, res) => {
  try {
    const project = await Project.create(req.body);

    return res.status(201).json({
      status: 201,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    return res.status(400).json({
      status: 400,
      message: error.message,
      data: null,
    });
  }
};

module.exports = createProject;