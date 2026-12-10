const { z, objectId, isoDate } = require("../common");
const { PRIORITIES, PROJECT_STATUSES } = require("../../config/constants");

module.exports = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Project name must be at least 3 characters.")
      .max(100, "Use 100 characters or fewer.")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Use 1000 characters or fewer.")
      .optional(),
    status: z.enum(PROJECT_STATUSES).optional(),
    priority: z.enum(PRIORITIES).optional(),
    manager: objectId.optional(),
    members: z.array(objectId).max(100).optional(),
    startDate: isoDate.optional(),
    dueDate: isoDate.optional(),
  })
  .refine((d) => !d.startDate || !d.dueDate || d.dueDate >= d.startDate, {
    message: "Due date can’t be before the start date.",
    path: ["dueDate"],
  });