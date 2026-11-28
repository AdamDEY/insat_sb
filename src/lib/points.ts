/** Signed points with a true minus sign, coloured by outcome. */
export function getPointsInfo(points: number) {
  if (points > 0) {
    return { label: `+${points}`, className: 'text-success' };
  }

  if (points < 0) {
    return { label: `−${Math.abs(points)}`, className: 'text-danger' };
  }

  return { label: '0', className: 'text-muted' };
}
