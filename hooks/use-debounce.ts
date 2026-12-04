import { useEffect, useState } from "react";

/** The value as it was once it stopped changing for `delayMs`, so typing does not fire a request per key. */
export const useDebounce = <T>(value: T, delayMs: number): T => {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return settled;
};
