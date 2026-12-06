const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const {
  PROJECT_POPULATE,
  findProjectOrFail,
  isProjectMember,
  withProgress,
} = require("../../services/project.service");

const getProject = async (req, res) => {
  const project = await findProjectOrFail(req.params.id);

  if (req.user.role === "Employee" && !isProjectMember(project, req.user)) {
    throw new ApiError(403, "You are not a member of this project.");
  }

  await project.populate(PROJECT_POPULATE);
  const [item] = await withProgress([project]);
  return sendResponse(res, 200, "Project loaded.", item);
};

module.exports = getProject;
