const router = require("express").Router();

router.get("/health", (req, res) =>
  res.json({
    status: 200,
    message: "OK",
    data: { uptime: Math.round(process.uptime()) },
  }),
);

router.use("/auth", require("./auth/auth.routes"));
router.use("/users", require("./users/user.routes"));
router.use("/projects", require("./projects/project.routes"));
router.use("/tasks", require("./tasks/task.routes"));
router.use("/leaves", require("./leaves/leave.routes"));
router.use("/announcements", require("./announcements/announcement.routes"));
router.use("/dashboard", require("./dashboard/dashboard.routes"));

module.exports = router;
