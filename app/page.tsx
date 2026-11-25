import { ThemeSwitcher } from "@/components/theme/theme-switcher";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center gap-3">
      <h1 className="text-2xl font-semibold">Gomindz</h1>
      <ThemeSwitcher />
    </main>
  );
}
