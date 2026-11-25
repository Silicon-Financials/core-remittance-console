"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { navSectionsFor } from "./nav-items";
import { SAMPLE_SESSION } from "./sample-session";
import { useShellStore } from "./shell.store";
import { useWorkspace } from "./use-workspace";

const SHORTCUTS = [
  { keys: "↑ ↓", label: "Move" },
  { keys: "↵", label: "Open" },
  { keys: "Esc", label: "Close" },
];

export function SearchDialog() {
  const router = useRouter();
  const workspace = useWorkspace();
  const { isSearchOpen, setSearchOpen } = useShellStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setSearchOpen(true);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setSearchOpen]);

  return (
    <CommandDialog open={isSearchOpen} onOpenChange={setSearchOpen} title="Search" description="Go to a page" className="top-[12vh] shadow-2xl sm:max-w-[640px]">
      <Command className="p-0 [&_[cmdk-item]]:h-10 [&_[cmdk-item]]:gap-3 [&_[cmdk-item]]:px-3 [&_[data-slot=command-input-wrapper]]:p-2 [&_[data-slot=input-group]]:h-11!">
        <CommandInput placeholder="Go to a page" />
        <CommandList className="max-h-[min(420px,55vh)] px-1 pb-2">
          <CommandEmpty>No pages found.</CommandEmpty>
          {navSectionsFor(workspace, SAMPLE_SESSION.bureau.role).map((section) => (
            <CommandGroup key={section.label ?? "top"} heading={section.label}>
              {section.items.map(({ title, href, icon: Icon }) => (
                <CommandItem
                  key={title}
                  disabled={!href}
                  onSelect={() => {
                    if (!href) return;
                    setSearchOpen(false);
                    router.push(href);
                  }}
                >
                  <Icon />
                  {title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
        <div className="flex items-center gap-4 border-t px-4 py-2.5 text-xs text-muted-foreground max-sm:hidden">
          {SHORTCUTS.map((shortcut) => (
            <span key={shortcut.label} className="flex items-center gap-1.5">
              <kbd className="rounded-md border bg-muted px-1.5 font-sans text-[11px] leading-5">{shortcut.keys}</kbd>
              {shortcut.label}
            </span>
          ))}
        </div>
      </Command>
    </CommandDialog>
  );
}
