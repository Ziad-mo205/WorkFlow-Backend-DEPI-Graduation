const Announcement = require("../model/announcement.model");
const ApiError = require("../utils/ApiError");
const sendResponse = require("../utils/response");
const { getPagination, pageMeta, searchRegex } = require("../utils/query");
const { logActivity } = require("../services/activity.service");

const POPULATE = { path: "author", select: "name avatar jobTitle" };
const SORT = { isImportant: -1, createdAt: -1 };

const assertPublishable = ({ status, content }) => {
  if (status === "published" && content.trim().length < 10) {
    const message = "Write the announcement message (at least 10 characters).";
    throw new ApiError(400, message, [{ field: "content", message }]);
  }
};

const findOrFail = async (id) => {
  const announcement = await Announcement.findById(id);
  if (!announcement) throw new ApiError(404, "Announcement not found.");
  return announcement;
};

const assertOwnerOrAdmin = (announcement, user) => {
  if (user.role !== "Admin" && !announcement.author.equals(user._id)) {
    throw new ApiError(403, "Only the author or an Admin can do this.");
  }
};

exports.list = async (req, res) => {
  const page = getPagination(req.query);
  const and = [Announcement.visibleFilter(req.user)];

  const rx = searchRegex(req.query.search);
  if (rx) and.push({ title: rx });
  if (req.query.important === "true") and.push({ isImportant: true });
  const filter = { $and: and };

  const [items, total] = await Promise.all([
    Announcement.find(filter)
      .sort(SORT)
      .skip(page.skip)
      .limit(page.limit)
      .populate(POPULATE),
    Announcement.countDocuments(filter),
  ]);
  return sendResponse(res, 200, "Announcements loaded.", items, {
    meta: pageMeta(total, page),
  });
};

exports.getOne = async (req, res) => {
  const announcement = await Announcement.findOne({
    $and: [{ _id: req.params.id }, Announcement.visibleFilter(req.user)],
  }).populate(POPULATE);
  if (!announcement) throw new ApiError(404, "Announcement not found.");
  return sendResponse(res, 200, "Announcement loaded.", announcement);
};

exports.create = async (req, res) => {
  const data = { content: "", ...req.body };
  assertPublishable({
    status: data.status || "published",
    content: data.content,
  });

  const announcement = await Announcement.create({
    ...data,
    author: req.user._id,
  });
  if (announcement.status === "published") {
    logActivity(
      req.user._id,
      `Announcement posted: ${announcement.title}`,
      "Announcement",
      announcement._id,
    );
  }
  await announcement.populate(POPULATE);
  return sendResponse(res, 201, "Announcement saved.", announcement);
};

exports.update = async (req, res) => {
  const announcement = await findOrFail(req.params.id);
  assertOwnerOrAdmin(announcement, req.user);

  announcement.set(req.body);
  assertPublishable(announcement);
  await announcement.save();
  await announcement.populate(POPULATE);
  return sendResponse(res, 200, "Announcement updated.", announcement);
};

exports.remove = async (req, res) => {
  const announcement = await findOrFail(req.params.id);
  assertOwnerOrAdmin(announcement, req.user);
  await announcement.deleteOne();
  return sendResponse(res, 200, "Announcement deleted.");
};
