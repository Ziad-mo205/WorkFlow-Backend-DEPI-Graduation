const jwt = require("jsonwebtoken");
const User = require("../model/user.model");
const ApiError = require("../utils/ApiError");
const { jwtSecret } = require("../config/env");

const protect = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new ApiError(401, "You are not logged in.");

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    throw new ApiError(401, "Your session has expired. Please log in again.");
  }

  const user = await User.findById(payload.sub);
  if (!user || user.status === "Inactive") {
    throw new ApiError(401, "This account is no longer available.");
  }
  if (user.changedPasswordAfter(payload.iat)) {
    throw new ApiError(401, "Your password was changed. Please log in again.");
  }

  req.user = user;
  next();
};

module.exports = { protect };
