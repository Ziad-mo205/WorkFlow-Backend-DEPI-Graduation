const { z } = require("./common");
const { AUDIENCES } = require("../config/constants");

const fields = {
  title: z
    .string()
    .trim()
    .min(1, "Enter a title.")
    .max(100, "Keep the title under 100 characters."),
  content: z.string().trim().max(5000, "Use 5000 characters or fewer."),
  audience: z.enum(AUDIENCES),
  isImportant: z.boolean(),
  status: z.enum(["published", "draft"]),
  attachment: z.string().trim().max(200),
};

exports.createAnnouncement = z.object({
  title: fields.title,
  content: fields.content.optional(),
  audience: fields.audience.optional(),
  isImportant: fields.isImportant.optional(),
  status: fields.status.optional(),
  attachment: fields.attachment.optional(),
});

exports.updateAnnouncement = z.object(fields).partial();
