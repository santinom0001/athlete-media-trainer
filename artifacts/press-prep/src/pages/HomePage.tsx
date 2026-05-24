import { useState } from "react";
import { useLocation } from "wouter";
import { store, applyTheme, saveSettings, type Sport, type Difficulty, type Mode } from "../store";

const SPORTS: { id: Sport; icon: string; label: string }[] = [
  { id: "all",        icon: "🏅", label: "All Sports" },
  { id: "soccer",     icon: "⚽", label: "Soccer"     },
  { id: "basketball", icon: "🏀", label: "Basketball" },
  { id: "football",   icon: "🏈", label: "Football"   },
  { id: "baseball",   icon: "⚾", label: "Baseball"   },
  { id: "ufc",        icon: "🥊", label: "UFC / MMA"  },
];

const ticker = [
  "BREAKING: Rookie sensation crushes post-game press conference",
  "EXCLUSIVE: Veteran star masters the art of the non-answer",
  "REPORT: Media coach reveals secrets of the locker room interview",
  "LIVE: All-star goes viral for perfect press conference response",
  "ANALYSIS: How PressPrep helped athletes avoid career-ending quotes",
  "JUST IN: Star player's press conference meltdown costs team sponsor deal",
  "UPDATE: League investigating player's comments about officiating crew",
];

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [sport,      setSport] = useState<Sport>(store.sport);
  const [difficulty, setDiff]  = useState<Difficulty>(store.difficulty);
  const [count,      setCount] = useState(store.count);
  const [theme,      setTheme] = useState(store.theme);

  const handleStart = () => {
    saveSettings({ sport, difficulty, count });
    setLocation("/interview");
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="font-display text-2xl gradient-text">PRESS</span>
            <span className="font-display text-2xl">PREP</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
            <a href="#configure" className="hover:text-foreground transition-colors">Configure</a>
            <a href="#features"  className="hover:text-foreground transition-colors">Features</a>
            <button onClick={() => setLocation("/settings")} className="hover:text-foreground transition-colors flex items-center gap-1">
              ⚙️ Settings
            </button>
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle theme">
              <div className="theme-toggle-knob">{theme === "dark" ? "🌙" : "☀️"}</div>
            </button>
            <button onClick={handleStart} className="btn-primary text-sm px-5 py-2.5">Start Training</button>
          </div>
        </div>
      </header>

      {/* Ticker */}
      <div className="fixed top-14 left-0 right-0 z-40 py-1.5 ticker-wrap" style={{ background: "var(--orange)" }}>
        <div className="ticker-content text-white text-[11px] font-bold tracking-wide">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="mx-10 opacity-90">● {t}</span>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="relative pt-28 pb-16 px-6 grid-bg overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(245,78,0,0.09) 0%, transparent 70%)" }} />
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
            Practice real press conference questions. Get scored on confidence, professionalism, and media risk. One wrong word ends careers.
          </p>
          <div className="flex justify-center gap-12 anim-fade-up d3">
            {[{ num: "70+", label: "Questions" }, { num: "5", label: "Sports" }, { num: "9", label: "Risk Detectors" }, { num: "∞", label: "Scenarios" }].map(s => (
              <div key={s.label} className="text-center">
                <div className="font-display text-4xl gradient-text">{s.num}</div>
                <div className="text-muted-foreground text-xs uppercase tracking-widest mt-1 font-semibold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Configure */}
      <section id="configure" className="py-14 px-6 border-t border-border/60">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--orange)" }}>Quick Setup</p>
            <h2 className="font-display text-4xl">Configure Your Interview</h2>
          </div>
          <div className="card-base p-7 space-y-7 anim-fade-up">

            {/* Sport */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Sport</p>
              <div className="flex flex-wrap gap-2">
                {SPORTS.map(s => (
                  <button key={s.id} onClick={() => setSport(s.id)} className={`sport-chip ${sport === s.id ? "active" : ""}`}>
                    <span className="chip-icon">{s.icon}</span>
                    <span className="chip-label">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border/60" />

            {/* Difficulty */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Difficulty</p>
              <div className="grid grid-cols-3 gap-3">
                {([
                  { id: "easy" as Difficulty,   label: "Easy",   desc: "Soft questions",    cls: "diff-easy"   },
                  { id: "medium" as Difficulty, label: "Medium", desc: "Realistic mix",      cls: "diff-medium" },
                  { id: "hard" as Difficulty,   label: "Hard",   desc: "Trap questions",     cls: "diff-hard"   },
                ]).map(d => (
                  <button key={d.id} onClick={() => setDiff(d.id)} className="card-base p-4 text-left cursor-pointer"
                    style={difficulty === d.id ? { borderColor: "rgba(245,78,0,0.5)", background: "rgba(245,78,0,0.07)" } : {}}>
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-1.5 ${d.cls}`}>{d.label}</span>
                    <p className="text-muted-foreground text-xs">{d.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border/60" />

            {/* Count */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Questions</p>
              <div className="flex gap-2">
                {[3, 5, 10, 20].map(c => (
                  <button key={c} onClick={() => setCount(c)} className={`seg-btn flex-1 ${count === c ? "active" : ""}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleStart} className="btn-primary flex-1 py-4 text-base">
                START INTERVIEW — {count} {count === 1 ? "Q" : "Questions"} →
              </button>
              <button onClick={() => setLocation("/settings")} className="btn-outline py-4 px-5 text-sm">
                ⚙️
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-14 px-6 border-t border-border/60">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "var(--orange)" }}>What You Get</p>
              <h2 className="font-display text-4xl md:text-5xl leading-none">The Full Arsenal</h2>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { icon: "🚨", n: "01", title: "Nuclear Risk Detection", desc: "9-category engine detects referee blame, teammate attacks, fan insults, arrogance, and avoidance — with instant high-severity consequences." },
              { icon: "🐦", n: "02", title: "Live Social Media Simulation", desc: "Real-time fake tweets, outlet headlines, and reporter reactions generated from your exact words." },
              { icon: "⏱", n: "03", title: "Timed Press Conference Mode", desc: "Reporters get impatient. 30, 45, or 60 second timers simulate the real pressure of a live press room." },
              { icon: "🏆", n: "04", title: "Session Score & Grade", desc: "Overall interview grade at the end. Press Ready, Developing, or Needs Work — based on all your answers combined." },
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

      {/* CTA */}
      <section className="py-14 px-6 border-t border-border/60">
        <div className="max-w-2xl mx-auto">
          <div className="card-base p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 110%, rgba(245,78,0,0.09) 0%, transparent 65%)" }} />
            <h2 className="font-display text-5xl mb-4">Step Up to the Mic</h2>
            <p className="text-muted-foreground mb-8 text-sm max-w-sm mx-auto leading-relaxed">
              One wrong word ends careers. Train until every answer is bulletproof.
            </p>
            <button onClick={handleStart} className="btn-primary text-base px-12 py-4">START YOUR INTERVIEW →</button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-7 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <span className="font-display text-xl gradient-text">PRESS</span>
            <span className="font-display text-xl">PREP</span>
          </div>
          <p className="text-muted-foreground text-xs font-medium">Train like a pro. Talk like a champion.</p>
          <button onClick={() => setLocation("/settings")} className="text-muted-foreground hover:text-foreground text-xs transition-colors">⚙️ Settings</button>
        </div>
      </footer>
    </div>
  );
}
