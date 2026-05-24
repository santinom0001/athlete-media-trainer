import { useState } from "react";
import { useLocation } from "wouter";

const questions = [
  { q: "How do you respond to critics who say you're not performing at the level expected of you this season?", cat: "Performance" },
  { q: "Your team just lost a crucial game. Walk us through what went wrong out there today.", cat: "Loss Response" },
  { q: "There are trade rumors surrounding you. What's your reaction to the speculation?", cat: "Trade Talk" },
  { q: "You had a public disagreement with your coach this week. Can you address that?", cat: "Conflict" },
  { q: "How do you handle the pressure of being the highest-paid player on the team?", cat: "Pressure" },
  { q: "What do you say to fans who feel you've been underperforming given your contract?", cat: "Fan Relations" },
  { q: "There are reports you want out of this city. Is there any truth to that?", cat: "Rumors" },
  { q: "You just broke the team record. What does this achievement mean to you?", cat: "Achievement" },
];

function getRandomQuestion() {
  return questions[Math.floor(Math.random() * questions.length)];
}

function analyzeAnswer(question: string, answer: string) {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lowerAnswer = answer.toLowerCase();

  const riskyPhrases = ["hate", "terrible", "worst", "stupid", "idiot", "quit", "angry", "furious", "sucks", "awful", "loser", "pathetic", "disgusting", "ridiculous"];
  const confidentPhrases = ["focused", "committed", "proud", "excited", "confident", "determined", "ready", "trust", "believe", "working hard", "prepare", "driven"];
  const professionalPhrases = ["team", "grateful", "opportunity", "process", "respect", "appreciate", "moving forward", "improve", "grow", "organization", "compete", "effort"];

  const riskyCount = riskyPhrases.filter(p => lowerAnswer.includes(p)).length;
  const confidentCount = confidentPhrases.filter(p => lowerAnswer.includes(p)).length;
  const proCount = professionalPhrases.filter(p => lowerAnswer.includes(p)).length;
  const lengthBonus = Math.min(wordCount / 3, 14);

  const confidenceScore = Math.round(Math.min(100, Math.max(12, 42 + confidentCount * 10 + lengthBonus - riskyCount * 7)));
  const professionalismScore = Math.round(Math.min(100, Math.max(10, 46 + proCount * 9 + lengthBonus - riskyCount * 10)));
  const mediaRiskScore = Math.round(Math.min(100, Math.max(5, 5 + riskyCount * 20 + (wordCount < 8 ? 22 : 0))));

  return {
    confidenceScore,
    professionalismScore,
    mediaRiskScore,
    improvedResponse: generateImprovedResponse(question),
    fakeHeadline: generateFakeHeadline(question, mediaRiskScore),
    confidenceFeedback: getConfidenceFeedback(confidenceScore),
    professionalismFeedback: getProfessionalismFeedback(professionalismScore),
    mediaRiskFeedback: getMediaRiskFeedback(mediaRiskScore),
  };
}

function getConfidenceFeedback(score: number) {
  if (score >= 72) return "Strong, assertive delivery. Your answer projects genuine belief in yourself.";
  if (score >= 48) return "Somewhat hesitant. Add more decisive, forward-looking language.";
  return "Lacks conviction. Reframe with confident, positive statements about your mindset.";
}
function getProfessionalismFeedback(score: number) {
  if (score >= 72) return "Professional and team-first — exactly what coaches and sponsors want to hear.";
  if (score >= 48) return "Mostly solid, but lean more into team-oriented, forward-looking language.";
  return "Sounds reactive. Redirect to team goals and what you're doing to improve.";
}
function getMediaRiskFeedback(score: number) {
  if (score <= 22) return "Low risk — this answer is safe and unlikely to generate controversy.";
  if (score <= 52) return "Moderate risk — a few phrases could be clipped out of context.";
  return "High risk — this answer contains material tabloids will run with. Revise before going on record.";
}

