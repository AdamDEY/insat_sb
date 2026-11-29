/** Parses `YYYY-MM-DD` as a local date. `new Date()` would read it as UTC. */
function parseDate(isoDate: string) {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);

  return new Date(year, month - 1, day);
}

export function getDateParts(isoDate: string) {
  const value = parseDate(isoDate);

  return {
    month: value.toLocaleDateString('en-US', { month: 'short' }),
    day: String(value.getDate()).padStart(2, '0'),
    weekday: value.toLocaleDateString('en-US', { weekday: 'short' }),
    dayOfMonth: value.getDate(),
  };
}

/** E.g. "Saturday, 28 November". */
export function formatLongDate(date: Date) {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
  const month = date.toLocaleDateString('en-US', { month: 'long' });

  return `${weekday}, ${date.getDate()} ${month}`;
}
