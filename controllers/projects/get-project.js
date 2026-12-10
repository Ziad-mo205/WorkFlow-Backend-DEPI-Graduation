const Project = require("../../model/project.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");

const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("manager", "name email jobTitle")
      .populate("members", "name email jobTitle");

    if (!project) {
      throw new ApiError(404, "Project not found.");
    }

    return sendResponse(res, 200, "Project fetched successfully", project);
  } catch (err) {
    next(err);
  }
};

module.exports = getProject;