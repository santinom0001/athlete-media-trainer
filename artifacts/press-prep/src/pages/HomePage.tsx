import { useLocation } from "wouter";

const features = [
  {
    icon: "🎯",
    title: "Confidence Analysis",
    desc: "Get a real-time confidence score based on your word choice, tone, and structure. Know exactly how you come across before the cameras roll.",
  },
  {
    icon: "⚠️",
    title: "Media Risk Detection",
    desc: "Identify risky phrases, controversial takes, and statements that could end up on the wrong front page. Protect your reputation before it's too late.",
  },
  {
    icon: "📰",
    title: "Fake Headlines",
    desc: "See how tabloids and sports media could spin your words into a damaging headline. If it looks bad here, it'll look worse out there.",
  },
  {
    icon: "🏆",
    title: "Athlete Media Training",
    desc: "Practice with real sports interview questions. Get pro-level coaching on how to answer like a champion — calm, clear, and camera-ready.",
  },
];

const ticker = [
  "BREAKING: Rookie sensation crushes post-game press conference",
  "EXCLUSIVE: Veteran star masters the art of the non-answer",
  "REPORT: Media coach reveals secrets of the locker room interview",
  "LIVE: All-star athlete goes viral for perfect press conference response",
];

export default function HomePage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-primary font-black text-2xl tracking-tight">PRESS</span>
            <span className="font-black text-2xl tracking-tight">PREP</span>
          </div>
          <button
            onClick={() => setLocation("/interview")}
            className="bg-primary text-primary-foreground font-bold px-5 py-2 rounded text-sm hover:opacity-90 transition-opacity"
          >
            Start Training
          </button>
        </div>
      </nav>

      {/* Ticker */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-primary text-primary-foreground py-1.5 text-xs font-bold overflow-hidden ticker-wrap">
        <div className="ticker-content">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="mx-8">
              ● {t}
            </span>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="relative pt-36 pb-24 px-6 flex flex-col items-center text-center min-h-screen justify-center">
        {/* Background gradient */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full bg-primary/10 blur-[120px]" />
        </div>

        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 border border-primary/40 text-primary text-xs font-bold px-4 py-1.5 rounded-full mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            ATHLETE MEDIA TRAINING PLATFORM
          </div>

          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6 animate-fade-in-up">
            Train Like a Pro
            <br />
            <span className="gradient-text">Before the Cameras</span>
            <br />
            Turn On
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-fade-in-up delay-200">
            Master the press conference. Handle the heat. Control your narrative.
            PressPrep puts you through real sports interview scenarios so you're
            never caught off guard.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up delay-300">
            <button
              onClick={() => setLocation("/interview")}
              className="bg-primary text-primary-foreground font-black text-lg px-10 py-4 rounded-lg hover:opacity-90 transition-all animate-pulse-glow"
            >
              START INTERVIEW →
            </button>
            <button className="border border-border text-foreground font-bold text-lg px-10 py-4 rounded-lg hover:border-primary/50 hover:bg-card transition-all">
              Watch Demo
            </button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-xl mx-auto animate-fade-in delay-500">
            {[
              { num: "50+", label: "Interview Questions" },
              { num: "3", label: "Score Metrics" },
              { num: "100%", label: "Media Ready" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-black gradient-text">{s.num}</div>
                <div className="text-muted-foreground text-xs mt-1 font-medium uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">How It Works</p>
            <h2 className="text-4xl md:text-5xl font-black">Your Media Training</h2>
            <p className="text-muted-foreground text-lg mt-4 max-w-xl mx-auto">
              Four pillars that turn nervous athletes into media professionals.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="bg-card border border-border rounded-xl p-8 card-hover"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-black mb-3">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-6">
            Ready to Take the Mic?
          </h2>
          <p className="text-muted-foreground text-lg mb-10">
            One question. One answer. See exactly how the media would cover your words.
          </p>
          <button
            onClick={() => setLocation("/interview")}
            className="bg-primary text-primary-foreground font-black text-xl px-12 py-5 rounded-xl hover:opacity-90 transition-all animate-pulse-glow"
          >
            START YOUR INTERVIEW →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-primary font-black">PRESS</span>
            <span className="font-black">PREP</span>
          </div>
          <p className="text-muted-foreground text-sm">
            Train like a pro. Talk like a champion.
          </p>
        </div>
      </footer>
    </div>
  );
}
