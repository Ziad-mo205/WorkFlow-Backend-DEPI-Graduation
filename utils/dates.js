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

const countWorkingDays = (start, end) => {
  let days = 0;
  const last = utcMidnight(end).getTime();
  for (let t = utcMidnight(start).getTime(); t <= last; t += DAY) {
    if (![5, 6].includes(new Date(t).getUTCDay())) days += 1;
  }
  return days;
};

module.exports = {
  DAY,
  startOfToday,
  startOfWeek,
  startOfMonth,
  parseISODate,
  countWorkingDays,
};
