// ───────── Game settings ─────────

// TERM CALENDAR — one new zone opens every week, on Monday.
//   start:  the Monday of week 1 (Zone 1). Before this date, Zone 1 is open.
//   breaks: the Monday of any holiday week (e.g. half-term). No new zone opens in those weeks.
// Dates are written 'YYYY-MM-DD'.
export const TERM = {
  start: '2027-01-04',
  breaks: [
    // '2027-02-15',
  ],
};

const params = new URLSearchParams(location.search);

// Add ?dev to the address to open every zone and make Checks available straight away (for teachers testing).
export const DEV = params.has('dev');

// How many days after passing a Challenge a word comes back for its Check.
export const CHECK_DELAY_DAYS = DEV ? 0 : 2;

export const CHALLENGE_SIZE = 10;   // words per Challenge
export const PRACTISE_SIZE = 8;     // words per practice game
