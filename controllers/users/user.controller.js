const crypto = require("crypto");
const User = require("../../model/user.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const { ROLES, USER_STATUSES } = require("../../config/constants");
const {
  getPagination,
  pageMeta,
  str,
  oneOf,
  searchRegex,
} = require("../../utils/query");
const { parseISODate } = require("../../utils/dates");

const findOrFail = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "Employee not found.");
  return user;
};

const assertNotLastAdmin = async (user) => {
  if (user.role !== "Admin") return;
  const others = await User.countDocuments({
    role: "Admin",
    status: { $ne: "Inactive" },
    _id: { $ne: user._id },
  });
  if (others === 0) {
    throw new ApiError(409, "There must be at least one active Admin.");
  }
};

exports.list = async (req, res, next) => {
  try {
    const page = getPagination(req.query);
    const filter = {};

    const rx = searchRegex(req.query.search);
    if (rx) {
      filter.$or = [{ name: rx }, { email: rx }, { jobTitle: rx }];
    }
    if (str(req.query.department)) filter.department = str(req.query.department);
    if (oneOf(req.query.role, ROLES)) filter.role = req.query.role;
    if (oneOf(req.query.status, USER_STATUSES)) filter.status = req.query.status;

    const [items, total] = await Promise.all([
      User.find(filter).sort({ name: 1 }).skip(page.skip).limit(page.limit),
      User.countDocuments(filter),
    ]);

    return sendResponse(res, 200, "Employees loaded.", items, {
      meta: pageMeta(total, page),
    });
  } catch (err) {
    return next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const user = await findOrFail(req.params.id);
    return sendResponse(res, 200, "Employee loaded.", user);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      jobTitle,
      department,
      role,
      status,
      phone,
      startDate,
    } = req.body;

    const normalizedEmail = String(email || "").toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new ApiError(409, "An employee with this email already exists.");
    }

    const temporaryPassword = password
      ? null
      : crypto.randomBytes(9).toString("base64url");

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: password || temporaryPassword,
      jobTitle,
      department,
      role: role && ROLES.includes(role) ? role : "Employee",
      status: status && USER_STATUSES.includes(status) ? status : "Active",
      phone,
      ...(startDate && { startDate: parseISODate(startDate) }),
    });

    return sendResponse(
      res,
      201,
      "Employee created.",
      user,
      temporaryPassword ? { temporaryPassword } : {},
    );
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const user = await findOrFail(req.params.id);
    const {
      name,
      email,
      jobTitle,
      department,
      phone,
      startDate,
      status,
      leaveBalance,
    } = req.body;

    if (status === "Inactive") {
      if (user.id === req.user.id) {
        throw new ApiError(400, "You can’t deactivate your own account.");
      }
      await assertNotLastAdmin(user);
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).toLowerCase().trim();
      const duplicate = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });
      if (duplicate) {
        throw new ApiError(409, "Email is already in use by another employee.");
      }
      user.email = normalizedEmail;
    }

    if (name !== undefined) user.name = name;
    if (jobTitle !== undefined) user.jobTitle = jobTitle;
    if (department !== undefined) user.department = department;
    if (phone !== undefined) user.phone = phone;
    if (status !== undefined) user.status = status;
    if (startDate !== undefined) user.startDate = parseISODate(startDate);
    if (leaveBalance !== undefined) user.leaveBalance = leaveBalance;

    await user.save();
    return sendResponse(res, 200, "Employee updated.", user);
  } catch (err) {
    return next(err);
  }
};

exports.changeRole = async (req, res, next) => {
  try {
    const user = await findOrFail(req.params.id);
    const { role } = req.body;

    if (!ROLES.includes(role)) {
      throw new ApiError(400, "Invalid role.");
    }
    if (user.id === req.user.id) {
      throw new ApiError(400, "You can’t change your own role.");
    }
    if (user.role === "Admin" && role !== "Admin") {
      await assertNotLastAdmin(user);
    }

    user.role = role;
    await user.save();

    return sendResponse(res, 200, "Role updated.", user);
  } catch (err) {
    return next(err);
  }
};

exports.deactivate = async (req, res, next) => {
  try {
    const user = await findOrFail(req.params.id);
    if (user.id === req.user.id) {
      throw new ApiError(400, "You can’t deactivate your own account.");
    }
    await assertNotLastAdmin(user);

    user.status = "Inactive";
    await user.save();

    return sendResponse(res, 200, "Employee deactivated.", user);
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const user = await findOrFail(req.params.id);
    if (user.id === req.user.id) {
      throw new ApiError(400, "You can’t delete your own account.");
    }
    await assertNotLastAdmin(user);

    await user.deleteOne();
    return sendResponse(res, 200, "Employee deleted.", null);
  } catch (err) {
    return next(err);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const { prefs, name, phone, language, timeZone } = req.body;
    const user = req.user;

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (language !== undefined) user.language = language;
    if (timeZone !== undefined) user.timeZone = timeZone;

    Object.entries(prefs || {}).forEach(([key, value]) =>
      user.set(`prefs.${key}`, value),
    );

    await user.save();
    return sendResponse(res, 200, "Profile updated.", user);
  } catch (err) {
    return next(err);
  }
};