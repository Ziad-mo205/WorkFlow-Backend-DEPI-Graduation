const mongoose = require("mongoose");
const { nodeEnv } = require("../config/env");
const connectdb = require("../config/db");
const User = require("../model/user.model");
const Project = require("../model/project.model");
const Task = require("../model/task.model");
const Leave = require("../model/leave.model");
const Announcement = require("../model/announcement.model");
const Activity = require("../model/activity.model");
const Counter = require("../model/counter.model");
const { nextTaskCode } = require("../services/code.service");
const { DAY, startOfToday, countWorkingDays } = require("../utils/dates");

const inDays = (n) => new Date(startOfToday().getTime() + n * DAY);

const run = async () => {
  if (nodeEnv === "production")
    throw new Error("Refusing to seed in production.");
  await connectdb();

  if ((await User.countDocuments()) > 0) {
    if (!process.argv.includes("--reset")) {
      console.log(
        "The database is not empty. Run `npm run seed -- --reset` to wipe it and seed again.",
      );
      return;
    }
    await Promise.all(
      [User, Project, Task, Leave, Announcement, Activity, Counter].map((m) =>
        m.deleteMany({}),
      ),
    );
  }

  const [admin, manager, sara, ahmed, mona, laila] = await User.create([
    {
      name: "Nour Hassan",
      email: "admin@workflow.com",
      password: "Admin1234",
      role: "Admin",
      jobTitle: "System Administrator",
      department: "IT",
    },
    {
      name: "Omar Khaled",
      email: "manager@workflow.com",
      password: "Manager1234",
      role: "Manager",
      jobTitle: "Project Manager",
      department: "Delivery",
    },
    {
      name: "Sara Mostafa",
      email: "employee@workflow.com",
      password: "Employee1234",
      jobTitle: "Frontend Developer",
      department: "Engineering",
    },
    {
      name: "Ahmed Youssef",
      email: "ahmed@workflow.com",
      password: "Employee1234",
      jobTitle: "UI Designer",
      department: "Design",
    },
    {
      name: "Mona Adel",
      email: "mona@workflow.com",
      password: "Employee1234",
      jobTitle: "Backend Developer",
      department: "Engineering",
    },
    {
      name: "Laila Tarek",
      email: "laila@workflow.com",
      password: "Employee1234",
      jobTitle: "QA Engineer",
      department: "Quality",
    },
  ]);

  const projects = await Project.create([
    {
      name: "Docan Shop",
      description: "E-commerce storefront with catalog, cart and checkout.",
      priority: "High",
      manager: manager._id,
      members: [manager._id, sara._id, ahmed._id],
      startDate: inDays(-40),
      dueDate: inDays(25),
      createdBy: admin._id,
    },
    {
      name: "HR Portal",
      description: "Leave and employee management portal.",
      manager: manager._id,
      members: [manager._id, sara._id, laila._id],
      startDate: inDays(-20),
      dueDate: inDays(12),
      createdBy: admin._id,
    },
    {
      name: "Nile Pay",
      description: "Payments integration.",
      priority: "Urgent",
      manager: manager._id,
      members: [manager._id, mona._id],
      startDate: inDays(-10),
      dueDate: inDays(40),
      createdBy: admin._id,
    },
  ]);

  const tasks = [
    ["Product page layout", 0, sara, "High", "In Progress", 3],
    ["Cart & checkout flow", 0, ahmed, "Urgent", "Review", -2],
    ["Search & filters", 0, sara, "High", "To Do", 10],
    ["Leave form validation", 1, sara, "Medium", "To Do", 5],
    ["Dashboard charts", 1, sara, "Low", "In Progress", 4],
    ["QA pass on forms", 1, laila, "Medium", "Review", 2],
    ["Payment API review", 2, mona, "High", "In Progress", -1],
    ["Style guide document", 0, ahmed, "Low", "Completed", -5, -1],
    ["Footer links", 0, sara, "Low", "Completed", -8, -9],
    ["Responsive navbar", 0, sara, "Medium", "Completed", -6, -3],
  ];
  for (const [title, p, assignee, priority, status, due, doneIn] of tasks) {
    const task = await Task.create({
      code: await nextTaskCode(),
      title,
      project: projects[p]._id,
      assignee: assignee._id,
      priority,
      status,
      dueDate: inDays(due),
      createdBy: manager._id,
      checklist: [
        { title: "Review requirements" },
        { title: "Implement", completed: status !== "To Do" },
      ],
    });
    if (status === "Completed")
      await Task.updateOne({ _id: task._id }, { completedAt: inDays(doneIn) });
  }

  await Leave.create([
    {
      employee: sara._id,
      type: "Annual leave",
      startDate: inDays(10),
      endDate: inDays(14),
      days: countWorkingDays(inDays(10), inDays(14)),
      reason: "Family event in Alexandria.",
    },
    {
      employee: mona._id,
      type: "Sick leave",
      startDate: inDays(7),
      endDate: inDays(9),
      days: countWorkingDays(inDays(7), inDays(9)),
      reason: "Doctor appointment and rest.",
    },
    {
      employee: ahmed._id,
      type: "Emergency",
      startDate: inDays(-6),
      endDate: inDays(-4),
      days: countWorkingDays(inDays(-6), inDays(-4)),
      reason: "Urgent family matter.",
      status: "Rejected",
      rejectionReason: "Critical release this week.",
      reviewedBy: manager._id,
      reviewedAt: new Date(),
    },
  ]);

  await Announcement.create([
    {
      title: "Office closed for National Day",
      content:
        "The office will be closed on Sunday and reopen on Monday. Remote work is optional.",
      isImportant: true,
      author: admin._id,
    },
    {
      title: "Q4 planning kickoff",
      content:
        "Join us Sunday at 10:00 to review quarterly goals and project priorities.",
      audience: "Management",
      author: manager._id,
    },
    {
      title: "New leave request process",
      content:
        "Leave requests are now submitted through WorkFlow and approved by your manager.",
      author: admin._id,
    },
  ]);

  await Activity.create([
    {
      actor: admin._id,
      action: "New employee added: Laila Tarek",
      entityType: "User",
      entityId: laila._id,
    },
    {
      actor: manager._id,
      action: "New project created: Nile Pay",
      entityType: "Project",
      entityId: projects[2]._id,
    },
    {
      actor: manager._id,
      action: "Leave request rejected (Emergency)",
      entityType: "Leave",
    },
  ]);

  console.log("Seed done. Demo logins:");
  console.log("  Admin    admin@workflow.com    / Admin1234");
  console.log("  Manager  manager@workflow.com  / Manager1234");
  console.log("  Employee employee@workflow.com / Employee1234");
};

run()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
