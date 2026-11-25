"use client";

import { usePathname } from "next/navigation";

import type { Workspace } from "./shell.types";

export const useWorkspace = (): Workspace => (usePathname().startsWith("/platform") ? "platform" : "bureau");
