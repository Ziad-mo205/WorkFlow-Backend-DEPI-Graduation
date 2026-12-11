const ApiError = require("../utils/ApiError");

const toApiError = (err) => {
  if (err instanceof ApiError) return err;
  if (err.code === "LIMIT_FILE_SIZE")
    return new ApiError(400, "Photo must be 2 MB or smaller.");
  if (err.name === "MulterError")
    return new ApiError(400, "Upload one photo using the image field.");

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return new ApiError(400, "Validation failed.", errors);
  }
  if (err.name === "CastError")
    return new ApiError(400, `Invalid ${err.path}.`);
  if (err.code === 11000) {
    const field =
      Object.keys(err.keyPattern || err.keyValue || {})[0] || "value";
    const message = `This ${field} is already in use.`;
    return new ApiError(409, message, [{ field, message }]);
  }
  if (err.type === "entity.parse.failed")
    return new ApiError(400, "The request body is not valid JSON.");
  if (err.type === "entity.too.large")
    return new ApiError(413, "The request body is too large.");
  return null;
};

const custom_error = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const known = toApiError(err);
  if (!known) console.error(err);

  const status = known ? known.statusCode : 500;
  const body = {
    status,
    message: known ? known.message : "Something went wrong on the server.",
    data: null,
  };
  if (known?.errors) body.errors = known.errors;

  return res.status(status).json(body);
};

module.exports = custom_error;
