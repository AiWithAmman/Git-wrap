// Which year a wrap shows by default.
// Through January people are still sharing last year's wrap, and the new year
// has only a few days of data, so January defaults to the previous year.
export function defaultWrapYear(now = new Date()) {
  const y = now.getUTCFullYear();
  return now.getUTCMonth() === 0 ? y - 1 : y;
}

// GitHub launched in 2008; the current year is the latest one with any data.
export const FIRST_YEAR = 2008;

/** Turns a `?year=` value into a valid year, or the default when missing or invalid. */
export function parseYear(value: string | string[] | undefined | null, now = new Date()) {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = raw ? parseInt(raw, 10) : NaN;
  if (Number.isInteger(n) && n >= FIRST_YEAR && n <= now.getUTCFullYear()) return n;
  return defaultWrapYear(now);
}
