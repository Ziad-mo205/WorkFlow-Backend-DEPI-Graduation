const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");
const sendResponse = require("../utils/response");
const { jwtSecret, jwtExpiresIn } = require("../config/env");
const { logActivity } = require("../services/activity.service");
const { permissionsFor } = require("../config/permissions");

const signToken = (user) =>
  jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });

const withPermissions = (user) => ({
  ...user.toJSON(),
  permissions: permissionsFor(user.role),
});

const sendAuth = (res, status, message, user) =>
  sendResponse(res, status, message, {
    token: signToken(user),
    user: withPermissions(user),
  });

exports.signup = async (req, res) => {
  const { name, email, password, jobTitle, department } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    jobTitle,
    department,
    role: "Employee",
  });
  logActivity(user._id, "New employee joined the system", "User", user._id);
  return sendAuth(res, 201, "Account created.", user);
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Incorrect email or password.");
  }
  if (user.status === "Inactive") {
    throw new ApiError(
      403,
      "This account has been deactivated. Contact your administrator.",
    );
  }
  return sendAuth(res, 200, "Logged in.", user);
};

exports.me = async (req, res) =>
  sendResponse(res, 200, "OK", withPermissions(req.user));

exports.changePassword = async (req, res) => {
  const user = await User.findById(req.user.id).select("+password");
  if (!(await user.comparePassword(req.body.currentPassword))) {
    const message = "Your current password is incorrect.";
    throw new ApiError(400, message, [{ field: "currentPassword", message }]);
  }
  if (typeof req.body.newPassword !== "string" || req.body.newPassword.length < 8 || Buffer.byteLength(req.body.newPassword, "utf8") > 72) {
    throw new ApiError(400, "Password must have at least 8 characters and no more than 72 bytes.");
  }
  user.password = await bcrypt.hash(req.body.newPassword, 10);
  user.passwordChangedAt = new Date(Date.now() - 1000);
  await user.save();
  return sendAuth(res, 200, "Password updated.", user);
};
