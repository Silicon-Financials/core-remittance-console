import { create } from "zustand";

interface ShellStore {
  isSearchOpen: boolean;
  setSearchOpen: (isOpen: boolean) => void;
}

export const useShellStore = create<ShellStore>((set) => ({
  isSearchOpen: false,
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen }),
}));
