// Every doctor sees patients in 30 minute slots, 9:00 to 17:00, with a lunch break at 13:00.
export const SLOT_TIMES = [];
for (let m = 9 * 60; m < 17 * 60; m += 30) {
  if (m >= 13 * 60 && m < 14 * 60) continue;
  SLOT_TIMES.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
}

export const isoDay = (date) => date.toISOString().slice(0, 10);
const addDays = (date, days) => new Date(date.getTime() + days * 864e5);

/** Returns a message when the date can't be booked, or '' when it is fine. Days are in UTC. */
export function dateProblem(date, workDays, now = new Date()) {
  const day = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.getTime()) || isoDay(day) !== date) {
    return 'Choose a valid date.';
  }
  if (date <= isoDay(now)) return 'Appointments can be booked from tomorrow onward.';
  if (date > isoDay(addDays(now, 60))) return 'You can book up to 60 days ahead.';
  if (!workDays.includes(day.getUTCDay())) return 'This doctor does not see patients on that day.';
  return '';
}
