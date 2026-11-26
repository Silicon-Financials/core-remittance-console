import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";

// Hatched, like a reserve held back: it is in the account but never offered.
export const BUFFER_FILL = "bg-[repeating-linear-gradient(135deg,var(--muted-foreground)_0_1px,transparent_1px_5px)] opacity-60";

export const CAPACITY_PARTS = [
  { key: "available", label: "Available", fill: "bg-chart-1" },
  { key: "reserved", label: "Reserved", fill: "bg-amber-400" },
  { key: "spent", label: "Paid since sync", fill: "bg-muted-foreground/35" },
  { key: "buffer", label: "Buffer", fill: BUFFER_FILL },
] as const;

/** How the partner's reported balance splits; the parts sum to it. */
export function CapacityBar({ account }: { account: LiquidityAccount }) {
  const sizes = {
    available: Math.max(Number(account.availableMinor ?? 0), 0),
    reserved: Number(account.activeReservedMinor),
    spent: Number(account.consumedSinceMinor),
    buffer: Number(account.bufferMinor),
  };

  return (
    <div className="flex h-2 gap-0.5" aria-hidden>
      {CAPACITY_PARTS.map((part) => (
        <span key={part.key} className={`rounded-full ${part.fill}`} style={{ flexGrow: sizes[part.key] }} />
      ))}
    </div>
  );
}
