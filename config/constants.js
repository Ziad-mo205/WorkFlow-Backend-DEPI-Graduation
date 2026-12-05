module.exports = {
  ROLES: ["Admin", "Manager", "Employee"],
  USER_STATUSES: ["Active", "On Leave", "Inactive"],
  PROJECT_STATUSES: ["Active", "On Hold", "Completed"],
  PRIORITIES: ["Urgent", "High", "Medium", "Low"],
  TASK_STATUSES: ["To Do", "In Progress", "Review", "Completed"],
  LEAVE_TYPES: ["Annual leave", "Sick leave", "Emergency"],
  LEAVE_STATUSES: ["Pending", "Approved", "Rejected"],
  LEAVE_BALANCE_KEY: {
    "Annual leave": "annual",
    "Sick leave": "sick",
    Emergency: "emergency",
  },
  LEAVE_LABEL: {
    annual: "Annual Leave",
    sick: "Sick Leave",
    emergency: "Emergency Leave",
  },
  AUDIENCES: ["All employees", "Engineering", "Design", "Management"],
};
