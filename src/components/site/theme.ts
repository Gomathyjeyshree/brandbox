"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
/** Accent colours: green is the default; the others come from the logo (shades in app/accents.css). */
export const ACCENTS = [
  { id: "green", label: "Green", swatch: "#a0d422" },
  { id: "teal", label: "BrandBox teal", swatch: "#1fa8a4" },
  { id: "blue", label: "Blue", swatch: "#2f7fc0" },
] as const;
export type Accent = (typeof ACCENTS)[number]["id"];

const THEME = "bb-theme";
// Not "bb-accent": browsers may still hold a choice from the first colour switch, which would hide the green default
const ACCENT = "bb-colour";

/** Runs in <head> before the first paint, so a saved choice never flashes the other colours. Dark and green are the defaults. */
export const THEME_SCRIPT = `try{var d=document.documentElement.dataset,a=localStorage.getItem("${ACCENT}");if(localStorage.getItem("${THEME}")==="light")d.theme="light";if(a==="teal"||a==="blue")d.accent=a}catch(e){}`;

const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const readAccent = () => (document.documentElement.dataset.accent ?? "green") as Accent;

function setTheme(t: Theme) {
  if (t === "light") document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
}
function setAccent(a: Accent) {
  if (a === "green") delete document.documentElement.dataset.accent;
  else document.documentElement.dataset.accent = a;
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });
  // Keep other open tabs in step
  const other = (e: StorageEvent) => {
    if (e.key === THEME) setTheme(e.newValue === "light" ? "light" : "dark");
    if (e.key === ACCENT) setAccent(ACCENTS.find((a) => a.id === e.newValue)?.id ?? "green");
  };
  window.addEventListener("storage", other);
  return () => {
    mo.disconnect();
    window.removeEventListener("storage", other);
  };
}

export const useTheme = () => useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
export const useAccent = () => useSyncExternalStore(subscribe, readAccent, () => "green" as Accent);

/** Saves a choice and shows it; where supported, the new colours open as a circle from the button. */
function change(key: string, value: string, go: () => void, button: HTMLElement) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the choice lasts for this visit
  }
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
  const r = button.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const root = document.documentElement;
  root.style.setProperty("--tx", `${x}px`);
  root.style.setProperty("--ty", `${y}px`);
  root.style.setProperty("--tr", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  root.classList.add("theme-switch");
  document.startViewTransition(go).finished.finally(() => root.classList.remove("theme-switch"));
}

export function switchTheme(button: HTMLElement) {
  const next: Theme = readTheme() === "light" ? "dark" : "light";
  change(THEME, next, () => setTheme(next), button);
}

export function switchAccent(next: Accent, button: HTMLElement) {
  if (next !== readAccent()) change(ACCENT, next, () => setAccent(next), button);
}
