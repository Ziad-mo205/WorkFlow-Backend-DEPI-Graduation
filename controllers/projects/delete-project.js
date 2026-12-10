const Project = require("../../model/project.model");
const Task = require("../../model/task.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");

const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      throw new ApiError(404, "Project not found.");
    }

    await Task.deleteMany({ project: project._id });

    return sendResponse(res, 200, "Project and its tasks deleted successfully", null);
  } catch (err) {
    next(err);
  }
};

module.exports = deleteProject;