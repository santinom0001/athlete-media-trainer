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

  const riskyPhrases = ["hate", "terrible", "worst", "stupid", "idiot", "quit", "angry", "furious", "sucks", "awful", "loser", "pathetic"];
  const confidentPhrases = ["focused", "committed", "proud", "excited", "confident", "determined", "ready", "trust", "believe", "working hard"];
  const professionalPhrases = ["team", "grateful", "opportunity", "process", "respect", "appreciate", "moving forward", "improve", "grow"];

  const lowerAnswer = answer.toLowerCase();
  const riskyCount = riskyPhrases.filter(p => lowerAnswer.includes(p)).length;
  const confidentCount = confidentPhrases.filter(p => lowerAnswer.includes(p)).length;
  const proCount = professionalPhrases.filter(p => lowerAnswer.includes(p)).length;

  const lengthBonus = Math.min(wordCount / 3, 15);

  const confidenceScore = Math.min(100, Math.max(10,
    40 + confidentCount * 10 + lengthBonus - riskyCount * 8
  ));
  const professionalismScore = Math.min(100, Math.max(10,
    45 + proCount * 10 + lengthBonus - riskyCount * 10
  ));
  const mediaRiskScore = Math.min(100, Math.max(5,
    5 + riskyCount * 20 + (wordCount < 10 ? 20 : 0)
  ));

  const improvedResponse = generateImprovedResponse(question, answer);
  const fakeHeadline = generateFakeHeadline(question, answer, mediaRiskScore);

  const confidenceFeedback = confidenceScore >= 70
    ? "Your answer projects strong conviction and self-assurance."
    : confidenceScore >= 45
    ? "Your answer sounds somewhat hesitant. Use more assertive language."
    : "Your response lacks confidence. Reframe with positive, decisive language.";

  const professionalismFeedback = professionalismScore >= 70
    ? "Professional tone maintained throughout — good team-first messaging."
    : professionalismScore >= 45
    ? "Mostly professional, but could use more team-oriented language."
    : "Sounds reactive. Redirect to team goals and forward-looking statements.";

  const mediaRiskFeedback = mediaRiskScore <= 20
    ? "Low risk — this answer is media-safe and unlikely to generate controversy."
    : mediaRiskScore <= 50
    ? "Moderate risk — a few phrases could be taken out of context."
    : "High risk — this answer contains material that tabloids will run with. Revise before going on record.";

  return {
    confidenceScore: Math.round(confidenceScore),
    professionalismScore: Math.round(professionalismScore),
    mediaRiskScore: Math.round(mediaRiskScore),
    improvedResponse,
    fakeHeadline,
    confidenceFeedback,
    professionalismFeedback,
    mediaRiskFeedback,
  };
}

function generateImprovedResponse(question: string, answer: string) {
  const lower = question.toLowerCase();
  if (lower.includes("critic") || lower.includes("not performing")) {
    return "I appreciate the feedback, and I think that kind of scrutiny pushes me to be better. I'm focused on putting in the work every single day, trusting the process with my teammates and coaches, and letting my performance on the field speak for itself. That's all I can control.";
  }
  if (lower.includes("lost") || lower.includes("went wrong")) {
    return "Credit to the other team — they came ready to play. We fell short today, and that's on all of us. We'll watch the film, identify what we need to fix, and come back sharper. This group is resilient and I have full confidence we'll respond the right way.";
  }
  if (lower.includes("trade") || lower.includes("rumors")) {
    return "I'm focused on what I can control, and right now that's my preparation and giving everything I have to this team. I'll let the people in the front office handle the business side of things. My job is to compete and help this team win.";
  }
  if (lower.includes("pressure") || lower.includes("highest-paid") || lower.includes("contract")) {
    return "The expectations that come with this role are something I embrace. I've worked my whole life for this opportunity, and I hold myself to the same high standards as anyone else. I'm focused on earning every dollar through my performance and leadership every day.";
  }
  return "I appreciate the question. My focus right now is on the team and continuing to improve. We have a strong group that believes in each other, and I'm committed to doing my part to help us succeed. I'll keep working hard and trust that the results will follow.";
}

function generateFakeHeadline(question: string, answer: string, riskScore: number) {
  const lower = answer.toLowerCase();

  if (riskScore > 50) {
    if (lower.includes("hate") || lower.includes("furious")) {
      return `EXPLOSIVE: Star athlete unleashes fury in shocking press conference meltdown`;
    }
    if (lower.includes("quit") || lower.includes("out")) {
      return `BOMBSHELL: Superstar's cryptic comments spark immediate trade demands`;
    }
    return `HOT MIC: Athlete's unfiltered rant sends social media into frenzy`;
  }

  const questionLower = question.toLowerCase();
  if (questionLower.includes("critic")) {
    return `Athlete claps back at critics with composed, measured response`;
  }
  if (questionLower.includes("lost") || questionLower.includes("went wrong")) {
    return `Captain takes responsibility after tough loss, vows team will bounce back`;
  }
  if (questionLower.includes("trade")) {
    return `Star player plays it cool amid swirling trade rumors: "I'm focused on winning"`;
  }
  if (questionLower.includes("pressure") || questionLower.includes("contract")) {
    return `Highest-paid player silences doubters with poised press conference`;
  }
  return `Veteran athlete delivers measured response, impresses media veterans`;
}

function ScoreBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="score-bar mt-2">
      <div
        className="score-bar-fill"
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  );
}

