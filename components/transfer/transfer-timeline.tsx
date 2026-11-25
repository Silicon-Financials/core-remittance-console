import { TRANSFER_STATUS } from "@/features/transfer/transfer.labels";
import type { TransferEvent } from "@/features/transfer/transfer.types";
import { formatDay, formatTime } from "@/lib/date";

export function TransferTimeline({ events }: { events: TransferEvent[] }) {
  const newestFirst = [...events].reverse();
  const eventsByDay = new Map<string, TransferEvent[]>();

  for (const event of newestFirst) {
    const day = formatDay(event.occurredAt);
    const dayEvents = eventsByDay.get(day) ?? [];
    dayEvents.push(event);
    eventsByDay.set(day, dayEvents);
  }

  return (
    <div className="flex flex-col gap-4">
      {Array.from(eventsByDay, ([day, dayEvents]) => (
        <section key={day}>
          <h3 className="text-sm font-medium">{day}</h3>
          <ol className="mt-3">
            {dayEvents.map((event) => (
              <li
                key={`${event.toStatus}-${event.occurredAt}`}
                className="relative flex gap-3 pb-4 before:absolute before:start-3 before:top-7 before:bottom-0 before:border-s before:border-dashed before:border-border last:pb-0 last:before:hidden"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-card">
                  <span className={`size-2 rounded-full ${TRANSFER_STATUS[event.toStatus].dot}`} />
                </span>
                <div className="pt-0.5 text-[13px] leading-snug">
                  {event.fromStatus ? (
                    <p>
                      <span className="text-muted-foreground">Status changed from </span>{TRANSFER_STATUS[event.fromStatus].label}
                      <span className="text-muted-foreground"> to </span><span className="font-medium">{TRANSFER_STATUS[event.toStatus].label}</span>
                    </p>
                  ) : (
                    <p className="font-medium">Transfer created</p>
                  )}
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">{formatTime(event.occurredAt)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
