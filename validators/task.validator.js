const { z, objectId, isoDate } = require("./common");
const { PRIORITIES, TASK_STATUSES } = require("../config/constants");

const checklistItem = z.object({
  id: objectId.optional(),
  title: z.string().trim().min(1, "Write the checklist item.").max(120),
  completed: z.boolean().optional(),
});

const fields = {
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(150),
  description: z.string().trim().max(2000),
  project: objectId,
  assignee: objectId,
  priority: z.enum(PRIORITIES),
  status: z.enum(TASK_STATUSES),
  dueDate: isoDate,
  checklist: z.array(checklistItem).max(30),
};

exports.createTask = z.object({
  title: fields.title,
  description: fields.description.optional(),
  project: fields.project,
  assignee: fields.assignee,
  priority: fields.priority.optional(),
  status: fields.status.optional(),
  dueDate: fields.dueDate,
  checklist: fields.checklist.optional(),
});

exports.updateTask = z.object(fields).partial();

exports.progress = z
  .object({ status: fields.status, checklist: fields.checklist })
  .partial()
  .refine((d) => d.status || d.checklist, "Send a status or a checklist.");

exports.comment = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write a comment.")
    .max(500, "Use 500 characters or fewer."),
});
