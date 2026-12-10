const router = require("express").Router();
const c = require("../../controllers/user.controller");
const upload = require("../../middleware/multer.middleware");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const v = require("../../validators/user.validator");

router.use(protect);
router.param("id", validateObjectId);

router.patch("/me", validate(v.updateMe), c.updateMe);
router.patch("/me/avatar", upload.single("avatar"), c.updateAvatar);

router.get("/", authorize("user:list"), c.list);
router.post("/", authorize("user:create"), validate(v.createUser), c.create);
router.get("/:id", authorize("user:read"), c.getOne);
router.patch(
  "/:id",
  authorize("user:update"),
  validate(v.updateUser),
  c.update,
);
router.patch(
  "/:id/role",
  authorize("user:role"),
  validate(v.changeRole),
  c.changeRole,
);
router.delete("/:id", authorize("user:deactivate"), c.deactivate);

module.exports = router;
