export type Sport = "all" | "soccer" | "basketball" | "football" | "baseball" | "ufc";
export type Difficulty = "easy" | "medium" | "hard";
export type Mode = "standard" | "trap" | "random";
export type TimerSetting = "off" | "30" | "45" | "60";

export interface Settings {
  sport: Sport;
  difficulty: Difficulty;
  count: number;
  mode: Mode;
  theme: "dark" | "light";
  timer: TimerSetting;
}

export const store: Settings = {
  sport: "all",
  difficulty: "medium",
  count: 5,
  mode: "random",
  theme: "dark",
  timer: "off",
};

export function applyTheme(theme: "dark" | "light") {
  store.theme = theme;
  if (theme === "light") {
    document.documentElement.classList.add("light");
  } else {
    document.documentElement.classList.remove("light");
  }
  localStorage.setItem("pp-theme", theme);
}

export function initTheme() {
  const saved = localStorage.getItem("pp-theme") as "dark" | "light" | null;
  applyTheme(saved ?? "dark");
}

export function saveSettings(s: Partial<Settings>) {
  Object.assign(store, s);
  if (s.theme) applyTheme(s.theme);
  try { localStorage.setItem("pp-settings", JSON.stringify(store)); } catch {}
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem("pp-settings");
    if (raw) Object.assign(store, JSON.parse(raw));
  } catch {}
}
