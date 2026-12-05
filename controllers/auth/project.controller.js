const Project = require("../model/project.model");
const Task = require("../model/task.model");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");
const sendResponse = require("../utils/response");
const { PROJECT_STATUSES } = require("../config/constants");
const {
  getPagination,
  pageMeta,
  oneOf,
  searchRegex,
} = require("../utils/query");
const { parseISODate } = require("../utils/dates");
const { withProgress } = require("../services/project.service");
const { logActivity } = require("../services/activity.service");

const POPULATE = [
  { path: "manager", select: "name avatar jobTitle" },
  { path: "members", select: "name avatar jobTitle" },
];

const assertPeopleExist = async (ids) => {
  const found = await User.countDocuments({
    _id: { $in: ids },
    status: { $ne: "Inactive" },
  });
  if (found !== ids.length) {
    throw new ApiError(
      400,
      "One or more selected people don’t exist or are inactive.",
    );
  }
};

const assertCanManage = (project, user) => {
  if (user.role !== "Admin" && !project.manager.equals(user._id)) {
    throw new ApiError(
      403,
      "Only the project manager or an Admin can do this.",
    );
  }
};

const findOrFail = async (id) => {
  const project = await Project.findById(id);
  if (!project) throw new ApiError(404, "Project not found.");
  return project;
};

exports.list = async (req, res) => {
  const page = getPagination(req.query);
  const filter = {};

  if (req.user.role === "Employee") {
    filter.$or = [{ members: req.user._id }, { manager: req.user._id }];
  }
  const rx = searchRegex(req.query.search);
  if (rx) filter.name = rx;
  if (oneOf(req.query.status, PROJECT_STATUSES))
    filter.status = req.query.status;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ createdAt: -1 })
      .skip(page.skip)
      .limit(page.limit)
      .populate(POPULATE),
    Project.countDocuments(filter),
  ]);
  return sendResponse(
    res,
    200,
    "Projects loaded.",
    await withProgress(projects),
    {
      meta: pageMeta(total, page),
    },
  );
};

exports.getOne = async (req, res) => {
  const project = await findOrFail(req.params.id);
  const involved =
    project.manager.equals(req.user._id) ||
    project.members.some((m) => m.equals(req.user._id));
  if (req.user.role === "Employee" && !involved) {
    throw new ApiError(403, "You are not a member of this project.");
  }

  await project.populate(POPULATE);
  const [item] = await withProgress([project]);
  return sendResponse(res, 200, "Project loaded.", item);
};

exports.create = async (req, res) => {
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
  await project.populate(POPULATE);
  const [item] = await withProgress([project]);
  return sendResponse(res, 201, "Project created.", item);
};

exports.update = async (req, res) => {
  const project = await findOrFail(req.params.id);
  assertCanManage(project, req.user);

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
  await project.populate(POPULATE);
  const [item] = await withProgress([project]);
  return sendResponse(res, 200, "Project updated.", item);
};

exports.remove = async (req, res) => {
  const project = await findOrFail(req.params.id);
  assertCanManage(project, req.user);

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
