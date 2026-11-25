"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { navSectionsFor } from "./nav-items";
import { SAMPLE_SESSION } from "./sample-session";
import { useShellStore } from "./shell.store";
import { useWorkspace } from "./use-workspace";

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
    <CommandDialog open={isSearchOpen} onOpenChange={setSearchOpen} title="Search" description="Go to a page">
      <Command>
        <CommandInput placeholder="Go to a page" />
        <CommandList>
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
      </Command>
    </CommandDialog>
  );
}
