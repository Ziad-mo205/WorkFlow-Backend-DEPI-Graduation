const router = require("express").Router();
const c = require("../../controllers/users/user.controller");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const { validateObjectId } = require("../../middleware/validate.middleware");

router.use(protect);
router.param("id", validateObjectId);

router.patch("/me", c.updateMe);

router.get("/", authorize("user:list"), c.list);
router.post("/", authorize("user:create"), c.create);
router.get("/:id", authorize("user:read"), c.getOne);
router.patch("/:id", authorize("user:update"), c.update);
router.patch("/:id/role", authorize("user:role"), c.changeRole);
router.patch("/:id/deactivate", authorize("user:deactivate"), c.deactivate);
router.delete("/:id", authorize("user:deactivate"), c.deactivate);

module.exports = router;