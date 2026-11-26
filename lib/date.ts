// The Gambia keeps UTC all year; a fixed zone also keeps server and browser output identical.
const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const TIME = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export const formatDay = (iso: string) => DAY.format(new Date(iso));
export const formatTime = (iso: string) => TIME.format(new Date(iso));

const HOUR = 3_600_000;

/** Compact age, e.g. "45m", "26h", "3d". */
export const formatAge = (iso: string, now: number): string => {
  const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor((now - Date.parse(iso)) / (24 * HOUR))}d`;
};
