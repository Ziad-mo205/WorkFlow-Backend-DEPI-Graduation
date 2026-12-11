const {
  TASK_POPULATE,
  findTaskOrFail,
  loadProject,
  loadAssignee,
} = require("../../services/task.service");
const sendResponse = require("../../utils/response");
const updateProjectProgress = require("./update-progress");

const updateTask = async (req, res, next) => {
  try {
    const task = await findTaskOrFail(req.params.id);
    const oldProjectId = task.project.toString();
    const {
      title,
      description,
      project,
      assignee,
      priority,
      status,
      dueDate,
      checklist,
    } = req.body;

    if (project !== undefined) {
      await loadProject(project);
      task.project = project;
    }
    if (assignee !== undefined) {
      await loadAssignee(assignee);
      task.assignee = assignee;
    }
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (checklist !== undefined) task.checklist = checklist;

    await task.save();

    await updateProjectProgress(task.project);
    if (oldProjectId !== task.project.toString()) {
      await updateProjectProgress(oldProjectId);
    }

    await task.populate(TASK_POPULATE);

    return sendResponse(res, 200, "Task updated successfully", task);
  } catch (err) {
    next(err);
  }
};

module.exports = updateTask;