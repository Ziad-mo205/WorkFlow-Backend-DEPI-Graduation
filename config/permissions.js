const PERMISSIONS = {
  "dashboard:manager": ["Admin", "Manager"],

  "project:read": ["Admin", "Manager", "Employee"],
  "project:create": ["Admin", "Manager"],
  "project:update": ["Admin", "Manager"],
  "project:delete": ["Admin", "Manager"],

  "task:read": ["Admin", "Manager", "Employee"],
  "task:create": ["Admin", "Manager"],
  "task:update": ["Admin", "Manager", "Employee"],
  "task:delete": ["Admin", "Manager"],
};

const can = (user, permission) =>
  (PERMISSIONS[permission] || []).includes(user.role);

const permissionsFor = (role) =>
  Object.keys(PERMISSIONS).filter((permission) =>
    PERMISSIONS[permission].includes(role),
  );

module.exports = { PERMISSIONS, can, permissionsFor };