const { z } = require("../common");
const { fields, datesOk, datesError } = require("./project.fields");

module.exports = z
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
