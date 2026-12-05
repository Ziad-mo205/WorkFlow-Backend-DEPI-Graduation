const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format yyyy-mm-dd.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date.");

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use 72 characters or fewer.")
  .regex(/[A-Za-z]/, "Use at least one letter and one number.")
  .regex(/\d/, "Use at least one letter and one number.");

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.");

module.exports = { z, objectId, isoDate, password, email };
