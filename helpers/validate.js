// true for a real calendar date written as YYYY-MM-DD
const isDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const isId = (value) => /^[1-9]\d{0,8}$/.test(String(value));

module.exports = { isDate, isId };
