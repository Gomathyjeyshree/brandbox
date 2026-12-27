"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

const THEME = "bb-theme";

/** Runs in <head> before the first paint, so a saved choice never flashes the other colours. Dark is the default. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function setTheme(t: Theme) {
  if (t === "light") document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // Keep other open tabs in step
  const other = (e: StorageEvent) => {
    if (e.key === THEME) setTheme(e.newValue === "light" ? "light" : "dark");
  };
  window.addEventListener("storage", other);
  return () => {
    mo.disconnect();
    window.removeEventListener("storage", other);
  };
}

export const useTheme = () => useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);

/** Saves a choice and shows it; where supported, the new colours open as a circle from the button. */
function change(next: Theme, button: HTMLElement) {
  try {
    localStorage.setItem(THEME, next);
  } catch {
    // Private mode: the choice lasts for this visit
  }
  const go = () => setTheme(next);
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
  change(readTheme() === "light" ? "dark" : "light", button);
}
