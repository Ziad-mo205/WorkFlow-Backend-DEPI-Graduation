const Project = require("../../model/project.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");

const updateProject = async (req, res, next) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "status",
      "priority",
      "manager",
      "members",
      "startDate",
      "dueDate",
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("manager", "name email jobTitle")
      .populate("members", "name email jobTitle");

    if (!project) {
      throw new ApiError(404, "Project not found.");
    }

    return sendResponse(res, 200, "Project updated successfully", project);
  } catch (err) {
    next(err);
  }
};

module.exports = updateProject;