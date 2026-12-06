const Project = require("../../model/project.model");
const sendResponse = require("../../utils/response");
const { PROJECT_STATUSES } = require("../../config/constants");
const {
  getPagination,
  pageMeta,
  oneOf,
  searchRegex,
} = require("../../utils/query");
const {
  PROJECT_POPULATE,
  withProgress,
} = require("../../services/project.service");

const getProjects = async (req, res) => {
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
      .populate(PROJECT_POPULATE),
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

module.exports = getProjects;
