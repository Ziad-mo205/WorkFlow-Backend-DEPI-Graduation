const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const { parseISODate } = require("../../utils/dates");
const {
  PROJECT_POPULATE,
  findProjectOrFail,
  assertCanManageProject,
  assertPeopleExist,
  withProgress,
} = require("../../services/project.service");

const updateProject = async (req, res) => {
  const project = await findProjectOrFail(req.params.id);
  assertCanManageProject(project, req.user);

  const { startDate, dueDate, members, manager, ...rest } = req.body;

  project.set(rest);
  if (startDate) project.startDate = parseISODate(startDate);
  if (dueDate) project.dueDate = parseISODate(dueDate);

  if (project.startDate && project.dueDate < project.startDate) {
    const message = "Due date can’t be before the start date.";
    throw new ApiError(400, message, [{ field: "dueDate", message }]);
  }

  if (manager) project.manager = manager;
  if (members) project.members = members;

  const people = [
    ...new Set([String(project.manager), ...project.members.map(String)]),
  ];
  if (manager || members) await assertPeopleExist(people);
  project.members = people;

  await project.save();
  await project.populate(PROJECT_POPULATE);
  const [item] = await withProgress([project]);
  return sendResponse(res, 200, "Project updated.", item);
};

module.exports = updateProject;
