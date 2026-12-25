// Decides the current season from the visitor's local date.
// Christmas: 1 Dec – 25 Dec. New Year: 26 Dec – 10 Jan. Outside those: Christmas (default).

export function currentSeason(now = new Date()) {
  const m = now.getMonth(); // 0-based
  const d = now.getDate();
  if (m === 11 && d >= 26) return 'newyear';
  if (m === 0 && d <= 10) return 'newyear';
  return 'christmas';
}
