const Task = require("../model/task.model");
const Project = require("../model/project.model");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");
const sendResponse = require("../utils/response");
const { PRIORITIES, TASK_STATUSES } = require("../config/constants");
const {
  getPagination,
  pageMeta,
  oneOf,
  searchRegex,
  validId,
} = require("../utils/query");
const { parseISODate, startOfToday } = require("../utils/dates");
const { nextTaskCode } = require("../services/code.service");
const { logActivity } = require("../services/activity.service");

const POPULATE = [
  { path: "project", select: "name" },
  { path: "assignee", select: "name avatar jobTitle" },
];
const DETAIL = [
  ...POPULATE,
  { path: "comments.author", select: "name avatar" },
];

const toChecklistItem = ({ id, title, completed = false }) => ({
  ...(id ? { _id: id } : {}),
  title,
  completed,
});

const loadProject = async (id) => {
  const project = await Project.findById(id);
  if (!project) {
    throw new ApiError(400, "Project not found.", [
      { field: "project", message: "Project not found." },
    ]);
  }
  return project;
};

const loadAssignee = async (id) => {
  const user = await User.findById(id);
  if (!user || user.status === "Inactive") {
    const message = "Assignee not found or inactive.";
    throw new ApiError(400, message, [{ field: "assignee", message }]);
  }
  return user;
};

const findOrFail = async (id) => {
  const task = await Task.findById(id);
  if (!task) throw new ApiError(404, "Task not found.");
  return task;
};

const assertCanAccess = (task, user) => {
  if (user.role === "Employee" && !task.assignee.equals(user._id)) {
    throw new ApiError(403, "This task isn’t assigned to you.");
  }
};

exports.list = async (req, res) => {
  const page = getPagination(req.query);
  const filter = {};

  if (req.user.role === "Employee") filter.assignee = req.user._id;
  else if (validId(req.query.assignee)) filter.assignee = req.query.assignee;

  if (validId(req.query.project)) filter.project = req.query.project;
  const rx = searchRegex(req.query.search);
  if (rx) filter.$or = [{ title: rx }, { code: rx }];
  const priority = oneOf(req.query.priority, PRIORITIES);
  if (priority) filter.priority = priority;

  const status = oneOf(req.query.status, TASK_STATUSES);
  if (status) filter.status = status;
  if (req.query.overdue === "true") {
    filter.dueDate = { $lt: startOfToday() };
    if (!status || status === "Completed") filter.status = { $ne: "Completed" };
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ dueDate: 1 })
      .skip(page.skip)
      .limit(page.limit)
      .populate(POPULATE),
    Task.countDocuments(filter),
  ]);
  return sendResponse(res, 200, "Tasks loaded.", items, {
    meta: pageMeta(total, page),
  });
};

exports.getOne = async (req, res) => {
  const task = await findOrFail(req.params.id);
  assertCanAccess(task, req.user);
  await task.populate(DETAIL);
  return sendResponse(res, 200, "Task loaded.", task);
};

exports.create = async (req, res) => {
  const {
    project: projectId,
    assignee: assigneeId,
    dueDate,
    checklist = [],
    ...rest
  } = req.body;
  const [project, assignee] = await Promise.all([
    loadProject(projectId),
    loadAssignee(assigneeId),
  ]);

  const code = await nextTaskCode();
  const task = await Task.create({
    ...rest,
    code,
    project: project._id,
    assignee: assignee._id,
    dueDate: parseISODate(dueDate),
    checklist: checklist.map(toChecklistItem),
    createdBy: req.user._id,
  });

  await Project.updateOne(
    { _id: project._id },
    { $addToSet: { members: assignee._id } },
  );
  logActivity(
    req.user._id,
    `Task ${code} created: ${task.title}`,
    "Task",
    task._id,
  );

  await task.populate(DETAIL);
  return sendResponse(res, 201, "Task created.", task);
};

exports.update = async (req, res) => {
  const task = await findOrFail(req.params.id);
  const { project, assignee, dueDate, checklist, ...rest } = req.body;

  task.set(rest);
  if (project) task.project = (await loadProject(project))._id;
  if (assignee) {
    task.assignee = (await loadAssignee(assignee))._id;
    await Project.updateOne(
      { _id: task.project },
      { $addToSet: { members: task.assignee } },
    );
  }
  if (dueDate) task.dueDate = parseISODate(dueDate);
  if (checklist) task.checklist = checklist.map(toChecklistItem);

  await task.save();
  await task.populate(DETAIL);
  return sendResponse(res, 200, "Task updated.", task);
};

exports.progress = async (req, res) => {
  const task = await findOrFail(req.params.id);
  assertCanAccess(task, req.user);

  const { status, checklist } = req.body;
  if (status) task.status = status;
  if (checklist) task.checklist = checklist.map(toChecklistItem);

  await task.save();
  await task.populate(DETAIL);
  return sendResponse(res, 200, "Task updated.", task);
};

exports.addComment = async (req, res) => {
  const task = await findOrFail(req.params.id);
  assertCanAccess(task, req.user);

  task.comments.push({ author: req.user._id, text: req.body.text });
  await task.save();
  await task.populate(DETAIL);
  return sendResponse(res, 201, "Comment added.", task);
};

exports.remove = async (req, res) => {
  const task = await findOrFail(req.params.id);
  await task.deleteOne();
  logActivity(req.user._id, `Task ${task.code} deleted`, "Task", task._id);
  return sendResponse(res, 200, "Task deleted.");
};
