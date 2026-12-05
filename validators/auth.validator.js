const { z, password, email } = require("./common");

exports.signup = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Your name is too short.")
    .max(60, "Use 60 characters or fewer."),
  email,
  password,
  jobTitle: z.string().trim().min(1, "Enter your job title.").max(80),
  department: z.string().trim().min(1, "Choose your department.").max(60),
});

exports.login = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

exports.changePassword = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: password,
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "Your new password must be different.",
    path: ["newPassword"],
  });
