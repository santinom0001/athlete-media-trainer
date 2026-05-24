import { useLocation } from "wouter";

const features = [
  {
    icon: "📊",
    label: "01",
    title: "Confidence Analysis",
    desc: "Real-time scoring on word choice, structure, and assertiveness. Know exactly how you come across before the cameras roll.",
    accent: "#f54e00",
  },
  {
    icon: "🛡",
    label: "02",
    title: "Media Risk Detection",
    desc: "Flag risky phrases before they become front-page disasters. One wrong word can define a career — protect yours.",
    accent: "#f54e00",
  },
  {
    icon: "📰",
    label: "03",
    title: "Fake Headlines",
    desc: "See exactly how tabloids would spin your answer. If it looks bad in our preview, it'll look worse on ESPN.",
    accent: "#f54e00",
  },
  {
    icon: "🏆",
    label: "04",
    title: "Pro-Level Coaching",
    desc: "Get the polished, camera-ready response a media coach would give you. Train until every answer sounds like a champion.",
    accent: "#f54e00",
  },
];

const ticker = [
  "BREAKING: Rookie sensation crushes post-game press conference",
  "EXCLUSIVE: Veteran star masters the art of the non-answer",
  "REPORT: Media coach reveals secrets of the locker room interview",
  "LIVE: All-star goes viral for perfect press conference response",
  "ANALYSIS: How PressPrep helped athletes avoid career-ending quotes",
];

const stats = [
  { num: "8+", label: "Question Types" },
  { num: "3", label: "Score Metrics" },
  { num: "100%", label: "Media-Safe" },
];

export default function HomePage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* ── Navigation ── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="font-display text-2xl gradient-text">PRESS</span>
            <span className="font-display text-2xl text-foreground">PREP</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
          </nav>
          <button
            onClick={() => setLocation("/interview")}
            className="btn-primary text-sm font-bold px-5 py-2.5"
          >
            Start Training
          </button>
        </div>
      </header>

      {/* ── Ticker ── */}
      <div className="fixed top-14 left-0 right-0 z-40 bg-[#f54e00] py-1.5 ticker-wrap">
        <div className="ticker-content text-white text-[11px] font-bold tracking-wide">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="mx-10 opacity-90">
              ● {t}
            </span>
          ))}
        </div>
      </div>

      {/* ── Hero ── */}
      <section className="relative pt-28 pb-20 px-6 grid-bg noise-overlay overflow-hidden">
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(245,78,0,0.12) 0%, transparent 70%)' }} />

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 border border-[#f54e00]/30 bg-[#f54e00]/8 text-[#f54e00] text-[11px] font-bold px-4 py-1.5 rounded-full mb-8 anim-fade-in tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f54e00] live-dot" />
            Athlete Media Training Platform
          </div>

          {/* Headline */}
          <h1 className="font-display text-[72px] md:text-[100px] leading-none mb-6 anim-fade-up d1">
            Train Like a Pro
            <br />
            <span className="gradient-text text-glow">Before the Cameras</span>
            <br />
            Turn On
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl max-w-xl mx-auto mb-10 anim-fade-up d2 leading-relaxed">
            Practice real press conference questions. Get scored on confidence,
            professionalism, and media risk — instantly.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center anim-fade-up d3">
            <button
              onClick={() => setLocation("/interview")}
              className="btn-primary text-base px-10 py-4"
            >
              START INTERVIEW →
            </button>
            <button className="btn-outline text-base px-10 py-4">
              See How It Works
            </button>
          </div>

          {/* Stats row */}
          <div className="mt-14 flex justify-center gap-12 anim-fade-up d4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-4xl gradient-text">{s.num}</div>
                <div className="text-muted-foreground text-xs uppercase tracking-widest mt-1 font-semibold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Separator ── */}
      <div className="border-t border-border/60" />

      {/* ── Features ── */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-[#f54e00] text-xs font-bold uppercase tracking-widest mb-3">What You Get</p>
              <h2 className="font-display text-5xl md:text-6xl leading-none">Four Pillars of<br />Media Mastery</h2>
            </div>
            <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
              Every tool you need to walk into any press conference with total confidence.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {features.map((f, i) => (
              <div
                key={f.title}
                className={`card-base card-hover p-7 anim-fade-up d${i + 2}`}
              >
                <div className="flex items-start justify-between mb-5">
                  <span className="text-3xl">{f.icon}</span>
                  <span className="font-display text-4xl text-muted-foreground/20">{f.label}</span>
                </div>
                <div className="accent-line mb-4" />
                <h3 className="font-display text-2xl mb-3">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-20 px-6 border-t border-border/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#f54e00] text-xs font-bold uppercase tracking-widest mb-3">The Process</p>
            <h2 className="font-display text-5xl md:text-6xl">How PressPrep Works</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Get Your Question", desc: "You're handed a real press conference question — the kind reporters actually ask athletes on the hot seat." },
              { step: "02", title: "Give Your Answer", desc: "Type your response exactly how you'd say it in the room. No rehearsing. No filters. Raw and honest." },
              { step: "03", title: "See Your Results", desc: "Instantly receive scores, a pro-level improved response, and the fake headline your answer would generate." },
            ].map((s, i) => (
              <div key={s.step} className={`card-base p-7 anim-fade-up d${i + 2}`}>
                <div className="font-display text-6xl gradient-text mb-4">{s.step}</div>
                <h3 className="font-display text-2xl mb-3">{s.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 border-t border-border/60">
        <div className="max-w-3xl mx-auto">
          <div className="card-base p-10 md:p-16 text-center relative overflow-hidden">
            {/* Glow behind CTA */}
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(245,78,0,0.1) 0%, transparent 65%)' }} />
            <p className="text-[#f54e00] text-xs font-bold uppercase tracking-widest mb-4">Ready?</p>
            <h2 className="font-display text-5xl md:text-6xl mb-5">Step Up to the Mic</h2>
            <p className="text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed">
              One question. One answer. Instant feedback. See exactly how media would cover your words — before it's live.
            </p>
            <button
              onClick={() => setLocation("/interview")}
              className="btn-primary text-lg px-14 py-4"
            >
              START YOUR INTERVIEW →
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/60 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <span className="font-display text-xl gradient-text">PRESS</span>
            <span className="font-display text-xl">PREP</span>
          </div>
          <p className="text-muted-foreground text-xs font-medium">
            Train like a pro. Talk like a champion.
          </p>
          <p className="text-muted-foreground text-xs">© 2025 PressPrep</p>
        </div>
      </footer>

    </div>
  );
}
