const Project = require("../../model/project.model");
const sendResponse = require("../../utils/response");
const { parseISODate } = require("../../utils/dates");
const { logActivity } = require("../../services/activity.service");
const {
  PROJECT_POPULATE,
  assertPeopleExist,
  withProgress,
} = require("../../services/project.service");

const createProject = async (req, res) => {
  const { startDate, dueDate, members = [], manager, ...rest } = req.body;

  const managerId = manager || req.user.id;
  const people = [...new Set([managerId, ...members])];
  await assertPeopleExist(people);

  const project = await Project.create({
    ...rest,
    manager: managerId,
    members: people,
    startDate: startDate ? parseISODate(startDate) : undefined,
    dueDate: parseISODate(dueDate),
    createdBy: req.user._id,
  });

  logActivity(
    req.user._id,
    `New project created: ${project.name}`,
    "Project",
    project._id,
  );

  await project.populate(PROJECT_POPULATE);
  const [item] = await withProgress([project]);
  return sendResponse(res, 201, "Project created.", item);
};

module.exports = createProject;
