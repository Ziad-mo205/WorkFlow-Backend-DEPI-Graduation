const Leave = require("../../model/leave.model");
const User = require("../../model/user.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const { getPagination, pageMeta, oneOf } = require("../../utils/query");
const { parseISODate } = require("../../utils/dates");

const LEAVE_TYPES = ["Annual", "Sick", "Emergency", "Unpaid"];
const LEAVE_STATUSES = ["Pending", "Approved", "Rejected"];

const balanceKeyMap = {
  Annual: "annual",
  Sick: "sick",
  Emergency: "emergency",
};

const calcDays = (start, end) => {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((end - start) / msPerDay) + 1;
};

exports.list = async (req, res, next) => {
  try {
    const page = getPagination(req.query);
    const filter = {};

    const isPrivileged = ["Admin", "Manager"].includes(req.user.role);
    if (!isPrivileged) {
      filter.employee = req.user._id;
    } else if (req.query.employeeId) {
      filter.employee = req.query.employeeId;
    }

    if (oneOf(req.query.status, LEAVE_STATUSES)) {
      filter.status = req.query.status;
    }
    if (oneOf(req.query.type, LEAVE_TYPES)) {
      filter.type = req.query.type;
    }

    const [items, total] = await Promise.all([
      Leave.find(filter)
        .populate("employee", "name email jobTitle department avatar leaveBalance")
        .populate("reviewedBy", "name role")
        .sort({ createdAt: -1 })
        .skip(page.skip)
        .limit(page.limit),
      Leave.countDocuments(filter),
    ]);

    return sendResponse(res, 200, "Leave requests loaded.", items, {
      meta: pageMeta(total, page),
    });
  } catch (err) {
    return next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate("employee", "name email jobTitle department avatar leaveBalance")
      .populate("reviewedBy", "name role");

    if (!leave) throw new ApiError(404, "Leave request not found.");

    const isPrivileged = ["Admin", "Manager"].includes(req.user.role);
    if (!isPrivileged && leave.employee._id.toString() !== req.user.id) {
      throw new ApiError(403, "You do not have permission to view this request.");
    }

    return sendResponse(res, 200, "Leave request loaded.", leave);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { type, startDate, endDate, reason } = req.body;

    if (!LEAVE_TYPES.includes(type)) {
      throw new ApiError(400, "Invalid leave type.");
    }

    const start = parseISODate(startDate);
    const end = parseISODate(endDate);
    if (!start || !end || end < start) {
      throw new ApiError(400, "End date must be on or after start date.");
    }

    const days = calcDays(start, end);

    const overlap = await Leave.findOne({
      employee: req.user._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });
    if (overlap) {
      throw new ApiError(
        409,
        "You already have a pending or approved leave overlapping these dates.",
      );
    }

    const balanceKey = balanceKeyMap[type];
    if (balanceKey && req.user.leaveBalance?.[balanceKey]) {
      const { total, used } = req.user.leaveBalance[balanceKey];
      const remaining = total - used;
      if (days > remaining) {
        throw new ApiError(
          400,
          `Insufficient ${type} leave balance. Remaining: ${remaining} day(s).`,
        );
      }
    }

    const leave = await Leave.create({
      employee: req.user._id,
      type,
      startDate: start,
      endDate: end,
      days,
      reason,
    });

    await leave.populate("employee", "name email jobTitle department avatar");
    return sendResponse(res, 201, "Leave request submitted.", leave);
  } catch (err) {
    return next(err);
  }
};

exports.review = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) throw new ApiError(404, "Leave request not found.");

    if (leave.status !== "Pending") {
      throw new ApiError(400, "Only pending leave requests can be reviewed.");
    }

    if (leave.employee.toString() === req.user.id) {
      throw new ApiError(400, "You cannot review your own leave request.");
    }

    const { status, rejectionReason } = req.body;
    if (!["Approved", "Rejected"].includes(status)) {
      throw new ApiError(400, "Status must be Approved or Rejected.");
    }

    if (status === "Rejected" && !String(rejectionReason || "").trim()) {
      throw new ApiError(400, "Rejection reason is required.");
    }

    if (status === "Approved") {
      const employee = await User.findById(leave.employee);
      if (!employee) throw new ApiError(404, "Employee not found.");

      const balanceKey = balanceKeyMap[leave.type];
      if (balanceKey && employee.leaveBalance?.[balanceKey]) {
        const { total, used } = employee.leaveBalance[balanceKey];
        if (used + leave.days > total) {
          throw new ApiError(
            400,
            `Employee no longer has enough ${leave.type} leave balance.`,
          );
        }
        employee.leaveBalance[balanceKey].used += leave.days;
        await employee.save();
      }
    }

    leave.status = status;
    leave.rejectionReason =
      status === "Rejected" ? String(rejectionReason).trim() : "";
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    await leave.save();

    await leave.populate([
      {
        path: "employee",
        select: "name email jobTitle department avatar leaveBalance",
      },
      { path: "reviewedBy", select: "name role" },
    ]);

    return sendResponse(
      res,
      200,
      `Leave request ${status.toLowerCase()}.`,
      leave,
    );
  } catch (err) {
    return next(err);
  }
};

exports.cancel = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) throw new ApiError(404, "Leave request not found.");

    const isOwner = leave.employee.toString() === req.user.id;
    const isAdmin = req.user.role === "Admin";

    if (!isOwner && !isAdmin) {
      throw new ApiError(403, "You can only cancel your own leave requests.");
    }

    if (leave.status !== "Pending") {
      throw new ApiError(400, "Only pending leave requests can be cancelled.");
    }

    await leave.deleteOne();
    return sendResponse(res, 200, "Leave request cancelled.", null);
  } catch (err) {
    return next(err);
  }
};