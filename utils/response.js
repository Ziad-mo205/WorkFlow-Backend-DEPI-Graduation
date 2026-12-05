const sendResponse = (res, status, message, data = null, extra = {}) =>
  res.status(status).json({ status, message, data, ...extra });

module.exports = sendResponse;
