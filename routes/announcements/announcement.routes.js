const router = require("express").Router();
const c = require("../../controllers/announcements/announcement.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const { validateObjectId } = require("../../middleware/validate.middleware");

router.use(protect);
router.param("id", validateObjectId);

router.get("/", c.list);
router.get("/:id", c.getOne);

router.post("/", authorize("announcement:write"), c.create);
router.patch("/:id", authorize("announcement:write"), c.update);
router.delete("/:id", authorize("announcement:write"), c.remove);

module.exports = router;