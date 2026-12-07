const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });

/** "British Pound" for GBP; the code itself when the browser has no name for it. */
export const currencyName = (code: string): string => currencyNames.of(code) ?? code;

// Allowed, not blocked: an admin may cap a currency below what a corridor permits per transfer.
export const CAP_BELOW_TRANSFER_WARNING = "This 24-hour cap is lower than the maximum transfer allowed by one or more corridors.";
