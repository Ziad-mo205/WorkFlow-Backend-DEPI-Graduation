const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");
const sendResponse = require("../utils/response");
const { ROLES, USER_STATUSES } = require("../config/constants");
const {
  getPagination,
  pageMeta,
  str,
  oneOf,
  searchRegex,
} = require("../utils/query");
const { parseISODate } = require("../utils/dates");
const { uploadImage, deleteImage } = require("../services/upload.service");
const { logActivity } = require("../services/activity.service");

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
  if (others === 0)
    throw new ApiError(409, "There must be at least one active Admin.");
};

exports.list = async (req, res) => {
  const page = getPagination(req.query);
  const filter = {};

  const rx = searchRegex(req.query.search);
  if (rx) filter.$or = [{ name: rx }, { email: rx }, { jobTitle: rx }];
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
};

exports.getOne = async (req, res) =>
  sendResponse(res, 200, "Employee loaded.", await findOrFail(req.params.id));

exports.create = async (req, res) => {
  const { password, startDate, ...rest } = req.body;
  const temporaryPassword = password
    ? null
    : crypto.randomBytes(9).toString("base64url");
  const hashedPassword = await bcrypt.hash(password || temporaryPassword, 10);

  const user = await User.create({
    ...rest,
    password: hashedPassword,
    ...(startDate && { startDate: parseISODate(startDate) }),
  });

  logActivity(
    req.user._id,
    `New employee added: ${user.name}`,
    "User",
    user._id,
  );
  return sendResponse(
    res,
    201,
    "Employee created.",
    user,
    temporaryPassword ? { temporaryPassword } : {},
  );
};

exports.update = async (req, res) => {
  const user = await findOrFail(req.params.id);
  const { startDate, status, password, passwordChangedAt, ...rest } = req.body;

  if (password !== undefined) {
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      throw new ApiError(400, "Password must have at least 8 characters and no more than 72 bytes.");
    }
    user.password = await bcrypt.hash(password, 10);
    user.passwordChangedAt = new Date(Date.now() - 1000);
  }

  if (status === "Inactive") {
    if (user.id === req.user.id)
      throw new ApiError(400, "You can’t deactivate your own account.");
    await assertNotLastAdmin(user);
  }

  user.set({
    ...rest,
    ...(status && { status }),
    ...(startDate && { startDate: parseISODate(startDate) }),
  });
  await user.save();
  return sendResponse(res, 200, "Employee updated.", user);
};

exports.changeRole = async (req, res) => {
  const user = await findOrFail(req.params.id);
  const { role } = req.body;

  if (user.id === req.user.id)
    throw new ApiError(400, "You can’t change your own role.");
  if (user.role === "Admin" && role !== "Admin") await assertNotLastAdmin(user);

  user.role = role;
  await user.save();
  logActivity(
    req.user._id,
    `${user.name}'s role changed to ${role}`,
    "User",
    user._id,
  );
  return sendResponse(res, 200, "Role updated.", user);
};

exports.deactivate = async (req, res) => {
  const user = await findOrFail(req.params.id);
  if (user.id === req.user.id)
    throw new ApiError(400, "You can’t deactivate your own account.");
  await assertNotLastAdmin(user);

  user.status = "Inactive";
  await user.save();
  logActivity(req.user._id, `${user.name} was deactivated`, "User", user._id);
  return sendResponse(res, 200, "Employee deactivated.", user);
};

exports.updateMe = async (req, res) => {
  const { prefs, password, passwordChangedAt, ...rest } = req.body;
  if (password !== undefined || passwordChangedAt !== undefined) {
    throw new ApiError(400, "Use the change-password action to update your password.");
  }
  const user = req.user;

  user.set(rest);
  Object.entries(prefs || {}).forEach(([key, value]) =>
    user.set(`prefs.${key}`, value),
  );
  await user.save();
  return sendResponse(res, 200, "Profile updated.", user);
};

exports.updateAvatar = async (req, res) => {
  if (!req.file) throw new ApiError(400, "Choose an image to upload.");

  const user = req.user;
  const oldPublicId = user.avatar?.publicId;

  user.avatar = await uploadImage(req.file.buffer);
  await user.save();
  await deleteImage(oldPublicId);
  return sendResponse(res, 200, "Photo updated.", user);
};
