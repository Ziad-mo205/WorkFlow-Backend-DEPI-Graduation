const Project = require("../../model/project.model");
const sendResponse = require("../../utils/response");

const getAllProjects = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const projects = await Project.find(filter)
      .sort({ createdAt: -1 })
      .populate("manager", "name email jobTitle")
      .populate("members", "name email jobTitle");

    return sendResponse(res, 200, "Projects fetched successfully", projects);
  } catch (err) {
    next(err);
  }
};

module.exports = getAllProjects;
