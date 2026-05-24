import { useState } from "react";
import { useLocation } from "wouter";
import { store, saveSettings, type Sport, type Difficulty, type Mode, type TimerSetting } from "../store";

const SPORTS: { id: Sport; icon: string; label: string }[] = [
  { id: "all",        icon: "🏅", label: "All Sports" },
  { id: "soccer",     icon: "⚽", label: "Soccer"     },
  { id: "basketball", icon: "🏀", label: "Basketball" },
  { id: "football",   icon: "🏈", label: "Football"   },
  { id: "baseball",   icon: "⚾", label: "Baseball"   },
  { id: "ufc",        icon: "🥊", label: "UFC / MMA"  },
];

const DIFFICULTIES: { id: Difficulty; label: string; desc: string; badge: string }[] = [
  { id: "easy",   label: "Easy",   desc: "Friendly, open-ended questions",      badge: "diff-easy"   },
  { id: "medium", label: "Medium", desc: "Realistic press conference scenarios", badge: "diff-medium" },
  { id: "hard",   label: "Hard",   desc: "Trap questions & loaded phrasing",    badge: "diff-hard"   },
];

const MODES: { id: Mode; label: string; icon: string; desc: string }[] = [
  { id: "random",   icon: "🎲", label: "Random",     desc: "Full mix of all question types"    },
  { id: "standard", icon: "🎤", label: "Standard",   desc: "Classic press conference format"   },
  { id: "trap",     icon: "⚠️", label: "Trap Mode",  desc: "Questions designed to catch you"   },
];

const TIMERS: { id: TimerSetting; label: string; desc: string }[] = [
  { id: "off", label: "No Timer",    desc: "Answer at your own pace" },
  { id: "30",  label: "30 Seconds",  desc: "Elite pressure — no time to think" },
  { id: "45",  label: "45 Seconds",  desc: "Moderate pressure" },
  { id: "60",  label: "60 Seconds",  desc: "Realistic press conference time" },
];

