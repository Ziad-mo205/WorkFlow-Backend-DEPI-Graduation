const DAY = 24 * 60 * 60 * 1000;

const utcMidnight = (d) =>
  new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

const startOfToday = () => utcMidnight(new Date());

const startOfWeek = () => {
  const today = startOfToday();
  return new Date(today.getTime() - today.getUTCDay() * DAY);
};

const startOfMonth = (offset = 0) => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1),
  );
};

const parseISODate = (value) => new Date(`${value}T00:00:00.000Z`);

module.exports = { DAY, startOfToday, startOfWeek, startOfMonth, parseISODate };
