const { z, isoDate } = require("./common");
const { LEAVE_TYPES } = require("../config/constants");

exports.createLeave = z
  .object({
    type: z.enum(LEAVE_TYPES),
    startDate: isoDate,
    endDate: isoDate,
    reason: z
      .string()
      .trim()
      .min(10, "Add a bit more detail (at least 10 characters).")
      .max(500, "Use 500 characters or fewer."),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "The end date can’t be before the start date.",
    path: ["endDate"],
  });

exports.rejectLeave = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Write a reason so the employee understands.")
    .max(300, "Use 300 characters or fewer."),
});
