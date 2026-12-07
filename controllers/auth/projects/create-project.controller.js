const Project = require("../../model/project.model");
const User = require("../../model/user.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const { parseISODate } = require("../../utils/dates");

const createProject = async (req, res) => {
  const { startDate, dueDate, members = [], manager, ...rest } = req.body;

  const managerId = manager || req.user.id;
  const people = [...new Set([managerId, ...members])];

  const found = await User.countDocuments({
    _id: { $in: people },
    status: { $ne: "Inactive" },
  });
  if (found !== people.length) {
    throw new ApiError(
      400,
      "One or more selected people don’t exist or are inactive.",
    );
  }

  const project = await Project.create({
    ...rest,
    manager: managerId,
    members: people,
    startDate: startDate ? parseISODate(startDate) : undefined,
    dueDate: parseISODate(dueDate),
    createdBy: req.user._id,
  });

  await project.populate([
    { path: "manager", select: "name jobTitle" },
    { path: "members", select: "name jobTitle" },
  ]);
  return sendResponse(res, 201, "Project created.", project);
};

module.exports = createProject;
