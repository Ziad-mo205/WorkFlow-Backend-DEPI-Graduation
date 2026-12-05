const mongoose = require("mongoose");
const Leave = require("../model/leave.model");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");
const sendResponse = require("../utils/response");
const { LEAVE_BALANCE_KEY, LEAVE_STATUSES } = require("../config/constants");
const { getPagination, pageMeta, oneOf, validId } = require("../utils/query");
const { balancesOf } = require("../utils/leave");
const {
  countWorkingDays,
  parseISODate,
  startOfToday,
} = require("../utils/dates");
const { logActivity } = require("../services/activity.service");

const POPULATE = [
  { path: "employee", select: "name avatar jobTitle role" },
  { path: "reviewedBy", select: "name" },
];

const isReviewer = (user) => user.role !== "Employee";

const assertCanReview = (reviewer, employee) => {
  if (reviewer.id === employee.id)
    throw new ApiError(403, "You can’t review your own request.");
  if (reviewer.role === "Manager" && employee.role !== "Employee") {
    throw new ApiError(403, "Managers can only review Employees’ requests.");
  }
};

const fieldError = (field, message, status = 400) =>
  new ApiError(status, message, [{ field, message }]);

exports.list = async (req, res) => {
  const page = getPagination(req.query);
  const filter = {};

  if (!isReviewer(req.user) || req.query.mine === "true")
    filter.employee = req.user._id;
  else if (validId(req.query.employee)) filter.employee = req.query.employee;
  if (oneOf(req.query.status, LEAVE_STATUSES)) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    Leave.find(filter)
      .sort({ createdAt: -1 })
      .skip(page.skip)
      .limit(page.limit)
      .populate(POPULATE),
    Leave.countDocuments(filter),
  ]);
  return sendResponse(res, 200, "Leave requests loaded.", items, {
    meta: pageMeta(total, page),
  });
};

exports.summary = async (req, res) => {
  const yearStart = new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1));
  const scope = isReviewer(req.user) ? {} : { employee: req.user._id };

  const [rows, pending] = await Promise.all([
    Leave.aggregate([
      { $match: { ...scope, createdAt: { $gte: yearStart } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Leave.countDocuments({ ...scope, status: "Pending" }),
  ]);
  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));

  return sendResponse(res, 200, "Summary loaded.", {
    pending,
    approved: counts.Approved || 0,
    rejected: counts.Rejected || 0,
    balances: balancesOf(req.user),
  });
};

exports.getOne = async (req, res) => {
  const leave = await Leave.findById(req.params.id).populate(POPULATE);
  if (!leave) throw new ApiError(404, "Leave request not found.");
  if (!isReviewer(req.user) && !leave.employee._id.equals(req.user._id)) {
    throw new ApiError(403, "This isn’t your request.");
  }
  return sendResponse(res, 200, "Leave request loaded.", leave);
};

exports.create = async (req, res) => {
  const { type, startDate, endDate, reason } = req.body;
  const start = parseISODate(startDate);
  const end = parseISODate(endDate);

  if (type === "Annual leave" && start < startOfToday()) {
    throw fieldError("startDate", "Annual leave can’t start in the past.");
  }

  const days = countWorkingDays(start, end);
  if (days < 1)
    throw fieldError("endDate", "The selected dates have no working days.");

  const { total, used } = req.user.leaveBalance[LEAVE_BALANCE_KEY[type]];
  if (days > total - used) {
    throw fieldError(
      "endDate",
      `You asked for ${days} days, but only ${total - used} are left.`,
    );
  }

  const overlap = await Leave.exists({
    employee: req.user._id,
    status: { $in: ["Pending", "Approved"] },
    startDate: { $lte: end },
    endDate: { $gte: start },
  });
  if (overlap)
    throw fieldError(
      "startDate",
      "You already have a request on these dates.",
      409,
    );

  const leave = await Leave.create({
    employee: req.user._id,
    type,
    startDate: start,
    endDate: end,
    days,
    reason,
  });
  logActivity(
    req.user._id,
    `Leave request submitted (${type})`,
    "Leave",
    leave._id,
  );
  await leave.populate(POPULATE);
  return sendResponse(res, 201, "Leave request submitted.", leave);
};

exports.cancel = async (req, res) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) throw new ApiError(404, "Leave request not found.");
  if (!leave.employee.equals(req.user._id))
    throw new ApiError(403, "This isn’t your request.");
  if (leave.status !== "Pending")
    throw new ApiError(409, "Only pending requests can be cancelled.");

  await leave.deleteOne();
  return sendResponse(res, 200, "Leave request cancelled.");
};

exports.approve = async (req, res) => {
  const leave = await mongoose.connection.transaction(async (session) => {
    const doc = await Leave.findById(req.params.id).session(session);
    if (!doc) throw new ApiError(404, "Leave request not found.");
    if (doc.status !== "Pending")
      throw new ApiError(409, "This request has already been reviewed.");

    const employee = await User.findById(doc.employee).session(session);
    assertCanReview(req.user, employee);

    const path = `leaveBalance.${LEAVE_BALANCE_KEY[doc.type]}`;
    const deducted = await User.findOneAndUpdate(
      {
        _id: employee._id,
        $expr: {
          $lte: [{ $add: [`$${path}.used`, doc.days] }, `$${path}.total`],
        },
      },
      { $inc: { [`${path}.used`]: doc.days } },
      { session },
    );
    if (!deducted)
      throw new ApiError(
        409,
        "The employee doesn’t have enough leave balance.",
      );

    doc.set({
      status: "Approved",
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
    });
    return doc.save({ session });
  });

  logActivity(
    req.user._id,
    `Leave request approved (${leave.type})`,
    "Leave",
    leave._id,
  );
  await leave.populate(POPULATE);
  return sendResponse(res, 200, "Leave request approved.", leave);
};

exports.reject = async (req, res) => {
  const found = await Leave.findById(req.params.id).populate(
    "employee",
    "name role",
  );
  if (!found) throw new ApiError(404, "Leave request not found.");
  assertCanReview(req.user, found.employee);

  const leave = await Leave.findOneAndUpdate(
    { _id: found._id, status: "Pending" },
    {
      status: "Rejected",
      rejectionReason: req.body.reason,
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
    },
    { returnDocument: "after" },
  ).populate(POPULATE);
  if (!leave)
    throw new ApiError(409, "This request has already been reviewed.");

  logActivity(
    req.user._id,
    `Leave request rejected (${leave.type})`,
    "Leave",
    leave._id,
  );
  return sendResponse(res, 200, "Leave request rejected.", leave);
};
