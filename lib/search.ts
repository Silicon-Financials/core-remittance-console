export const matchesSearch = (search: string, values: string[]): boolean => {
  const needle = search.trim().toLowerCase();
  return values.some((value) => value.toLowerCase().includes(needle));
};
