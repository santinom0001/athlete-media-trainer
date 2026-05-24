import { useState } from "react";
import { useLocation } from "wouter";
import { store, applyTheme, type Sport, type Difficulty, type Mode } from "../store";

const SPORTS: { id: Sport; icon: string; label: string }[] = [
  { id: "all",        icon: "🏅", label: "All Sports" },
  { id: "soccer",     icon: "⚽", label: "Soccer"     },
  { id: "basketball", icon: "🏀", label: "Basketball" },
  { id: "football",   icon: "🏈", label: "Football"   },
  { id: "baseball",   icon: "⚾", label: "Baseball"   },
  { id: "ufc",        icon: "🥊", label: "UFC / MMA"  },
];

const DIFFICULTIES: { id: Difficulty; label: string; desc: string }[] = [
  { id: "easy",   label: "Easy",   desc: "Soft, friendly questions" },
  { id: "medium", label: "Medium", desc: "Realistic mixed press room" },
  { id: "hard",   label: "Hard",   desc: "Trap questions & gotchas" },
];

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: "random",   label: "Random",    desc: "Full mix of scenarios" },
  { id: "standard", label: "Standard",  desc: "Classic press conference" },
  { id: "trap",     label: "Trap Mode", desc: "Designed to catch you out" },
];

const COUNTS = [3, 5, 10, 20];

