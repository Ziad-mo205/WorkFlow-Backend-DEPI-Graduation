const { z, objectId, isoDate } = require("../common");
const { PRIORITIES, TASK_STATUSES } = require("../../config/constants");

module.exports = {
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(150, "Use 150 characters or fewer."),
  description: z.string().trim().max(2000, "Use 2000 characters or fewer."),
  project: objectId,
  assignee: objectId,
  priority: z.enum(PRIORITIES),
  status: z.enum(TASK_STATUSES),
  dueDate: isoDate,
};
