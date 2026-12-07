const User = require("../../model/user.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const { signToken, withPermissions } = require("../../services/auth.service");

const login = async (req, res) => {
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

  return sendResponse(res, 200, "Logged in.", {
    token: signToken(user),
    user: withPermissions(user),
  });
};

module.exports = login;
