import { LaptopIcon, SmartphoneIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AccountSession } from "@/features/account/account.types";
import { formatAge, formatDay } from "@/lib/date";
import { describeUserAgent } from "@/lib/user-agent";
import { SettingsSection } from "@/components/settings-section";

const ACTIVE_NOW_MS = 5 * 60_000;

interface SessionsSectionProps {
  /** Null when Better Auth needs a fresh sign-in before listing devices. */
  sessions: AccountSession[] | null;
  /** The id of the session showing this page. */
  currentId: string;
  now: number;
  isBusy: boolean;
  onSignOut: (session: AccountSession) => void;
  onSignOutOthers: () => void;
}

export function SessionsSection({ sessions, currentId, now, isBusy, onSignOut, onSignOutOthers }: SessionsSectionProps) {
  // Without the list we can't tell, so the button stays available.
  const hasOthers = sessions === null || sessions.some((session) => session.id !== currentId);

  const footer = hasOthers ? (
    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" disabled={isBusy} onClick={onSignOutOthers}>Sign out of all other devices</Button>
  ) : undefined;

  return (
    <SettingsSection title="Where you’re signed in" description="If you don’t recognise a device, sign it out and change your password." footer={footer}>
      {sessions === null && (
        <p className="rounded-lg border border-border/60 px-3 py-2.5 text-xs text-muted-foreground">
          For your security, the device list shows only within a day of signing in. Sign out and back in to see it.
        </p>
      )}
      <ul className="divide-y divide-border/60 rounded-lg border border-border/60 empty:hidden">
        {sessions?.map((session) => {
          const client = session.userAgent ? describeUserAgent(session.userAgent) : { device: "Unknown device", browser: "Unknown browser" };
          const isPhone = client.device === "iPhone" || client.device === "Android phone";
          const Icon = isPhone ? SmartphoneIcon : LaptopIcon;
          const isActiveNow = now - Date.parse(session.updatedAt) < ACTIVE_NOW_MS;
          const isCurrent = session.id === currentId;
          return (
            <li key={session.id} className="flex items-center gap-3 px-3.5 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="flex items-center gap-2 text-[13px] font-medium">
                  {client.device} · {client.browser}
                  {isCurrent && <span className="rounded-full bg-success px-1.5 py-0.5 text-[10px] font-medium text-success-foreground">This device</span>}
                </span>
                <span className="mt-1 block truncate text-xs text-muted-foreground tabular-nums">
                  {session.ipAddress ?? "Unknown IP"} · {isActiveNow ? "Active now" : `Last active ${formatAge(session.updatedAt, now)} ago`} · signed in {formatDay(session.createdAt)}
                </span>
              </span>
              {!isCurrent && <Button variant="outline" size="sm" disabled={isBusy} onClick={() => onSignOut(session)}>Sign out</Button>}
            </li>
          );
        })}
      </ul>
    </SettingsSection>
  );
}
