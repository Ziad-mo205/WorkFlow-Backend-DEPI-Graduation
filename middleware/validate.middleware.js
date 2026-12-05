const ApiError = require("../utils/ApiError");

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw new ApiError(400, "Validation failed.", errors);
  }
  req.body = result.data;
  next();
};

const validateObjectId = (req, res, next, value) => {
  if (!/^[a-f\d]{24}$/i.test(value)) throw new ApiError(400, "Invalid id.");
  next();
};

module.exports = { validate, validateObjectId };
