const Project = require("../../model/project.model");
const sendResponse = require("../../utils/response");

const createProject = async (req, res, next) => {
  try {
    const { name, description, status, priority, manager, members, startDate, dueDate } = req.body;

    const project = await Project.create({
      name,
      description,
      status,
      priority,
      manager: manager || req.user._id,
      members: members || [],
      startDate,
      dueDate,
      createdBy: req.user._id,
    });

    await project.populate([
      { path: "manager", select: "name email jobTitle" },
      { path: "members", select: "name email jobTitle" },
    ]);

    return sendResponse(res, 201, "Project created successfully", project);
  } catch (err) {
    next(err);
  }
};

module.exports = createProject;