const COUNTS = [3, 5, 10, 20];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card-base p-6">
      <p className="text-[10px] font-black uppercase tracking-widest mb-5" style={{ color: "var(--orange)" }}>{title}</p>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const [sport,      setSport]  = useState<Sport>(store.sport);
  const [difficulty, setDiff]   = useState<Difficulty>(store.difficulty);
  const [mode,       setMode]   = useState<Mode>(store.mode);
  const [count,      setCount]  = useState(store.count);
  const [timer,      setTimer]  = useState<TimerSetting>(store.timer);
  const [theme,      setTheme]  = useState(store.theme);
  const [saved,      setSaved]  = useState(false);

  const handleSave = () => {
    saveSettings({ sport, difficulty, mode, count, timer, theme });
    setSaved(true);
    setTimeout(() => { setSaved(false); setLocation("/"); }, 900);
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveSettings({ theme: next });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Nav */}
      <header className="border-b border-border/60 bg-background/85 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => setLocation("/")} className="flex items-center gap-2 group text-muted-foreground hover:text-foreground transition-colors text-sm font-semibold">
            ← Back
          </button>
          <div className="flex items-center gap-1">
            <span className="font-display text-xl gradient-text">PRESS</span>
            <span className="font-display text-xl">PREP</span>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-10 space-y-4">

        <div className="mb-8 anim-fade-up">
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "var(--orange)" }}>Simulator Settings</p>
          <h1 className="font-display text-4xl">Configure Your Session</h1>
        </div>

        {/* Theme */}
        <Section title="Appearance">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">{theme === "dark" ? "Dark Mode" : "Light Mode"}</p>
              <p className="text-muted-foreground text-xs mt-0.5">{theme === "dark" ? "Dark background, orange accents" : "Light background, clean and minimal"}</p>
            </div>
            <button onClick={toggleTheme} className="theme-toggle flex-shrink-0">
              <div className="theme-toggle-knob">{theme === "dark" ? "🌙" : "☀️"}</div>
            </button>
          </div>
        </Section>

        {/* Sport */}
        <Section title="Sport Preference">
          <div className="flex flex-wrap gap-2">
            {SPORTS.map(s => (
              <button
                key={s.id}
                onClick={() => setSport(s.id)}
                className={`sport-chip ${sport === s.id ? "active" : ""}`}
              >
                <span className="chip-icon">{s.icon}</span>
                <span className="chip-label">{s.label}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Difficulty */}
        <Section title="Difficulty">
          <div className="grid grid-cols-3 gap-3">
            {DIFFICULTIES.map(d => (
              <button
                key={d.id}
                onClick={() => setDiff(d.id)}
                className="card-base p-4 text-left cursor-pointer transition-all"
                style={difficulty === d.id ? { borderColor: "rgba(245,78,0,0.5)", background: "rgba(245,78,0,0.07)" } : {}}
              >
                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-2 ${d.badge}`}>{d.label}</span>
                <p className="text-muted-foreground text-xs leading-snug">{d.desc}</p>
              </button>
            ))}
          </div>
        </Section>

        {/* Mode */}
        <Section title="Question Mode">
          <div className="grid grid-cols-3 gap-3">
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className="card-base p-4 text-left cursor-pointer transition-all"
                style={mode === m.id ? { borderColor: "rgba(245,78,0,0.5)", background: "rgba(245,78,0,0.07)" } : {}}
              >
                <p className="text-lg mb-1.5">{m.icon}</p>
                <p className="text-sm font-bold mb-1" style={mode === m.id ? { color: "var(--orange)" } : {}}>{m.label}</p>
                <p className="text-muted-foreground text-xs leading-snug">{m.desc}</p>
              </button>
            ))}
          </div>
        </Section>

        {/* Timer */}
        <Section title="Response Timer">
          <div className="grid grid-cols-2 gap-3">
            {TIMERS.map(t => (
              <button
                key={t.id}
                onClick={() => setTimer(t.id)}
                className="card-base p-4 text-left cursor-pointer transition-all flex items-center gap-3"
                style={timer === t.id ? { borderColor: "rgba(245,78,0,0.5)", background: "rgba(245,78,0,0.07)" } : {}}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                  style={timer === t.id ? { background: "rgba(245,78,0,0.15)", color: "var(--orange)" } : { background: "hsl(var(--secondary))" }}>
                  {t.id === "off" ? "∞" : t.id}
                </div>
                <div>
                  <p className="text-sm font-bold" style={timer === t.id ? { color: "var(--orange)" } : {}}>{t.label}</p>
                  <p className="text-muted-foreground text-xs">{t.desc}</p>
                </div>
              </button>
            ))}
          </div>
          {timer !== "off" && (
            <div className="mt-3 rounded-lg p-3 text-xs text-muted-foreground" style={{ background: "rgba(245,78,0,0.07)", border: "1px solid rgba(245,78,0,0.2)" }}>
              ⏱ When time expires, your answer is submitted automatically. Reporters will note the hesitation.
            </div>
          )}
        </Section>

        {/* Question Count */}
        <Section title="Number of Questions">
          <div className="flex gap-2">
            {COUNTS.map(c => (
              <button
                key={c}
                onClick={() => setCount(c)}
                className={`seg-btn flex-1 ${count === c ? "active" : ""}`}
              >
                {c === 20 ? "20" : c}
              </button>
            ))}
          </div>
          <p className="text-muted-foreground text-xs mt-3">{count} question{count > 1 ? "s" : ""} per session — you'll get a full analysis summary at the end.</p>
        </Section>

        {/* Save */}
        <button
          onClick={handleSave}
          className="btn-primary w-full py-4 text-base anim-fade-up"
          style={saved ? { background: "#22c55e" } : {}}
        >
          {saved ? "✓ Saved — Returning to Home" : "Save Settings & Return →"}
        </button>
        <div className="h-6" />
      </div>
    </div>
  );
}
