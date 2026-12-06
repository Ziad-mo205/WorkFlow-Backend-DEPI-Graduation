const Task = require("../../model/task.model");
const sendResponse = require("../../utils/response");
const { logActivity } = require("../../services/activity.service");
const {
  findProjectOrFail,
  assertCanManageProject,
} = require("../../services/project.service");

const deleteProject = async (req, res) => {
  const project = await findProjectOrFail(req.params.id);
  assertCanManageProject(project, req.user);

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  logActivity(
    req.user._id,
    `Project deleted: ${project.name}`,
    "Project",
    project._id,
  );
  return sendResponse(res, 200, "Project deleted.");
};

module.exports = deleteProject;
