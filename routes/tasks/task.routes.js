const router = require("express").Router();
const tasks = require("../../controllers/tasks");
const { protect } = require("../../middleware/auth.middleware");
const authorize = require("../../middleware/authorize.middleware");
const {
  validate,
  validateObjectId,
} = require("../../middleware/validate.middleware");
const createTaskSchema = require("../../validators/tasks/create-task.validator");
const updateTaskSchema = require("../../validators/tasks/update-task.validator");

router.use(protect);
router.param("projectId", validateObjectId);

router.get("/", authorize("task:read"), tasks.getProjectTasks);
router.get("/project/:projectId", authorize("task:read"), tasks.getProjectTasks);

router.post(
  "/",
  authorize("task:create"),
  validate(createTaskSchema),
  tasks.createTask,
);
router.post(
  "/project/:projectId",
  authorize("task:create"),
  (req, res, next) => {
    req.body.project = req.params.projectId;
    next();
  },
  validate(createTaskSchema),
  tasks.createTask,
);

router.get("/:id", authorize("task:read"), tasks.getTask);
router.put(
  "/:id",
  authorize("task:update"),
  validate(updateTaskSchema),
  tasks.updateTask,
);
router.patch(
  "/:id",
  authorize("task:update"),
  validate(updateTaskSchema),
  tasks.updateTask,
);
router.delete("/:id", authorize("task:delete"), tasks.deleteTask);

module.exports = router;