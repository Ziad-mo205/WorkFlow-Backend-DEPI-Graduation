const Task = require("../../model/task.model");
const sendResponse = require("../../utils/response");
const { PRIORITIES, TASK_STATUSES } = require("../../config/constants");
const {
  getPagination,
  pageMeta,
  oneOf,
  searchRegex,
  validId,
} = require("../../utils/query");
const { startOfToday } = require("../../utils/dates");
const { TASK_POPULATE } = require("../../services/task.service");

const getTasks = async (req, res) => {
  const page = getPagination(req.query);
  const filter = {};

  if (validId(req.query.assignee)) filter.assignee = req.query.assignee;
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
      .populate(TASK_POPULATE),
    Task.countDocuments(filter),
  ]);

  return sendResponse(res, 200, "Tasks loaded.", items, {
    meta: pageMeta(total, page),
  });
};

module.exports = getTasks;
