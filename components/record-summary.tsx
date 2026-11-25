import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initialsOf } from "@/lib/initials";

interface RecordSummaryProps {
  name: string;
  detail: string;
  facts: { label: string; value: string }[];
}

export function RecordSummary({ name, detail, facts }: RecordSummaryProps) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar><AvatarFallback className="text-xs font-medium">{initialsOf(name)}</AvatarFallback></Avatar>
        <div className="min-w-0 leading-tight">
          <p className="truncate font-medium">{name}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{detail}</p>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-dashed pt-3">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="mt-0.5 tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
