const ApiError = require("../utils/ApiError");
const { PERMISSIONS, can } = require("../config/permissions");

const authorize = (permission) => {
  if (!PERMISSIONS[permission])
    throw new Error(`Unknown permission: ${permission}`);

  return (req, res, next) => {
    if (!can(req.user, permission)) {
      throw new ApiError(403, "You do not have permission to do this.");
    }
    next();
  };
};

module.exports = authorize;
