const getPagination = (query, { defaultLimit = 20, maxLimit = 100 } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || defaultLimit, 1),
    maxLimit,
  );
  return { page, limit, skip: (page - 1) * limit };
};

const pageMeta = (total, { page, limit }) => ({
  page,
  limit,
  total,
  pages: Math.max(Math.ceil(total / limit), 1),
});

const str = (v) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const oneOf = (v, allowed) => (allowed.includes(v) ? v : undefined);
const validId = (v) =>
  typeof v === "string" && /^[a-f\d]{24}$/i.test(v) ? v : undefined;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const searchRegex = (v) =>
  str(v) ? new RegExp(escapeRegex(str(v)), "i") : undefined;

module.exports = { getPagination, pageMeta, str, oneOf, validId, searchRegex };
