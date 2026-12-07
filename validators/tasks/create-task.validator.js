const { z } = require("../common");
const fields = require("./task.fields");

module.exports = z.object({
  title: fields.title,
  description: fields.description.optional(),
  project: fields.project,
  assignee: fields.assignee,
  priority: fields.priority.optional(),
  status: fields.status.optional(),
  dueDate: fields.dueDate,
});
