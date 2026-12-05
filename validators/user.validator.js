const { z, isoDate, password, email } = require("./common");
const { ROLES, USER_STATUSES } = require("../config/constants");

const name = z
  .string()
  .trim()
  .min(2, "The name is too short.")
  .max(60, "Use 60 characters or fewer.");
const jobTitle = z.string().trim().max(80, "Use 80 characters or fewer.");
const department = z.string().trim().max(60, "Use 60 characters or fewer.");
const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]{7,20}$/, "Enter a valid phone number.")
  .or(z.literal(""));

exports.createUser = z.object({
  name,
  email,
  jobTitle: jobTitle.optional(),
  department: department.optional(),
  phone: phone.optional(),
  role: z.enum(ROLES).optional(),
  startDate: isoDate.optional(),
  password: password.optional(),
});

exports.updateUser = z
  .object({
    name,
    email,
    jobTitle,
    department,
    phone,
    status: z.enum(USER_STATUSES),
    startDate: isoDate,
  })
  .partial();

exports.changeRole = z.object({ role: z.enum(ROLES) });

exports.updateMe = z
  .object({
    name,
    email,
    jobTitle,
    phone,
    language: z.enum(["English", "Arabic"]),
    timeZone: z.enum(["Africa/Cairo", "UTC"]),
    prefs: z
      .object({
        taskAlerts: z.boolean(),
        deadlineAlerts: z.boolean(),
        leaveAlerts: z.boolean(),
      })
      .partial(),
  })
  .partial();
