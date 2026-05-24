export type Sport = "all" | "soccer" | "basketball" | "football" | "baseball" | "ufc";
export type Difficulty = "easy" | "medium" | "hard";
export type Mode = "standard" | "trap" | "random";

export interface Settings {
  sport: Sport;
  difficulty: Difficulty;
  count: number;
  mode: Mode;
  theme: "dark" | "light";
}

export const store: Settings = {
  sport: "all",
  difficulty: "medium",
  count: 5,
  mode: "random",
  theme: "dark",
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
