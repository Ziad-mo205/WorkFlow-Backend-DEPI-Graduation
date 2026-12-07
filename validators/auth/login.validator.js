const { z, email } = require("../common");

module.exports = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});
