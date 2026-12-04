import type { TenantRole } from "@/components/app-shell/shell.types";

// Mirrors the API: operations and finance see branches; only admins add or change them.
export const canEditBranches = (role: TenantRole) => role === "ADMIN";

// Branches are in The Gambia for this release, so the form never asks.
export const BRANCH_COUNTRY = "GM";

/** Same checks as the API's createBranchSchema; null when valid. */
export const branchProblem = (code: string, name: string): string | null => {
  if (!/^[A-Z0-9-]{2,20}$/.test(code.trim().toUpperCase())) return "Code: 2 to 20 letters, digits or hyphens, e.g. BJL.";
  const length = name.trim().length;
  if (length < 2 || length > 80) return "Name: 2 to 80 characters.";
  return null;
};

/**
 * Splits 100 squares between the counts so each square is one percent.
 * Largest remainder: floor every share, then hand the leftover squares to the biggest fractions.
 */
export const waffleSquares = (counts: number[]): number[] => {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return counts.map(() => 0);

  const exact = counts.map((count) => (count * 100) / total);
  const squares = exact.map((share) => Math.floor(share));
  const leftover = 100 - squares.reduce((sum, value) => sum + value, 0);
  const byRemainder = exact.map((share, index) => ({ index, remainder: share - Math.floor(share) })).sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < leftover; i++) squares[byRemainder[i].index] += 1;
  return squares;
};