function ScoreColor(score: number, isRisk = false) {
  if (isRisk) {
    if (score <= 25) return "#22c55e";
    if (score <= 55) return "#f59e0b";
    return "#ef4444";
  }
  if (score >= 70) return "#22c55e";
  if (score >= 45) return "#f59e0b";
  return "#ef4444";
}

export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const [question, setQuestion] = useState(getRandomQuestion());
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState<ReturnType<typeof analyzeAnswer> | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSubmit = () => {
    if (answer.trim().length < 5) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      setResults(analyzeAnswer(question.q, answer));
      setIsAnalyzing(false);
    }, 1400);
  };

  const handleNext = () => {
    setQuestion(getRandomQuestion());
    setAnswer("");
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border bg-background/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 group"
          >
            <span className="text-muted-foreground group-hover:text-foreground transition-colors text-sm">←</span>
            <span className="text-primary font-black text-xl">PRESS</span>
            <span className="font-black text-xl">PREP</span>
          </button>
          <div className="flex items-center gap-2 border border-primary/40 text-primary text-xs font-bold px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            LIVE INTERVIEW
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Question card */}
        <div className="bg-card border border-border rounded-xl p-8 mb-8 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-5">
            <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
              {question.cat}
            </span>
            <span className="text-muted-foreground text-xs">Press Conference Q&A</span>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">
              🎤
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2">Reporter</p>
              <p className="text-lg font-semibold leading-relaxed">{question.q}</p>
            </div>
          </div>
        </div>

        {/* Answer box */}
        <div className="bg-card border border-border rounded-xl p-8 mb-8 animate-fade-in-up delay-100">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-sm">
              🏆
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">You</p>
              <p className="text-sm text-muted-foreground">Athlete Response</p>
            </div>
          </div>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here... Be honest, the AI will analyze how it would play in the media."
            className="w-full bg-background border border-border rounded-lg p-4 text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary transition-colors text-base leading-relaxed min-h-[140px]"
            disabled={isAnalyzing || !!results}
          />

          <div className="flex items-center justify-between mt-4">
            <span className="text-muted-foreground text-xs">
              {answer.trim().split(/\s+/).filter(Boolean).length} words
            </span>
            {!results && (
              <button
                onClick={handleSubmit}
                disabled={answer.trim().length < 5 || isAnalyzing}
                className="bg-primary text-primary-foreground font-black px-8 py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </span>
                ) : (
                  "ANALYZE RESPONSE →"
                )}
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {results && (
          <div className="animate-fade-in-up space-y-6">
            {/* Scores */}
            <div className="bg-card border border-border rounded-xl p-8">
              <h2 className="text-xl font-black mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-sm">📊</span>
                Media Analysis Scores
              </h2>

              <div className="space-y-6">
                {/* Confidence */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm">Confidence Score</span>
                    <span className="font-black text-lg" style={{ color: ScoreColor(results.confidenceScore) }}>
                      {results.confidenceScore}/100
                    </span>
                  </div>
                  <ScoreBar value={results.confidenceScore} color={ScoreColor(results.confidenceScore)} />
                  <p className="text-muted-foreground text-sm mt-2">{results.confidenceFeedback}</p>
                </div>

                {/* Professionalism */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm">Professionalism Score</span>
                    <span className="font-black text-lg" style={{ color: ScoreColor(results.professionalismScore) }}>
                      {results.professionalismScore}/100
                    </span>
                  </div>
                  <ScoreBar value={results.professionalismScore} color={ScoreColor(results.professionalismScore)} />
                  <p className="text-muted-foreground text-sm mt-2">{results.professionalismFeedback}</p>
                </div>

                {/* Media Risk */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm">Media Risk Score</span>
                    <span className="font-black text-lg" style={{ color: ScoreColor(results.mediaRiskScore, true) }}>
                      {results.mediaRiskScore}/100
                    </span>
                  </div>
                  <ScoreBar value={results.mediaRiskScore} color={ScoreColor(results.mediaRiskScore, true)} />
                  <p className="text-muted-foreground text-sm mt-2">{results.mediaRiskFeedback}</p>
                </div>
              </div>
            </div>

            {/* Improved Response */}
            <div className="bg-card border border-primary/30 rounded-xl p-8">
              <h2 className="text-xl font-black mb-4 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-sm">✨</span>
                Pro-Level Response
              </h2>
              <p className="text-muted-foreground text-sm mb-4">How a media-trained athlete would answer this question:</p>
              <div className="bg-background border border-border rounded-lg p-5">
                <p className="text-foreground leading-relaxed italic">"{results.improvedResponse}"</p>
              </div>
            </div>

            {/* Fake Headline */}
            <div className="bg-card border border-destructive/30 rounded-xl p-8">
              <h2 className="text-xl font-black mb-4 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-destructive/20 border border-destructive/40 flex items-center justify-center text-sm">📰</span>
                How This Would Be Covered
              </h2>
              <p className="text-muted-foreground text-sm mb-4">Based on your answer, sports media would run:</p>
              <div className="bg-background border border-border rounded-lg p-5">
                <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2">SPORTS INSIDER — BREAKING</div>
                <p className="text-foreground font-black text-lg leading-tight">{results.fakeHeadline}</p>
              </div>
            </div>

            {/* Next question button */}
            <div className="flex gap-4 pt-2">
              <button
                onClick={handleNext}
                className="flex-1 bg-primary text-primary-foreground font-black py-4 rounded-xl hover:opacity-90 transition-all text-lg"
              >
                NEXT QUESTION →
              </button>
              <button
                onClick={() => setLocation("/")}
                className="border border-border text-foreground font-bold py-4 px-8 rounded-xl hover:border-primary/50 transition-all"
              >
                Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
