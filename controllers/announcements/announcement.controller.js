const Announcement = require("../../model/announcement.model");
const ApiError = require("../../utils/ApiError");
const sendResponse = require("../../utils/response");
const {
  getPagination,
  pageMeta,
  str,
  searchRegex,
} = require("../../utils/query");

exports.list = async (req, res, next) => {
  try {
    const page = getPagination(req.query);
    const filter = {};

    const rx = searchRegex(req.query.search);
    if (rx) {
      filter.$or = [{ title: rx }, { content: rx }];
    }

    if (req.query.important === "true") {
      filter.isImportant = true;
    }

    if (str(req.query.department) && req.query.department !== "All") {
      filter.department = { $in: ["All", str(req.query.department)] };
    }

    const [items, total] = await Promise.all([
      Announcement.find(filter)
        .populate("author", "name role jobTitle avatar")
        .sort({ isImportant: -1, createdAt: -1 })
        .skip(page.skip)
        .limit(page.limit),
      Announcement.countDocuments(filter),
    ]);

    return sendResponse(res, 200, "Announcements loaded.", items, {
      meta: pageMeta(total, page),
    });
  } catch (err) {
    return next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const item = await Announcement.findById(req.params.id).populate(
      "author",
      "name role jobTitle avatar",
    );
    if (!item) throw new ApiError(404, "Announcement not found.");

    return sendResponse(res, 200, "Announcement loaded.", item);
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, content, isImportant, department } = req.body;

    if (!String(title || "").trim() || !String(content || "").trim()) {
      throw new ApiError(400, "Title and content are required.");
    }

    const announcement = await Announcement.create({
      title: String(title).trim(),
      content: String(content).trim(),
      isImportant: isImportant === true || isImportant === "true",
      department: str(department) || "All",
      author: req.user._id,
    });

    await announcement.populate("author", "name role jobTitle avatar");
    return sendResponse(res, 201, "Announcement published.", announcement);
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) throw new ApiError(404, "Announcement not found.");

    const { title, content, isImportant, department } = req.body;

    if (title !== undefined) announcement.title = String(title).trim();
    if (content !== undefined) announcement.content = String(content).trim();
    if (isImportant !== undefined) {
      announcement.isImportant = isImportant === true || isImportant === "true";
    }
    if (department !== undefined) {
      announcement.department = str(department) || "All";
    }

    await announcement.save();
    await announcement.populate("author", "name role jobTitle avatar");

    return sendResponse(res, 200, "Announcement updated.", announcement);
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) throw new ApiError(404, "Announcement not found.");

    await announcement.deleteOne();
    return sendResponse(res, 200, "Announcement deleted.", null);
  } catch (err) {
    return next(err);
  }
};