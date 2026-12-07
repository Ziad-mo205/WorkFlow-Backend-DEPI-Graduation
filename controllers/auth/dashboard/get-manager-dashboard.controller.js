const User = require("../../model/user.model");
const Project = require("../../model/project.model");
const Task = require("../../model/task.model");
const sendResponse = require("../../utils/response");
const {
  DAY,
  startOfToday,
  startOfWeek,
  startOfMonth,
} = require("../../utils/dates");

const notDone = { $ne: "Completed" };
const range = (from, to) => ({ $gte: from, $lt: to });
const percentChange = (now, before) =>
  before ? Math.round(((now - before) / before) * 100) : null;
const person = (u) =>
  u ? { id: u.id, name: u.name, initials: u.initials } : null;

const getManagerDashboard = async (req, res) => {
  const today = startOfToday();
  const weekStart = startOfWeek();
  const weekEnd = new Date(weekStart.getTime() + 7 * DAY);
  const lastWeekStart = new Date(weekStart.getTime() - 7 * DAY);
  const monthStart = startOfMonth(0);
  const nextMonth = startOfMonth(1);
  const activeUsers = { status: { $ne: "Inactive" } };

  const [
    activeProjects,
    projectsDueThisMonth,
    openTasks,
    tasksDueThisWeek,
    completedThisWeek,
    completedLastWeek,
    overdue,
    totalTasks,
    recentTasks,
    employeesTotal,
    employees,
  ] = await Promise.all([
    Project.countDocuments({ status: "Active" }),
    Project.countDocuments({
      status: notDone,
      dueDate: range(monthStart, nextMonth),
    }),
    Task.countDocuments({ status: notDone }),
    Task.countDocuments({
      status: notDone,
      dueDate: range(weekStart, weekEnd),
    }),
    Task.countDocuments({ completedAt: range(weekStart, weekEnd) }),
    Task.countDocuments({ completedAt: range(lastWeekStart, weekStart) }),
    Task.countDocuments({ status: notDone, dueDate: { $lt: today } }),
    Task.countDocuments(),
    Task.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("project", "name")
      .populate("assignee", "name"),
    User.countDocuments(activeUsers),
    User.find(activeUsers).sort({ name: 1 }).limit(6),
  ]);

  return sendResponse(res, 200, "Dashboard loaded.", {
    managerName: req.user.name,
    stats: {
      activeProjects,
      projectsDueThisMonth,
      openTasks,
      tasksDueThisWeek,
      completedThisWeek,
      completedChangePercent: percentChange(
        completedThisWeek,
        completedLastWeek,
      ),
      overdue,
    },
    tasks: {
      total: totalTasks,
      overdue,
      items: recentTasks.map((t) => ({
        id: t.id,
        code: t.code,
        title: t.title,
        project: t.project?.name,
        assignee: person(t.assignee),
        priority: t.priority,
        status: t.status,
        dueDate: t.dueDate,
      })),
    },
    employees: {
      total: employeesTotal,
      items: employees.map((u) => ({
        ...person(u),
        jobTitle: u.jobTitle,
        role: u.role,
      })),
    },
  });
};

module.exports = getManagerDashboard;
