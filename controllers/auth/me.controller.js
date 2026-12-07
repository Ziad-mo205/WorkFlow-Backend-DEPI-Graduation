const sendResponse = require("../../utils/response");
const { withPermissions } = require("../../services/auth.service");

const me = async (req, res) =>
  sendResponse(res, 200, "OK", withPermissions(req.user));

module.exports = me;
