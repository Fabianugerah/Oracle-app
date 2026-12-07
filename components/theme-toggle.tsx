"use client";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="border border-neutral-800 dark:border-neutral-00 px-3 py-1 text-sm"
    >
      {resolvedTheme === "dark" ? "Light" : "Dark"}
    </button>
  );
}