/** Parses `YYYY-MM-DD` as a local date. `new Date()` would read it as UTC. */
export function getDateParts(isoDate: string) {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  const value = new Date(year, month - 1, day);

  return {
    month: value.toLocaleDateString('en-US', { month: 'short' }),
    day: String(day).padStart(2, '0'),
  };
}