function generateImprovedResponse(question: string) {
  const q = question.toLowerCase();
  if (q.includes("critic") || q.includes("not performing"))
    return "I appreciate the question, and honestly that kind of scrutiny pushes me to be better every day. I'm locked in with my teammates and coaches, trusting our process, and letting my work on the field speak for itself. That's all I can control.";
  if (q.includes("lost") || q.includes("went wrong"))
    return "Credit to them — they came ready to compete. We fell short today and that's on all of us. We'll watch the film, fix what we need to fix, and come back sharper. This group is resilient and I have full confidence we'll respond the right way.";
  if (q.includes("trade") || q.includes("rumors") || q.includes("out of this city"))
    return "I'm focused entirely on what I can control, and right now that's my preparation and giving everything I have to this team every day. I'll let the front office handle the business side. My job is to compete and help us win.";
  if (q.includes("pressure") || q.includes("highest-paid") || q.includes("contract"))
    return "The expectations that come with this role are something I embrace — I've worked my whole life for this opportunity. I hold myself to the same high standard as anyone else, and I'm focused on earning that every single day through my performance and leadership.";
  if (q.includes("conflict") || q.includes("disagreement") || q.includes("coach"))
    return "We're all competitors here and we all want to win. Any conversations I have with my coaching staff stay internal — that's how great teams operate. I have full respect for our coaching staff and we're aligned on where we want to go.";
  if (q.includes("record") || q.includes("achievement"))
    return "It's a humbling honor, truly. But individual records only mean something when the team is winning. I'm grateful for my teammates who put me in position to do this — this belongs to all of us. Now we stay focused on the bigger goal.";
  return "I appreciate the question. My focus right now is on the team and continuing to improve every day. We have a strong group that believes in each other, and I'm committed to doing my part to help us succeed. The results will come if we keep doing the work.";
}

function generateFakeHeadline(question: string, riskScore: number) {
  const q = question.toLowerCase();
  if (riskScore > 52) {
    if (q.includes("trade") || q.includes("rumors")) return "BOMBSHELL: Superstar's explosive comments spark immediate trade demands — agent summoned";
    if (q.includes("coach") || q.includes("conflict")) return "MELTDOWN: Athlete's shocking rant at coach goes viral, league investigating";
    return "HOT MIC ALERT: Unfiltered athlete sends social media into frenzy after stunning press conference";
  }
  if (q.includes("critic") || q.includes("not performing")) return "Composed athlete claps back at critics: 'I let my game do the talking'";
  if (q.includes("lost") || q.includes("went wrong")) return "Captain takes ownership after tough loss, vows team will bounce back stronger";
  if (q.includes("trade") || q.includes("rumors")) return "Unbothered star dismisses trade rumors: 'I'm focused on winning here'";
  if (q.includes("pressure") || q.includes("contract")) return "Highest-paid player silences doubters with poised, confident press conference";
  if (q.includes("record") || q.includes("achievement")) return "Record-breaker stays humble: 'This belongs to the whole team'";
  return "Veteran athlete delivers calm, measured response — media veterans take notice";
}

function scoreColor(score: number, isRisk = false) {
  if (isRisk) {
    if (score <= 25) return "#22c55e";
    if (score <= 55) return "#f59e0b";
    return "#ef4444";
  }
  if (score >= 70) return "#22c55e";
  if (score >= 46) return "#f59e0b";
  return "#ef4444";
}

function ScoreRow({ label, score, feedback, isRisk = false }: { label: string; score: number; feedback: string; isRisk?: boolean }) {
  const color = scoreColor(score, isRisk);
  return (
    <div>
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-sm font-bold">{label}</span>
        <span className="font-display text-2xl" style={{ color }}>{score}<span className="text-xs text-muted-foreground font-sans font-normal">/100</span></span>
      </div>
      <div className="score-bar">
        <div className="score-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <p className="text-muted-foreground text-xs mt-2 leading-relaxed">{feedback}</p>
    </div>
  );
}

