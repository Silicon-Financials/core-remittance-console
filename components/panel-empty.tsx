export function PanelEmpty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-1 px-4 py-10 text-center">
      <p className="text-[13px] font-medium">{title}</p>
      <p className="max-w-64 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}
