// Works out which zones are open from the term calendar in config.js.
import { TERM, DEV } from './config.js';

const DAY = 86400000;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// The Monday that each zone opens: zone 1 on the start date, then one per teaching week (skipping breaks)
export function openingDates(count = 18) {
  const start = parse(TERM.start);
  const breaks = (TERM.breaks || []).map(parse);
  const dates = [];
  for (let w = 0; dates.length < count && w < 200; w++) {
    const monday = new Date(start.getTime() + w * 7 * DAY);
    monday.setHours(0, 0, 0, 0);
    if (breaks.some((b) => sameDay(b, monday))) continue;
    dates.push(monday);
  }
  return dates;
}

// How many zones are open today (always at least 1)
export function zonesOpen(now = new Date(), count = 18) {
  if (DEV) return count;
  const open = openingDates(count).filter((d) => d <= now).length;
  return Math.max(1, Math.min(count, open));
}

export function openingDate(num) { return openingDates()[num - 1]; }

export const niceDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
