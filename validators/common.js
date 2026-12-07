const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format yyyy-mm-dd.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date.");

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.");

module.exports = { z, objectId, isoDate, email };
