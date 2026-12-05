const { z, objectId, isoDate } = require("./common");
const { PRIORITIES, PROJECT_STATUSES } = require("../config/constants");

const fields = {
  name: z
    .string()
    .trim()
    .min(3, "Project name must be at least 3 characters.")
    .max(100, "Use 100 characters or fewer."),
  description: z.string().trim().max(1000, "Use 1000 characters or fewer."),
  status: z.enum(PROJECT_STATUSES),
  priority: z.enum(PRIORITIES),
  manager: objectId,
  members: z.array(objectId).max(100),
  startDate: isoDate,
  dueDate: isoDate,
};

const datesOk = (d) => !d.startDate || !d.dueDate || d.dueDate >= d.startDate;
const datesError = {
  message: "Due date can’t be before the start date.",
  path: ["dueDate"],
};

exports.createProject = z
  .object({
    name: fields.name,
    description: fields.description.optional(),
    status: fields.status.optional(),
    priority: fields.priority.optional(),
    manager: fields.manager.optional(),
    members: fields.members.optional(),
    startDate: fields.startDate.optional(),
    dueDate: fields.dueDate,
  })
  .refine(datesOk, datesError);

exports.updateProject = z.object(fields).partial().refine(datesOk, datesError);
