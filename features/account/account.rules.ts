// Better Auth's defaults; the server enforces them again.
export const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;

interface PasswordDraft {
  current: string;
  next: string;
  confirm: string;
}

/** The first thing stopping a password change, in the order a person fills the form; null when ready. */
export const passwordProblem = ({ current, next, confirm }: PasswordDraft): string | null => {
  if (current === "") return "Enter your current password.";
  if (next.length < MIN_PASSWORD) return `The new password needs at least ${MIN_PASSWORD} characters.`;
  if (next.length > MAX_PASSWORD) return `The new password can’t be longer than ${MAX_PASSWORD} characters.`;
  if (next === current) return "The new password must be different from the current one.";
  if (confirm !== next) return "The two new passwords don’t match.";
  return null;
};

/** Same limits as Better Auth's user name. */
export const nameProblem = (name: string): string | null => {
  const length = name.trim().length;
  if (length < 2) return "Enter your full name.";
  if (length > 120) return "That name is too long.";
  return null;
};
