export const initialsOf = (name: string): string => {
  const [first, second] = name.trim().split(/\s+/);
  if (!second) return first.charAt(0);
  return first.charAt(0) + second.charAt(0);
};
