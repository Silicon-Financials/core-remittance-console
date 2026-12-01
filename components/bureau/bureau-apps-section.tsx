"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { FieldRow } from "@/components/field-row";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { appKeyProblem } from "@/features/bureau/bureau.rules";
import type { BureauApp } from "@/features/bureau/bureau.types";

interface BureauAppsSectionProps {
  apps: BureauApp[];
  onAdd: () => void;
  onToggle: (app: BureauApp) => void;
}

/** The customer apps that send transfers for this bureau, each identified by its app key. */
export function BureauAppsSection({ apps, onAdd, onToggle }: BureauAppsSectionProps) {
  const [isAdding, setAdding] = useState(false);
  const [appKey, setAppKey] = useState("");
  const [name, setName] = useState("");
  const problem = appKeyProblem(appKey, name);

  const add = () => {
    onAdd();
    setAdding(false);
    setAppKey("");
    setName("");
  };

  const footer = !isAdding ? <Button size="sm" variant="outline" onClick={() => setAdding(true)}><PlusIcon />Add app</Button> : undefined;

  return (
    <SettingsSection title="Apps" description="The customer apps that send through this bureau. Each sends its app key with every request; turning one off stops it at once." footer={footer}>
      {apps.length === 0 && !isAdding && <p className="text-xs text-muted-foreground">No apps yet. Customers can’t send until one is added.</p>}
      {apps.length > 0 && (
        <ul className="divide-y divide-border/60 rounded-lg border border-border/60">
          {apps.map((app) => (
            <li key={app.id} className="flex items-center gap-3 px-3.5 py-3">
              <span className={`size-1.5 shrink-0 rounded-full ${app.status === "ENABLED" ? "bg-emerald-500" : "bg-muted-foreground/50"}`} />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[13px] font-medium">{app.name}</span>
                <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{app.appKey}</span>
              </span>
              <span className="text-xs text-muted-foreground">{app.status === "ENABLED" ? "On" : "Off"}</span>
              <Button size="sm" variant="outline" onClick={() => onToggle(app)}>{app.status === "ENABLED" ? "Turn off" : "Turn on"}</Button>
            </li>
          ))}
        </ul>
      )}
      {isAdding && (
        <div className="flex flex-col gap-3 rounded-lg border border-border/60 p-3.5">
          <div className="grid gap-3 @xl/main:grid-cols-2">
            <FieldRow label="App name" htmlFor="app-name">
              <Input id="app-name" autoFocus maxLength={120} placeholder="e.g. Kairaba Send (mobile app)" value={name} className="h-8 text-xs" onChange={(event) => setName(event.target.value)} />
            </FieldRow>
            <FieldRow label="App key" htmlFor="app-key" hint="Can’t be changed later.">
              <Input id="app-key" maxLength={50} placeholder="kairaba-mobile" value={appKey} className="h-8 font-mono text-xs" onChange={(event) => setAppKey(event.target.value.toLowerCase())} />
            </FieldRow>
          </div>
          {problem && (appKey !== "" || name !== "") && <p className="text-xs text-destructive">{problem}</p>}
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
            <Button size="sm" disabled={problem !== null} onClick={add}>Add app</Button>
          </div>
        </div>
      )}
    </SettingsSection>
  );
}