const ticker = [
  "BREAKING: Rookie sensation crushes post-game press conference",
  "EXCLUSIVE: Veteran star masters the art of the non-answer",
  "REPORT: Media coach reveals secrets of the locker room interview",
  "LIVE: All-star goes viral for perfect press conference response",
  "ANALYSIS: How PressPrep helped athletes avoid career-ending quotes",
];

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [sport, setSport]       = useState<Sport>(store.sport);
  const [difficulty, setDiff]   = useState<Difficulty>(store.difficulty);
  const [mode, setMode]         = useState<Mode>(store.mode);
  const [count, setCount]       = useState(store.count);
  const [theme, setTheme]       = useState(store.theme);

  const handleStart = () => {
    store.sport      = sport;
    store.difficulty = difficulty;
    store.mode       = mode;
    store.count      = count;
    setLocation("/interview");
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* ── Nav ── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl" style={{ transition: "background-color 0.25s ease" }}>
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="font-display text-2xl gradient-text">PRESS</span>
            <span className="font-display text-2xl">PREP</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
            <a href="#configure" className="hover:text-foreground transition-colors">Configure</a>
            <a href="#features"  className="hover:text-foreground transition-colors">Features</a>
          </nav>
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button onClick={toggleTheme} className="theme-toggle" title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
              <div className="theme-toggle-knob">{theme === "dark" ? "🌙" : "☀️"}</div>
            </button>
            <button onClick={handleStart} className="btn-primary text-sm px-5 py-2.5">
              Start Training
            </button>
          </div>
        </div>
      </header>

      {/* ── Ticker ── */}
      <div className="fixed top-14 left-0 right-0 z-40 py-1.5 ticker-wrap" style={{ background: "var(--orange)" }}>
        <div className="ticker-content text-white text-[11px] font-bold tracking-wide">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="mx-10 opacity-90">● {t}</span>
          ))}
        </div>
      </div>

      {/* ── Hero ── */}
      <section className="relative pt-28 pb-16 px-6 grid-bg overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[380px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(245,78,0,0.1) 0%, transparent 70%)" }} />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 border text-[11px] font-bold px-4 py-1.5 rounded-full mb-8 anim-fade-in tracking-widest uppercase"
            style={{ borderColor: "rgba(245,78,0,0.3)", background: "rgba(245,78,0,0.08)", color: "var(--orange)" }}>
            <span className="w-1.5 h-1.5 rounded-full live-dot" style={{ background: "var(--orange)" }} />
            Athlete Media Training Platform
          </div>

          <h1 className="font-display text-[68px] md:text-[96px] leading-none mb-6 anim-fade-up d1">
            Train Like a Pro<br />
            <span className="gradient-text text-glow">Before the Cameras</span><br />
            Turn On
          </h1>

          <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-10 anim-fade-up d2 leading-relaxed">
            Practice real press conference questions. Get scored on confidence, professionalism, and media risk — instantly.
          </p>

          <div className="flex justify-center gap-12 anim-fade-up d3">
            {[{ num: "70+", label: "Questions" }, { num: "5", label: "Sports" }, { num: "9", label: "Risk Detectors" }].map(s => (
              <div key={s.label} className="text-center">
                <div className="font-display text-4xl gradient-text">{s.num}</div>
                <div className="text-muted-foreground text-xs uppercase tracking-widest mt-1 font-semibold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Configure ── */}
      <section id="configure" className="py-16 px-6 border-t border-border/60">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--orange)" }}>Customize Your Session</p>
            <h2 className="font-display text-4xl md:text-5xl">Configure Your Interview</h2>
          </div>

          <div className="card-base p-7 space-y-8 anim-fade-up">

            {/* Sport */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Sport</p>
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
            </div>

            <div className="border-t border-border/60" />

            {/* Difficulty */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Difficulty</p>
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d.id}
                    onClick={() => setDiff(d.id)}
                    className={`card-base p-4 text-left transition-all cursor-pointer ${difficulty === d.id ? "border-orange-500/50" : ""}`}
                    style={difficulty === d.id ? { borderColor: "rgba(245,78,0,0.5)", background: "rgba(245,78,0,0.07)" } : {}}
                  >
                    <p className={`text-[10px] font-black uppercase tracking-wider mb-1 diff-${d.id} rounded-sm px-1.5 py-0.5 inline-block`}>{d.label}</p>
                    <p className="text-muted-foreground text-xs mt-1">{d.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border/60" />

            {/* Mode */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Question Mode</p>
              <div className="grid grid-cols-3 gap-3">
                {MODES.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`card-base p-4 text-left cursor-pointer`}
                    style={mode === m.id ? { borderColor: "rgba(245,78,0,0.5)", background: "rgba(245,78,0,0.07)" } : {}}
                  >
                    <p className="text-sm font-bold mb-1"
                      style={mode === m.id ? { color: "var(--orange)" } : {}}>
                      {m.label}
                    </p>
                    <p className="text-muted-foreground text-xs">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border/60" />

            {/* Question Count */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Number of Questions</p>
              <div className="flex gap-2">
                {COUNTS.map(c => (
                  <button
                    key={c}
                    onClick={() => setCount(c)}
                    className={`seg-btn flex-1 ${count === c ? "active" : ""}`}
                  >
                    {c === 20 ? "20 (Full)" : c}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={handleStart} className="btn-primary w-full py-4 text-base mt-2">
              START INTERVIEW — {count} {count === 1 ? "Question" : "Questions"} →
            </button>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-16 px-6 border-t border-border/60">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--orange)" }}>What You Get</p>
              <h2 className="font-display text-4xl md:text-5xl leading-none">Four Pillars of<br />Media Mastery</h2>
            </div>
            <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
              Every tool you need to walk into any press conference with total confidence.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              { icon: "📊", n: "01", title: "Confidence Analysis", desc: "Real-time scoring on word choice, structure, and assertiveness. Know exactly how you come across before cameras roll." },
              { icon: "🛡", n: "02", title: "Media Risk Detection", desc: "9 risk detectors catch dangerous phrases — referee blame, teammate attacks, arrogance — before they go viral." },
              { icon: "📰", n: "03", title: "Fake Headlines", desc: "See exactly how tabloids would spin your answer. If it looks bad in our preview, it'll look worse on ESPN." },
              { icon: "🏆", n: "04", title: "Pro-Level Coaching", desc: "Get the polished, camera-ready response a $500/hr media coach would give you. Train until every answer sounds like a champion." },
            ].map((f, i) => (
              <div key={f.title} className={`card-base card-hover p-7 anim-fade-up d${i + 2}`}>
                <div className="flex items-start justify-between mb-5">
                  <span className="text-3xl">{f.icon}</span>
                  <span className="font-display text-4xl text-muted-foreground/20">{f.n}</span>
                </div>
                <div className="accent-line mb-4" />
                <h3 className="font-display text-2xl mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 px-6 border-t border-border/60">
        <div className="max-w-2xl mx-auto">
          <div className="card-base p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: "radial-gradient(ellipse at 50% 110%, rgba(245,78,0,0.1) 0%, transparent 65%)" }} />
            <h2 className="font-display text-5xl mb-4">Step Up to the Mic</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed text-sm">
              One question. One answer. Instant feedback. See exactly how media would cover your words — before it's live.
            </p>
            <button onClick={handleStart} className="btn-primary text-base px-12 py-4">
              START YOUR INTERVIEW →
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/60 py-7 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <span className="font-display text-xl gradient-text">PRESS</span>
            <span className="font-display text-xl">PREP</span>
          </div>
          <p className="text-muted-foreground text-xs font-medium">Train like a pro. Talk like a champion.</p>
          <p className="text-muted-foreground text-xs">© 2025 PressPrep</p>
        </div>
      </footer>

    </div>
  );
}
