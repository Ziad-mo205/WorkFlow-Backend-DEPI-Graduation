const ALL_ROLES = ["Admin", "Manager", "Employee"];
const STAFF_ROLES = ["Admin", "Manager"];
const ADMIN_ONLY = ["Admin"];

const PERMISSIONS = {
  // Users & Employees Management
  "user:list": STAFF_ROLES,
  "user:read": STAFF_ROLES,
  "user:create": ADMIN_ONLY,
  "user:update": ADMIN_ONLY,
  "user:role": ADMIN_ONLY,
  "user:deactivate": ADMIN_ONLY,
  "user:delete": ADMIN_ONLY,

  // Projects
  "project:list": ALL_ROLES,
  "project:read": ALL_ROLES,
  "project:create": STAFF_ROLES,
  "project:update": STAFF_ROLES,
  "project:delete": STAFF_ROLES,

  // Tasks
  "task:list": ALL_ROLES,
  "task:read": ALL_ROLES,
  "task:create": STAFF_ROLES,
  "task:update": STAFF_ROLES,
  "task:delete": STAFF_ROLES,

  // Leaves
  "leave:list": ALL_ROLES,
  "leave:read": ALL_ROLES,
  "leave:create": ALL_ROLES,
  "leave:review": STAFF_ROLES,
  "leave:cancel": ALL_ROLES,
  "leave:delete": STAFF_ROLES,

  // Announcements
  "announcement:list": ALL_ROLES,
  "announcement:read": ALL_ROLES,
  "announcement:create": STAFF_ROLES,
  "announcement:update": STAFF_ROLES,
  "announcement:delete": STAFF_ROLES,
  "announcement:write": STAFF_ROLES,

  // Dashboard
  "dashboard:employee": ALL_ROLES,
  "dashboard:manager": STAFF_ROLES,
  "dashboard:admin": ADMIN_ONLY,
};

const can = (user, permission) =>
  Boolean(
    user &&
      user.role &&
      Array.isArray(PERMISSIONS[permission]) &&
      PERMISSIONS[permission].includes(user.role),
  );

const permissionsFor = (role) =>
  Object.keys(PERMISSIONS).filter((permission) =>
    (PERMISSIONS[permission] || []).includes(role),
  );

module.exports = { PERMISSIONS, can, permissionsFor };