export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const [question, setQuestion] = useState(getRandomQuestion());
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState<ReturnType<typeof analyzeAnswer> | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const handleSubmit = () => {
    if (answer.trim().length < 5) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      setResults(analyzeAnswer(question.q, answer));
      setIsAnalyzing(false);
    }, 1500);
  };

  const handleNext = () => {
    setQuestion(getRandomQuestion());
    setAnswer("");
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── Nav ── */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => setLocation("/")} className="flex items-center gap-1 group">
            <span className="text-muted-foreground group-hover:text-foreground transition-colors mr-2 text-sm">←</span>
            <span className="font-display text-xl gradient-text">PRESS</span>
            <span className="font-display text-xl">PREP</span>
          </button>
          <div className="flex items-center gap-2 bg-[#f54e00]/10 border border-[#f54e00]/25 text-[#f54e00] text-[11px] font-bold px-3.5 py-1.5 rounded-full tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f54e00] live-dot" />
            Live Interview
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">

        {/* ── Question ── */}
        <div className="card-base p-7 anim-fade-up">
          <div className="flex items-center gap-3 mb-5">
            <span className="bg-[#f54e00] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">{question.cat}</span>
            <span className="text-muted-foreground text-xs font-semibold">Press Conference Q&amp;A</span>
          </div>
          <div className="flex gap-4 items-start">
            <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-base flex-shrink-0">🎤</div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">Reporter</p>
              <p className="text-base md:text-lg font-semibold leading-relaxed">{question.q}</p>
            </div>
          </div>
        </div>

        {/* ── Answer ── */}
        <div className="card-base p-7 anim-fade-up d1">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-full bg-[#f54e00]/15 border border-[#f54e00]/30 flex items-center justify-center text-base flex-shrink-0">🏆</div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Your Response</p>
              <p className="text-xs text-muted-foreground">Answer as you would in a real press conference</p>
            </div>
          </div>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full bg-background border border-border rounded-lg p-4 text-foreground placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:border-[#f54e00]/50 focus:shadow-[0_0_0_3px_rgba(245,78,0,0.08)] transition-all text-sm leading-relaxed min-h-[130px]"
            disabled={isAnalyzing || !!results}
          />

          <div className="flex items-center justify-between mt-4">
            <span className="text-muted-foreground text-xs font-medium">{wordCount} {wordCount === 1 ? "word" : "words"}</span>
            {!results && (
              <button
                onClick={handleSubmit}
                disabled={answer.trim().length < 5 || isAnalyzing}
                className="btn-primary text-sm px-7 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              >
                {isAnalyzing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </span>
                ) : (
                  "Analyze Response →"
                )}
              </button>
            )}
          </div>
        </div>

        {/* ── Results ── */}
        {results && (
          <div className="space-y-5 anim-fade-up">

            {/* Scores */}
            <div className="card-base p-7">
              <div className="flex items-center gap-3 mb-7">
                <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-base">📊</div>
                <div>
                  <h2 className="font-display text-xl">Media Analysis</h2>
                  <p className="text-muted-foreground text-xs">Based on your response</p>
                </div>
              </div>
              <div className="space-y-7">
                <ScoreRow label="Confidence Score" score={results.confidenceScore} feedback={results.confidenceFeedback} />
                <ScoreRow label="Professionalism Score" score={results.professionalismScore} feedback={results.professionalismFeedback} />
                <ScoreRow label="Media Risk Score" score={results.mediaRiskScore} feedback={results.mediaRiskFeedback} isRisk />
              </div>
            </div>

            {/* Pro Response */}
            <div className="card-base border-[#f54e00]/25 p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-full bg-[#f54e00]/12 border border-[#f54e00]/25 flex items-center justify-center text-base">✨</div>
                <div>
                  <h2 className="font-display text-xl">Pro-Level Response</h2>
                  <p className="text-muted-foreground text-xs">How a media-trained athlete would answer</p>
                </div>
              </div>
              <div className="bg-background border border-border/60 rounded-lg p-5">
                <p className="text-foreground text-sm leading-relaxed italic opacity-90">"{results.improvedResponse}"</p>
              </div>
            </div>

            {/* Fake Headline */}
            <div className="card-base border-destructive/20 p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center text-base">📰</div>
                <div>
                  <h2 className="font-display text-xl">Media Coverage</h2>
                  <p className="text-muted-foreground text-xs">How sports media would run this story</p>
                </div>
              </div>
              <div className="bg-background border border-border/60 rounded-lg p-5">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">SPORTS INSIDER — BREAKING NEWS</p>
                <p className="text-foreground font-black text-base md:text-lg leading-snug">{results.fakeHeadline}</p>
              </div>
            </div>

            {/* Next / Home */}
            <div className="flex gap-3 pt-2 pb-8">
              <button onClick={handleNext} className="btn-primary flex-1 py-3.5 text-base">
                Next Question →
              </button>
              <button onClick={() => setLocation("/")} className="btn-outline py-3.5 px-8 text-sm">
                Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
