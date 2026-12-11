const ApiError = require("./ApiError");

function validatePassword(password) {
  if (
    typeof password !== "string" ||
    password.trim().length < 8 ||
    !/[A-Z]/.test(password) ||
    !/\d/.test(password) ||
    !/[!@#$%^&*()_+=[\]{};':"\\|,.<>/?`~-]/.test(password)
  ) {
    throw new ApiError(400, "Use at least 8 characters, an uppercase letter, a number and a special character.");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new ApiError(400, "Password must be no more than 72 bytes.");
  }
}

module.exports = validatePassword;
