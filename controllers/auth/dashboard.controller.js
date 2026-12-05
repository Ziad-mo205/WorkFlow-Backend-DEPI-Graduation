const User = require("../model/user.model");
const Project = require("../model/project.model");
const Task = require("../model/task.model");
const Leave = require("../model/leave.model");
const Announcement = require("../model/announcement.model");
const Activity = require("../model/activity.model");
const sendResponse = require("../utils/response");
const { balancesOf } = require("../utils/leave");
const { withProgress } = require("../services/project.service");
const {
  DAY,
  startOfToday,
  startOfWeek,
  startOfMonth,
} = require("../utils/dates");

const notDone = { $ne: "Completed" };
const range = (from, to) => ({ $gte: from, $lt: to });
const percentChange = (now, before) =>
  before ? Math.round(((now - before) / before) * 100) : null;
const person = (u) =>
  u ? { id: u.id, name: u.name, initials: u.initials } : null;
const announce = (a) => ({
  id: a.id,
  announce: a.title,
  isImportant: a.isImportant,
  createdAt: a.createdAt,
});

const windows = () => {
  const weekStart = startOfWeek();
  return {
    today: startOfToday(),
    weekStart,
    weekEnd: new Date(weekStart.getTime() + 7 * DAY),
    lastWeekStart: new Date(weekStart.getTime() - 7 * DAY),
    monthStart: startOfMonth(0),
    nextMonth: startOfMonth(1),
    lastMonth: startOfMonth(-1),
  };
};

exports.employee = async (req, res) => {
  const me = req.user;
  const w = windows();
  const mine = { assignee: me._id };

  const [
    openTasks,
    inProgress,
    tasksThisWeek,
    tasksDueThisMonth,
    completedTasksThisMonth,
    completedTasksLastMonth,
    tasks,
    projects,
    announcements,
  ] = await Promise.all([
    Task.countDocuments({ ...mine, status: notDone }),
    Task.countDocuments({ ...mine, status: "In Progress" }),
    Task.countDocuments({
      ...mine,
      status: notDone,
      dueDate: range(w.weekStart, w.weekEnd),
    }),
    Task.countDocuments({
      ...mine,
      status: notDone,
      dueDate: range(w.monthStart, w.nextMonth),
    }),
    Task.countDocuments({
      ...mine,
      completedAt: range(w.monthStart, w.nextMonth),
    }),
    Task.countDocuments({
      ...mine,
      completedAt: range(w.lastMonth, w.monthStart),
    }),
    Task.find({ ...mine, status: notDone })
      .sort({ dueDate: 1 })
      .limit(8)
      .populate("project", "name"),
    Project.find({
      $or: [{ members: me._id }, { manager: me._id }],
      status: notDone,
    })
      .sort({ dueDate: 1 })
      .limit(6),
    Announcement.find(Announcement.visibleFilter(me))
      .sort({ isImportant: -1, createdAt: -1 })
      .limit(3),
  ]);

  const balances = balancesOf(me);
  const withPct = await withProgress(projects);

  return sendResponse(res, 200, "Dashboard loaded.", {
    employeeName: me.name,
    openTasks,
    inProgress,
    tasksThisWeek,
    tasksDueThisMonth,
    completedTasksThisMonth,
    completedTasksLastMonth,
    leaveBalance: balances.find((b) => b.key === "annual").remaining,
    tasks: tasks.map((t) => ({
      id: t.id,
      code: t.code,
      name: t.title,
      status: t.status,
      project: t.project?.name,
    })),
    leaves: balances.map((b) => ({
      id: b.key,
      name: b.name,
      total: b.total,
      days: b.remaining,
    })),
    projects: withPct.map((p) => ({
      id: p.id,
      name: p.name,
      progress: p.progress,
    })),
    announcements: announcements.map(announce),
  });
};

exports.manager = async (req, res) => {
  const me = req.user;
  const w = windows();
  const employeeIds = await User.distinct("_id", { role: "Employee" });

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
    leaveRequestsToReview,
  ] = await Promise.all([
    Project.countDocuments({ status: "Active" }),
    Project.countDocuments({
      status: notDone,
      dueDate: range(w.monthStart, w.nextMonth),
    }),
    Task.countDocuments({ status: notDone }),
    Task.countDocuments({
      status: notDone,
      dueDate: range(w.weekStart, w.weekEnd),
    }),
    Task.countDocuments({ completedAt: range(w.weekStart, w.weekEnd) }),
    Task.countDocuments({ completedAt: range(w.lastWeekStart, w.weekStart) }),
    Task.countDocuments({ status: notDone, dueDate: { $lt: w.today } }),
    Task.countDocuments(),
    Task.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("project", "name")
      .populate("assignee", "name"),
    User.countDocuments({ status: { $ne: "Inactive" } }),
    User.find({ status: { $ne: "Inactive" } })
      .sort({ name: 1 })
      .limit(6),
    Leave.countDocuments({
      status: "Pending",
      employee: { $in: employeeIds, $ne: me._id },
    }),
  ]);

  return sendResponse(res, 200, "Dashboard loaded.", {
    managerName: me.name,
    leaveRequestsToReview,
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

exports.admin = async (req, res) => {
  const me = req.user;
  const w = windows();
  const othersPending = { status: "Pending", employee: { $ne: me._id } };

  const [
    totalEmployees,
    employeesThisMonth,
    activeProjects,
    projectsThisMonth,
    leaveRequestsNum,
    openTasks,
    overdue,
    departmentRows,
    leaveRequests,
    activities,
    announcements,
  ] = await Promise.all([
    User.countDocuments({ status: { $ne: "Inactive" } }),
    User.countDocuments({ createdAt: { $gte: w.monthStart } }),
    Project.countDocuments({ status: "Active" }),
    Project.countDocuments({
      status: notDone,
      dueDate: range(w.monthStart, w.nextMonth),
    }),
    Leave.countDocuments(othersPending),
    Task.countDocuments({ status: notDone }),
    Task.countDocuments({ status: notDone, dueDate: { $lt: w.today } }),
    User.aggregate([
      { $match: { status: { $ne: "Inactive" } } },
      { $group: { _id: "$department", num: { $sum: 1 } } },
      { $sort: { num: -1 } },
    ]),
    Leave.find(othersPending)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("employee", "name"),
    Activity.find().sort({ createdAt: -1 }).limit(10).populate("actor", "name"),
    Announcement.find({ status: "published" })
      .sort({ isImportant: -1, createdAt: -1 })
      .limit(3),
  ]);

  return sendResponse(res, 200, "Dashboard loaded.", {
    adminName: me.name,
    totalEmployees,
    employeesThisMonth,
    activeProjects,
    projectsThisMonth,
    leaveRequestsNum,
    openTasks,
    overdue,
    departments: departmentRows.map((r) => ({
      id: r._id || "unassigned",
      name: r._id || "Unassigned",
      num: r.num,
      percentage: totalEmployees
        ? Math.round((r.num / totalEmployees) * 100)
        : 0,
    })),
    leaveRequests: leaveRequests.map((l) => ({
      id: l.id,
      name: l.employee?.name,
      type: l.type,
      status: l.status,
      createdAt: l.createdAt,
    })),
    activities: activities.map((a) => ({
      id: a.id,
      name: a.actor?.name,
      action: a.action,
      createdAt: a.createdAt,
    })),
    announcements: announcements.map(announce),
  });
};
