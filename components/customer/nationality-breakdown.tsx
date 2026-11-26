import { Card } from "@/components/ui/card";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import type { CustomerSummary } from "@/features/customer/customer.types";

const SHOWN = 4;
// One hue, lighter as the share falls; the remainder is neutral.
const SHADES = ["bg-chart-1", "bg-chart-1/70", "bg-chart-1/45", "bg-chart-1/25"];

export function NationalityBreakdown({ summary }: { summary: CustomerSummary }) {
  const total = summary.byNationality.reduce((sum, entry) => sum + entry.count, 0);
  const top = summary.byNationality.slice(0, SHOWN);
  const otherCount = total - top.reduce((sum, entry) => sum + entry.count, 0);
  const rows = [
    ...top.map((entry, index) => ({ label: COUNTRY_NAME[entry.country] ?? entry.country, count: entry.count, shade: SHADES[index] })),
    { label: "Other", count: otherCount, shade: "bg-muted-foreground/25" },
  ];

  return (
    <Card className="gap-4 px-5 py-5">
      <h2 className="text-base font-medium">By nationality</h2>
      <div className="flex h-1.5 gap-0.5" aria-hidden>
        {rows.map((row) => <span key={row.label} className={`rounded-full ${row.shade}`} style={{ flexGrow: row.count }} />)}
      </div>
      <ul className="flex flex-col gap-2 text-[13px]">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span className={`size-2 shrink-0 rounded-xs ${row.shade}`} />
            <span className="text-muted-foreground">{row.label}</span>
            <span className="mx-1 flex-1 border-b border-dotted" />
            <span className="tabular-nums">{row.count}</span>
            <span className="w-9 text-right text-muted-foreground tabular-nums">{Math.round((row.count / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
