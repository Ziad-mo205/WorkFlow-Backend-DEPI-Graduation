const PERMISSIONS = {
  "user:list": ["Admin", "Manager"],
  "user:read": ["Admin", "Manager"],
  "user:create": ["Admin"],
  "user:update": ["Admin"],
  "user:role": ["Admin"],
  "user:deactivate": ["Admin"],

  "project:create": ["Admin", "Manager"],
  "project:update": ["Admin", "Manager"],
  "project:delete": ["Admin", "Manager"],

  "task:create": ["Admin", "Manager"],
  "task:update": ["Admin", "Manager"],
  "task:delete": ["Admin", "Manager"],

  "leave:review": ["Admin", "Manager"],
  "announcement:write": ["Admin", "Manager"],

  "dashboard:manager": ["Admin", "Manager"],
  "dashboard:admin": ["Admin"],
};

const can = (user, permission) =>
  (PERMISSIONS[permission] || []).includes(user.role);

const permissionsFor = (role) =>
  Object.keys(PERMISSIONS).filter((permission) =>
    PERMISSIONS[permission].includes(role),
  );

module.exports = { PERMISSIONS, can, permissionsFor };
