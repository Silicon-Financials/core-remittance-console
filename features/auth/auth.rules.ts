import { MIN_PASSWORD } from "@/features/account/account.rules";

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** For choosing a password: Better Auth's length limits, and the two copies matching. Null when ready. */
export const newPasswordProblem = (password: string, confirm: string): string | null => {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (password.length > 128) return "That password is too long.";
  if (confirm !== password) return "The two passwords don’t match.";
  return null;
};
