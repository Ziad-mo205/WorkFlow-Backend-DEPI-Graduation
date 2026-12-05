const { LEAVE_LABEL } = require("../config/constants");

const balancesOf = (user) =>
  Object.entries(LEAVE_LABEL).map(([key, name]) => {
    const { total, used } = user.leaveBalance[key];
    return { key, name, total, used, remaining: total - used };
  });

module.exports = { balancesOf };
