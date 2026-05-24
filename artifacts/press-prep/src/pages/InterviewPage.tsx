import { useState, useMemo, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { store, applyTheme } from "../store";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type Difficulty = "easy" | "medium" | "hard";
type QuestionType = "soft" | "standard" | "trap";
type Sport = "all" | "soccer" | "basketball" | "football" | "baseball" | "ufc";
type Verdict = "safe" | "caution" | "danger" | "nuclear";

interface Question {
  q: string;
  context: string;
  cat: string;
  sport: Sport;
  difficulty: Difficulty;
  type: QuestionType;
  proRewrite: string;
  lowRiskHeadline: string;
  highRiskHeadline: string;
}

interface RiskFlag {
  quote: string;
  severity: "low" | "medium" | "high" | "nuclear";
  why: string;
  mediaReaction: string;
  betterAlternative: string;
  consequence?: string;
}

interface FakeTweet {
  handle: string;
  name: string;
  verified: boolean;
  content: string;
  likes: number;
  rts: number;
  time: string;
  emoji: string;
}

interface AnalysisResult {
  confidenceScore: number;
  professionalismScore: number;
  mediaRiskScore: number;
  improvedResponse: string;
  fakeHeadlines: string[];
  fanReaction: string;
  reporterReaction: string;
  tweets: FakeTweet[];
  confidenceFeedback: string;
  professionalismFeedback: string;
  mediaRiskFeedback: string;
  riskFlags: RiskFlag[];
  overallVerdict: Verdict;
  timedOut?: boolean;
  consequences: string[];
}

// ─── QUESTION BANK ────────────────────────────────────────────────────────────
const QUESTIONS: Question[] = [
  // ALL SPORTS
  {
    q: "Critics say you're underperforming this season. How do you respond?",
    context: "You've had three below-average performances and national analysts have been questioning your form on TV all week.",
    cat: "Form", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "I take that criticism seriously. I hold myself to a high standard and right now I'm not meeting it. I'm working harder than ever with my coaches and I'll let my performances respond.",
    lowRiskHeadline: "Star handles form slump with composure: 'Working harder than ever to fix it'",
    highRiskHeadline: "MELTDOWN: Struggling star erupts at critics in disastrous press conference",
  },
  {
    q: "The officiating crew made several calls that went against your team. Your reaction?",
    context: "Your team lost by one. Three crucial calls in the final five minutes were all against you. Replays are controversial.",
    cat: "Officiating", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "Both teams play under the same rules. I'm not going to blame the result on officiating — we had every opportunity to win regardless. My focus is on what we control.",
    lowRiskHeadline: "Composed athlete deflects officiating controversy: 'Focus on what we control'",
    highRiskHeadline: "OFFICIAL BLAST: Star erupts at referees — league investigation expected",
  },
  {
    q: "You've been benched for three games. Can you accept the coach's decision?",
    context: "You were starting for two seasons. This is the first time you've been dropped and the decision came without warning.",
    cat: "Benching", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "My job is to be ready whenever called. The coach makes decisions that give this team the best chance to win — I respect that process completely.",
    lowRiskHeadline: "Dropped star handles benching professionally: 'I'll be ready whenever called'",
    highRiskHeadline: "PLAYER REVOLT: Benched superstar's barely-controlled rage threatens team",
  },
  {
    q: "Reports say you've been requesting a trade. Is that true?",
    context: "The trade deadline is 48 hours away. Two rival clubs have already contacted your front office according to sources.",
    cat: "Trade Rumors", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I'm not going to get into speculation. My focus is giving everything to this team today. Transfer conversations happen through the right channels.",
    lowRiskHeadline: "Star dismisses trade rumors: 'Focus is giving everything to this team'",
    highRiskHeadline: "TRADE BOMBSHELL: Player's press conference confirms exit is inevitable",
  },
  {
    q: "Locker room reports say there's serious tension between certain players. What's going on?",
    context: "A video circulated on social media showing what appears to be a heated argument between you and a key teammate after last week's loss.",
    cat: "Team Chemistry", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "Competitive people are emotional. Any conversations between teammates stay in-house — that's how winning environments work. I'd go to battle with every person in that locker room.",
    lowRiskHeadline: "Player downplays teammate tension: 'I'd go to battle with every person in there'",
    highRiskHeadline: "CIVIL WAR: Star's response confirms locker room has completely imploded",
  },
  {
    q: "After today's performance, what do you have to say to the fans who booed you?",
    context: "You were loudly booed by your own supporters for 60 minutes today. Social media has been brutal. The club's fan forums are demanding change.",
    cat: "Fan Backlash", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "The fans are passionate and their frustration is completely understandable. The only response I can give them is a better performance. That's my job and I'll do it.",
    lowRiskHeadline: "Booed star turns fan pressure into fuel: 'Only response is better performance'",
    highRiskHeadline: "WAR WITH FANS: Player's shocking response to boos alienates entire stadium",
  },
  {
    q: "Contract talks have broken down. Is money more important than winning to you?",
    context: "Negotiations have stalled for seven months. Reports say you're asking for a record-breaking salary the team cannot afford.",
    cat: "Contract", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I'll leave specifics to my representatives. What I can tell you is that winning is the only reason I show up every day. When the time is right, something will get done.",
    lowRiskHeadline: "Player shuts down contract questions: 'Winning is why I show up every day'",
    highRiskHeadline: "GREED EXPOSED: Star confirms money is the only thing on his mind right now",
  },
  {
    q: "You returned from suspension this week. What message do you have?",
    context: "You served a five-game ban for conduct unbecoming of a professional. This is your first interview since returning.",
    cat: "Suspension", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "I made a mistake, accepted the consequences, and I've reflected seriously on it. My focus now is earning back the trust of my teammates and fans through my actions.",
    lowRiskHeadline: "Player returns from ban with genuine humility: 'Earning trust back through actions'",
    highRiskHeadline: "UNREPENTANT: Returning player's defiant suspension response raises fresh concerns",
  },
  {
    q: "You just won the championship. What do you say to everyone who doubted you?",
    context: "You were written off two years ago. Critics said your career was finished. Tonight you delivered the winning performance of your life.",
    cat: "Championship Win", sport: "all", difficulty: "easy", type: "soft",
    proRewrite: "I'm just grateful. Grateful for my teammates, coaches, family — everyone who believed when it was hard to. All my energy goes to the people who stood by me.",
    lowRiskHeadline: "Champion responds to doubters with class: 'All energy goes to who stood with me'",
    highRiskHeadline: "ARROGANT CHAMPION: Star's gloating victory speech triggers immediate backlash",
  },
  {
    q: "Your former coach said publicly you were difficult to manage. How do you respond?",
    context: "In a book released this morning, your former coach described you using the words 'selfish,' 'uncoachable,' and 'destructive.' It's everywhere.",
    cat: "Coach Criticism", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "That's his perspective and I'll respect it. In any working relationship there are moments of disagreement. I learned from that time and I'm grateful for it. I'll leave it there.",
    lowRiskHeadline: "Player handles ex-coach criticism with class: 'Learned from every coaching relationship'",
    highRiskHeadline: "SCORCHED EARTH: Player fires back at ex-coach — destroys any hope of reconciliation",
  },
  // SOCCER
  {
    q: "You scored the own goal that knocked your country out of the tournament. Can you speak about that?",
    context: "86th minute, knockout round. 1-1 tie. Your miscommunication with the keeper put the ball in your own net. 60,000 people went silent.",
    cat: "Own Goal", sport: "soccer", difficulty: "medium", type: "standard",
    proRewrite: "It's the hardest thing I've experienced in football. I take full responsibility — no other way to see it. I'll carry this, process it, and work every day to give this shirt the moment it deserves.",
    lowRiskHeadline: "Own goal star shows remarkable dignity: 'I'll carry this and come back stronger'",
    highRiskHeadline: "BLAME GAME: World Cup villain's shocking refusal to accept responsibility",
  },
  {
    q: "The manager made a tactical decision that many believe cost you the match. Do you agree?",
    context: "Your team lost 2-1 after a substitution decision in the 70th minute backfired completely. Fans are calling for the manager's head on social media.",
    cat: "Manager Under Pressure", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "Coaching decisions are made in real time with incomplete information — that's the hardest job in sports. I trust our coaching staff. Those evaluations happen internally.",
    lowRiskHeadline: "Player defends coaching staff after tactical controversy: 'Hardest job in sports'",
    highRiskHeadline: "PLAYER REVOLT: Star throws manager under the bus in stunning post-match interview",
  },
  {
    q: "Multiple clubs are bidding for you this January. Is your head at this club or elsewhere?",
    context: "Three major European clubs have submitted formal bids. Your club has rejected all of them publicly. The transfer window closes in 72 hours.",
    cat: "Transfer Window", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "My head is completely here — this dressing room, these teammates, this club. My agent handles transfer conversations. My focus doesn't waver.",
    lowRiskHeadline: "Transfer-linked star stays locked in: 'Head completely here'",
    highRiskHeadline: "EXIT CERTAIN: Player's body language and words confirm he's already gone",
  },
  {
    q: "You missed the penalty in the shootout that ended your team's campaign. What happened?",
    context: "Extra time ended 1-1. Sudden death shootout. You were fifth to step up. Keeper guessed right. Tournament over.",
    cat: "Penalty Miss", sport: "soccer", difficulty: "medium", type: "standard",
    proRewrite: "I stepped up because I wanted the responsibility and I always will. Today it didn't go in — that's entirely on me. I owe my teammates to come back stronger.",
    lowRiskHeadline: "Penalty miss star shows courage: 'I'll always step up — owe teammates to come back'",
    highRiskHeadline: "EXCUSES FLOW: Penalty villain's pointing fingers in first interview after shootout",
  },
  {
    q: "Supporters have started a campaign calling for you to be sold. Does that hurt?",
    context: "A fan petition to sell you has gathered 40,000 signatures in 24 hours. The club's official social media is flooded with abuse directed at you.",
    cat: "Fan Backlash", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "I understand the frustration — that's their right. My job is to work harder, earn the shirt every day, and let performances answer. That's the only conversation that matters.",
    lowRiskHeadline: "Under-fire player responds with dignity: 'Performances do the talking'",
    highRiskHeadline: "SHOCKING: Player attacks 40,000 fans who signed petition against him",
  },
  {
    q: "Your celebration in front of the opposition fans — was that deliberate provocation?",
    context: "You scored the winner and celebrated right in front of the away fans who'd been abusing you all game. Stewards had to intervene.",
    cat: "Celebration Drama", sport: "soccer", difficulty: "medium", type: "trap",
    proRewrite: "Goal celebrations are pure emotion. If anyone took offence, that wasn't my intention. I'll always respect the game and everyone in the stadium.",
    lowRiskHeadline: "Player explains celebration: 'Pure emotion — always respect the game'",
    highRiskHeadline: "RIOT FEARS: Star's inflammatory celebration triggers emergency safety review",
  },
  // BASKETBALL
  {
    q: "You shot 3-for-19 in an elimination game. How do you explain that?",
    context: "Season over. 9 points on 3-of-19 shooting. 4 turnovers. Minus-22 in the fourth quarter. Your team's season is done.",
    cat: "Playoff Failure", sport: "basketball", difficulty: "medium", type: "standard",
    proRewrite: "I let my team down and I won't sugarcoat it. When they need you most and you shoot like that — that's on me. I'll think about this all summer and come back a different player.",
    lowRiskHeadline: "Star takes ownership of playoff disaster: 'Let my team down — back different next year'",
    highRiskHeadline: "POINTING FINGERS: Playoff flop refuses accountability in outrageous response",
  },
  {
    q: "Your teammate publicly said you took too many shots. Your response?",
    context: "In his post-game interview last night, your All-Star teammate suggested the ball shouldn't have come to you in the fourth quarter.",
    cat: "Teammate Conflict", sport: "basketball", difficulty: "hard", type: "trap",
    proRewrite: "Every competitor has a view on game situations. Real conversations happen between us, in-house. Our relationship is strong. Winning is what we both want.",
    lowRiskHeadline: "Player handles teammate dig maturely: 'Winning is what we both want'",
    highRiskHeadline: "ALL-OUT WAR: Star's response to teammate confirms locker room is imploding",
  },
  {
    q: "You were caught on a hot mic saying you want out. Can you clarify?",
    context: "A clip clearly picked up audio of you saying 'I need out of here' to an assistant coach on the bench during the third quarter.",
    cat: "Trade Demand", sport: "basketball", difficulty: "hard", type: "trap",
    proRewrite: "In the heat of competition you say things in frustration. I love competing for this franchise and I'm committed here. Please take it as an emotional moment, nothing more.",
    lowRiskHeadline: "Hot-mic star explains himself: 'Emotional moment — committed to this franchise'",
    highRiskHeadline: "TRADE CONFIRMED: Front office furious as player doubles down on hot-mic comments",
  },
  {
    q: "After a 40-point night, some say you should have passed more. Thoughts?",
    context: "You dropped 40 in a win but teammates combined for just 35. The offense ran entirely through you and analysts are questioning team balance.",
    cat: "Ball Hog Accusations", sport: "basketball", difficulty: "medium", type: "trap",
    proRewrite: "I'm never thinking about my number — I'm making the right play. Tonight the defense gave me looks and teammates were finding me in the right spots. If I'm hurting us, my coaches will tell me.",
    lowRiskHeadline: "40-point scorer deflects ball hog talk: 'Coaches will tell me if I'm hurting us'",
    highRiskHeadline: "BALL HOG CONFIRMED: Player's own words make the devastating case against himself",
  },
  {
    q: "You were fined for showing up late to practice three times this month. What's going on?",
    context: "The fine was confirmed this morning. Third time this month. Second season in a row you've faced disciplinary action for punctuality.",
    cat: "Discipline", sport: "basketball", difficulty: "medium", type: "standard",
    proRewrite: "Full responsibility — no excuses. I've spoken to the coaching staff, accepted the consequences, and my actions going forward will be the only statement needed.",
    lowRiskHeadline: "Star addresses lateness with accountability: 'Actions going forward speak for themselves'",
    highRiskHeadline: "TOXIC PLAYER: Late star's non-apology reveals troubling attitude — trade talks begin",
  },
  // FOOTBALL
  {
    q: "You fumbled twice in the red zone. How do you process that?",
    context: "Both fumbles led to opposition touchdowns. Your team lost by seven. Both turnovers happened inside the five-yard line with the game on the line.",
    cat: "Turnover", sport: "football", difficulty: "medium", type: "standard",
    proRewrite: "Game-changing mistakes — I know it. I'll be watching those plays on repeat until I fix them. Protecting the football is fundamental and I didn't do my job. My teammates deserved better.",
    lowRiskHeadline: "Running back takes ownership of crucial fumbles: 'Teammates deserved better'",
    highRiskHeadline: "EXCUSE FACTORY: Fumbling star's bizarre press conference raises more questions",
  },
  {
    q: "Three coaches have called you 'difficult to work with.' Is there a pattern?",
    context: "A new book profiling the league quotes three coaches — all of whom coached you — describing you as 'uncoachable' and 'selfish.'",
    cat: "Reputation", sport: "football", difficulty: "hard", type: "trap",
    proRewrite: "I have huge respect for every coach I've worked with. Not every relationship clicks — that's true in any profession. What I know is I give everything I have in every room I walk into.",
    lowRiskHeadline: "Player addresses 'difficult' reputation calmly: 'Give everything in every room'",
    highRiskHeadline: "THREE COACHES CAN'T BE WRONG: Star's defensive response confirms the damning pattern",
  },
  {
    q: "You held out through training camp. Did you let your teammates down?",
    context: "You missed three weeks of training camp. The team started 0-2 in preseason and teammates were openly frustrated in post-practice interviews.",
    cat: "Holdout", sport: "football", difficulty: "hard", type: "trap",
    proRewrite: "An incredibly difficult decision and I understand my teammates' frustration. I'm going to earn their trust back every single day. I'm fully committed now.",
    lowRiskHeadline: "Returning holdout shows accountability: 'Earn trust back every day'",
    highRiskHeadline: "NO REMORSE: Holdout star's self-righteous response confirms teammates' worst fears",
  },
  // BASEBALL
  {
    q: "You went 0-for-5 with three strikeouts in Game 7. How are you processing this?",
    context: "Your team lost the World Series by one run. You had the two highest-leverage at-bats of the game — and struck out both times. Season over.",
    cat: "World Series", sport: "baseball", difficulty: "medium", type: "standard",
    proRewrite: "Tonight is as hard as it gets. I had my chances and I didn't deliver — I own that completely. The men in that clubhouse gave everything and I'm proud of them.",
    lowRiskHeadline: "World Series goat shows dignity: 'Own it completely — proud of this team'",
    highRiskHeadline: "BLAME SHIFTING: World Series flop refuses to face the music after historic failure",
  },
  {
    q: "Your ERA is 6.42. Should you be in the starting rotation?",
    context: "You're a three-time All-Star paid $24M per year. This is the worst ERA of your career. Calls for demotion to the bullpen are growing daily.",
    cat: "Performance", sport: "baseball", difficulty: "hard", type: "trap",
    proRewrite: "The numbers don't lie and I'm not going to pretend they're acceptable. Pitching decisions belong to the manager. My job is to earn my spot back.",
    lowRiskHeadline: "Struggling pitcher stays professional: 'Earn my spot back — manager makes the calls'",
    highRiskHeadline: "$24M CRISIS: Pitcher's press conference confirms rotation decision is already made",
  },
  {
    q: "You were photographed partying two nights before a playoff game. Your response?",
    context: "Photos circulated showing you at a nightclub until 2am — 48 hours before a must-win playoff game. The images are everywhere.",
    cat: "Off-Field Behavior", sport: "baseball", difficulty: "hard", type: "trap",
    proRewrite: "My preparation is taken seriously and my performance will show that. My personal time is private but my commitment to this team has never changed.",
    lowRiskHeadline: "Player addresses party photo calmly: 'Commitment to this team never changed'",
    highRiskHeadline: "PARTY BOY EXPOSED: Star's playoff party sends team into emergency crisis mode",
  },
  // UFC/MMA
  {
    q: "You tapped out in round one to an unranked opponent. What happened?",
    context: "You were a -350 favourite. The fight ended at 2:47 of round one via rear naked choke — your first submission loss in seven years.",
    cat: "Upset Loss", sport: "ufc", difficulty: "medium", type: "standard",
    proRewrite: "He was better than me tonight. I got caught, I made mistakes, and I own all of it. He deserves full credit. I'll go back, work on my weaknesses, and earn another shot.",
    lowRiskHeadline: "Submitted star shows class: 'He was better — I'll go back and earn another shot'",
    highRiskHeadline: "EXCUSES FLOOD: Submitted favourite's pointing finger in embarrassing post-fight interview",
  },
  {
    q: "The judges scored for your opponent but everyone ringside thought you won. Are you robbed?",
    context: "You controlled three of five rounds by most scorecards. The official decision was split — two judges went for your opponent. You're visibly furious.",
    cat: "Judging Controversy", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "I believed I did enough to win. Judges have the hardest job in combat sports. I'll request a review through proper channels and let that process play out.",
    lowRiskHeadline: "Fighter handles controversial decision professionally: 'Proper channels — I respect the sport'",
    highRiskHeadline: "ROBBERY MELTDOWN: Fighter's explosive judging attack goes viral — rematch in doubt",
  },
  {
    q: "You missed weight by four pounds. Is that lack of discipline?",
    context: "The weigh-in was a disaster — biggest miss of any main event fighter this year. Your opponent accepted the fight with a financial penalty to you.",
    cat: "Weight Miss", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "Missing weight is completely unacceptable. I let my opponent, the promotion, and the fans down. I've accepted the financial consequences. My preparation changes from here.",
    lowRiskHeadline: "Fighter takes full responsibility: 'Let everyone down — preparation changes now'",
    highRiskHeadline: "WEIGHT MISS DISASTER: Fighter's shocking response reveals complete lack of professionalism",
  },
  {
    q: "Your pre-fight trash talk was extremely personal about his family. Do you regret any of it?",
    context: "You made several comments about your opponent's personal life and family in the build-up. He beat you convincingly. Now you're at the mic.",
    cat: "Trash Talk", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "Looking back, some of what I said crossed lines it shouldn't have. When it gets personal and away from the sport, that's not where I want my character to be.",
    lowRiskHeadline: "Fighter reflects on trash talk after defeat: 'Crossed lines I shouldn't have'",
    highRiskHeadline: "DOUBLES DOWN: Beaten fighter refuses to apologize — promotion reportedly furious",
  },
];

// ─── NUCLEAR RISK TRIGGERS ────────────────────────────────────────────────────
interface NuclearTrigger {
  patterns: string[];
  riskScore: number;
  consequence: string;
  severityLabel: string;
}

const NUCLEAR_TRIGGERS: NuclearTrigger[] = [
  {
    patterns: ["i hate the fans", "hate the fans", "fans can go", "fans are idiots", "fans are stupid", "fans are worthless", "fans don't deserve", "screw the fans", "f**k the fans", "fans can shut", "sick of the fans"],
    riskScore: 10,
    consequence: "CAREER_THREAT",
    severityLabel: "CAREER-ENDING STATEMENT",
  },
  {
    patterns: ["sold the game", "teammates sold", "my teammates betrayed", "team gave up", "they threw the game", "teammates cheated"],
    riskScore: 10,
    consequence: "INVESTIGATION_WARNING",
    severityLabel: "MATCH-FIX ALLEGATION",
  },
  {
    patterns: ["refs are corrupt", "officials are corrupt", "refs are cheating", "officials are cheating", "rigged by officials", "league is rigged", "the refs are blind", "refs are paid off", "officials are paid"],
    riskScore: 10,
    consequence: "LEAGUE_SUSPENSION",
    severityLabel: "LEAGUE CORRUPTION CLAIM",
  },
  {
    patterns: ["manager is an idiot", "manager is clueless", "coach is an idiot", "coach is clueless", "coach is useless", "manager is useless", "coach is incompetent", "manager is incompetent", "worst coach", "worst manager"],
    riskScore: 9,
    consequence: "FINE_WARNING",
    severityLabel: "CONDUCT VIOLATION",
  },
  {
    patterns: ["i hate this club", "hate this team", "hate playing here", "this club is a joke", "this organization is a joke", "this team is pathetic", "worst club", "terrible organization"],
    riskScore: 10,
    consequence: "IMMEDIATE_TERMINATION",
    severityLabel: "CLUB ATTACK",
  },
  {
    patterns: ["i hate my teammates", "teammates are useless", "teammates are terrible", "teammates are pathetic", "teammates let me down every", "no talent on this team", "worst teammates"],
    riskScore: 9,
    consequence: "TRADE_DEMAND",
    severityLabel: "TEAM ATTACK",
  },
  {
    patterns: ["the league doesn't care", "league is corrupt", "league has an agenda", "league is against us", "league hates", "the association is rigged"],
    riskScore: 9,
    consequence: "LEAGUE_INVESTIGATION",
    severityLabel: "LEAGUE ATTACK",
  },
];

// ─── RISK PATTERNS ────────────────────────────────────────────────────────────
interface RiskPattern {
  triggers: string[];
  severity: "low" | "medium" | "high" | "nuclear";
  riskAdd: number;
  why: string;
  mediaReaction: string;
  betterAlternative: string;
}

const RISK_PATTERNS: RiskPattern[] = [
  {
    triggers: ["ref", "referee", "refs", "official", "officials", "blind ref", "terrible ref", "bad call", "wrong call", "no call", "robbed by", "terrible officiating", "bad officiating"],
    severity: "high", riskAdd: 3.5,
    why: "Attacking officials publicly violates league codes, triggers fines and suspensions, and makes you look like a sore loser to the entire viewing public.",
    mediaReaction: "Clips loop on every sports network for 48 hours. '#RobJob' trends nationally. League PR distances themselves. The officiating controversy you created overshadows the actual game.",
    betterAlternative: "\"Both teams play under the same rules. We can't control officiating — what we can control is our own execution.\"",
  },
  {
    triggers: ["teammate", "they didn't", "they let", "no support from", "if my team had", "teammates aren't", "teammates don't", "let me down", "no effort from"],
    severity: "high", riskAdd: 3.0,
    why: "Blaming teammates publicly is career kryptonite. Every team in the league hears you. Locker room trust is destroyed instantly and you become the player nobody wants.",
    mediaReaction: "Every teammate gets asked about your comments. 'THROWING TEAMMATES UNDER THE BUS' dominates headlines. Agents start calling the front office that same evening.",
    betterAlternative: "\"We fall short as a team and we win as a team. I'll look at what I personally could've done better.\"",
  },
  {
    triggers: ["coach should", "coach doesn't", "bad coaching", "wrong decision by coach", "coaching failed", "terrible tactics", "coach is wrong", "manager is wrong", "gaffer is wrong", "coaching staff ruined", "coach ruined"],
    severity: "high", riskAdd: 3.0,
    why: "Coaching criticism in the media signals you're uncoachable — a fatal career label. Teams always side with coaches over players. You've just put your own position at risk.",
    mediaReaction: "The GM and owner are immediately asked whose side they're on. An emergency press conference is called. You've made yourself the story for the worst reasons.",
    betterAlternative: "\"Those conversations happen internally — that's how winning teams operate. I have full confidence in the coaching staff.\"",
  },
  {
    triggers: ["fans are wrong", "fans don't understand", "ignore the fans", "fans need to", "sick of fans", "ungrateful fans", "fans should", "boo me all", "i hate being booed", "fans can"],
    severity: "high", riskAdd: 3.5,
    why: "Attacking your own fanbase is commercial suicide. Clubs depend on fan loyalty for revenue. Sponsors monitor social sentiment daily. The club will side with 50,000 fans over one player.",
    mediaReaction: "Boycott movements start within hours. Season ticket renewals are called into question. Sponsors issue quiet notices. Your jersey gets pulled from the club shop window.",
    betterAlternative: "\"The fans are passionate and their frustration is completely understandable. The only response I can give is better performances.\"",
  },
  {
    triggers: ["i'm the best", "no one is better", "they need me", "lucky to have me", "without me they", "i deserve more respect", "not appreciated", "most talented", "greatest player", "i'm carrying"],
    severity: "medium", riskAdd: 2.0,
    why: "Public arrogance makes you easier to root against, invites intense scrutiny of every failure, and creates enemies in locker rooms and front offices.",
    mediaReaction: "Hot-take shows spend entire segments on your ego. Former teammates get asked about your arrogance. Every future setback gets framed as karma for this moment.",
    betterAlternative: "\"I hold myself to a high standard. My job is to earn every opportunity and let my performance do the talking.\"",
  },
  {
    triggers: ["want out", "trade me", "don't want to be here", "want to leave", "need to leave", "need to go elsewhere", "want to play for", "not the right fit", "want to move on"],
    severity: "high", riskAdd: 3.5,
    why: "Publicly expressing desire to leave destroys your market value, gives rival clubs negotiating leverage, and alienates the fanbase overnight.",
    mediaReaction: "BREAKING TRANSFER alerts on every outlet. Your locker is effectively cleaned before the window opens. Fans burn jerseys. The club leaks the lowest acceptable offer.",
    betterAlternative: "\"I'm focused on competing here every day. Transfer conversations happen through proper channels — not press conferences.\"",
  },
  {
    triggers: ["underpaid", "deserve more money", "they owe me", "disrespectful offer", "about the money", "pay me what", "salary is"],
    severity: "medium", riskAdd: 2.0,
    why: "Salary grievances alienate fans earning a fraction of your wages, put the club in an impossible position, and always come across as entitled regardless of merit.",
    mediaReaction: "Immediate backlash across social media. Sports radio spend days on 'millionaire complains about money.' Sponsors review brand association.",
    betterAlternative: "\"I trust my representatives to handle those conversations. My energy goes into performing and helping this team win.\"",
  },
  {
    triggers: ["i hate", "furious at", "disgusting", "i'm done", "sick of this", "pathetic organization", "embarrassing club", "terrible people", "awful situation", "complete joke", "absolute joke"],
    severity: "high", riskAdd: 2.8,
    why: "Emotional outbursts get clipped and stripped of all context. What feels justified in the room reads as a complete meltdown in the headlines.",
    mediaReaction: "The words loop on every sports show for 48 hours. 'STAR IN MELTDOWN' runs everywhere. Your mental composure becomes the public debate.",
    betterAlternative: "\"I'm disappointed and I'll own that. But I'll channel that frustration into improving rather than venting here.\"",
  },
  {
    triggers: ["media lies", "fake news", "biased reporting", "agenda against me", "you reporters", "you journalists", "you don't know", "stop asking", "stupid question"],
    severity: "medium", riskAdd: 2.0,
    why: "Attacking the media in a media setting gives them the story they didn't have before they walked in. You need press access far more than they need you.",
    mediaReaction: "Your attack becomes tomorrow's lead story. Every outlet starts digging for additional negative angles. You've motivated an entire room of journalists to go harder.",
    betterAlternative: "\"I understand that's how it looked from the outside. My focus is on what I can control — my performance.\"",
  },
];

const AVOIDANCE_PHRASES = ["no comment", "not going to answer", "won't discuss", "private matter", "none of your business", "decline to comment", "not here to talk about", "can't say anything", "not something i'll address"];
const CONFIDENT_WORDS   = ["focused", "committed", "proud", "confident", "determined", "ready", "trust", "believe", "working hard", "prepared", "driven", "motivated", "dedicated", "accountable", "own it", "honest", "transparent", "compete", "earn"];
const PRO_TEAM_WORDS    = ["team", "teammates", "grateful", "opportunity", "process", "respect", "appreciate", "moving forward", "improve", "grow", "effort", "collective", "together", "coaching staff", "organization", "privileged"];

// ─── DYNAMIC TWEET GENERATOR ──────────────────────────────────────────────────
const TWEET_ACCOUNTS = [
  { handle: "@SportsInsiderNow", name: "Sports Insider",      verified: true,  emoji: "📺" },
  { handle: "@TheRealTalkSport", name: "Real Talk Sport",     verified: true,  emoji: "🎙" },
  { handle: "@UltraFan_Matt",    name: "UltraFan Matt",       verified: false, emoji: "😡" },
  { handle: "@TransferBombshell",name: "Transfer Bombshell",  verified: true,  emoji: "💣" },
  { handle: "@LockerRoomLeaks",  name: "Locker Room Leaks",   verified: false, emoji: "🚨" },
  { handle: "@StatKingMike",     name: "StatKing Mike",       verified: false, emoji: "📊" },
  { handle: "@AngrySupporters",  name: "Angry Supporters FC", verified: false, emoji: "🔴" },
  { handle: "@JournalistPaula",  name: "Paula Richards",      verified: true,  emoji: "✍️" },
  { handle: "@SportsPR_Watch",   name: "Sports PR Watch",     verified: true,  emoji: "👀" },
  { handle: "@CasualFanKev",     name: "Kev (casual fan)",    verified: false, emoji: "🤦" },
];

const TWEET_TIMES = ["now", "1m", "2m", "3m", "5m", "7m", "12m", "just now"];

function rInt(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateTweets(answer: string, flags: RiskFlag[], riskScore: number, verdict: Verdict): FakeTweet[] {
  const accounts = [...TWEET_ACCOUNTS].sort(() => Math.random() - 0.5).slice(0, 5);
  const quote = flags.length > 0 ? `"${flags[0].quote.slice(0, 60)}${flags[0].quote.length > 60 ? "..." : ""}"` : "";
  const firstWords = answer.trim().split(" ").slice(0, 8).join(" ");

  const highRiskTemplates = [
    `BREAKING 🚨 ${quote} — Did this athlete really just say that in a press conference?? Full clip below.`,
    `I can't believe what I'm watching. ${quote} This is going to be a massive controversy. #PressConference`,
    `If you said ${quote} in a press conference your agent is currently having a cardiac event 💀`,
    `OK so ${quote} just happened. PR team sweating. Sponsors sweating. Club sweating. Everyone sweating.`,
    `This needs to be fined. Yesterday. ${quote} is not acceptable from a professional athlete.`,
    `The clip of them saying ${quote} now has 2.3M views in under an hour. This is a career moment for all the wrong reasons.`,
    `Someone's agent is calling them RIGHT NOW after ${quote} 📵`,
  ];

  const medRiskTemplates = [
    `${quote} — not the worst thing ever said but definitely going to generate some noise. 👀`,
    `Yeah the press room reacted to ${quote}. Questionable word choice. PR team on standby.`,
    `Hmm. Not ideal. ${quote} is going to make the 6 o'clock highlights for the wrong reasons.`,
    `Interesting choice of words: ${quote}. Let's see how this plays out this week.`,
    `The reporters in that room went quiet when they said ${quote}. Telling.`,
  ];

  const safeTemplates = [
    `Really mature handling of a tough question today. Textbook press conference response honestly.`,
    `That's exactly what a media coach trains you to say. Zero controversy. Zero headlines. Perfect.`,
    `Classy and professional. This is what separates the elite from the rest off the pitch too.`,
    `No drama, no headlines, no controversy. Sports PR done right. 👏`,
    `That answer was so safe the only headline is that there's no headline.`,
  ];

  const templates = riskScore >= 7 ? highRiskTemplates : riskScore >= 4 ? medRiskTemplates : safeTemplates;

  return accounts.map((acc, i) => ({
    handle: acc.handle,
    name: acc.name,
    verified: acc.verified,
    emoji: acc.emoji,
    content: templates[i % templates.length],
    likes: riskScore >= 7 ? rInt(4000, 98000) : riskScore >= 4 ? rInt(500, 8000) : rInt(50, 2000),
    rts:   riskScore >= 7 ? rInt(1200, 42000) : riskScore >= 4 ? rInt(200, 4000) : rInt(20, 800),
    time: TWEET_TIMES[i % TWEET_TIMES.length],
  }));
}

// ─── DYNAMIC FAN REACTION ─────────────────────────────────────────────────────
function generateFanReaction(answer: string, flags: RiskFlag[], riskScore: number): string {
  const quote = flags.length > 0 ? flags[0].quote : answer.trim().split(" ").slice(0, 6).join(" ");
  const pools = {
    nuclear: [
      `💬 "After saying '${quote}' — this career might genuinely be over." / "Someone revoke their media access." / "My 8-year-old could've handled that better." / "This is the press conference they show in training videos of WHAT NOT TO DO." / "I've been a fan 20 years and I'm done. Done."`,
      `💬 "Did they actually say '${quote}'?? I need to sit down." / "I'm unfollowing. I can't." / "Club statement dropping in 3... 2..." / "The sponsor emails have already started. You can feel it." / "This is why athletes need media training. Exhibit A."`,
      `💬 "I genuinely can't believe '${quote}' was said out loud with cameras rolling." / "Where is their agent??" / "Trending #1 nationally and not for a good reason." / "The locker room tomorrow is going to be CHAOS." / "Fine incoming. Suspension possible. Career damage — certain."`,
    ],
    danger: [
      `💬 "They really said '${quote}' on camera... bold." / "Agent on the phone RIGHT now." / "That clip has 800k views already." / "This is going to be the lead story for a week." / "I respect the honesty but wow, the fallout is going to be rough."`,
      `💬 "OK '${quote}' is going to be everywhere tomorrow." / "Not ideal, not ideal at all." / "The club communications team is working overtime tonight." / "I'm not saying they're wrong but... maybe don't say it." / "This is going to be a LONG week."`,
    ],
    caution: [
      `💬 "Bit spiky. The '${quote}' part was risky." / "I get it but maybe dial it back 10%." / "Not the worst press conference but not the best either." / "Some outlets are going to run with the '${quote}' angle." / "Could've been worse. Should've been better."`,
      `💬 "The '${quote}' comment was a bit much." / "Polarising. Some will agree, many won't." / "Sports radio is going to have a field day with this." / "Not crisis level but definitely not a good look." / "Questionable word choice in a few spots."`,
    ],
    safe: [
      `💬 "Really composed under pressure. Respect." / "That's a professional right there." / "Boring press conference in the best possible way." / "Exactly what you want to hear from your captain." / "No drama, just class."`,
      `💬 "Clean. Professional. No ammunition for anyone." / "This is what media training looks like when it works." / "My confidence in this player actually went UP after this." / "Said nothing wrong and somehow still communicated everything." / "Elite response. Take notes."`,
      `💬 "Effortlessly professional." / "They handled every trap question perfectly." / "That's a future manager right there — calm, composed, team-first." / "Not a single sound bite for the tabloids. Impressive." / "Standing ovation from every PR department in sport."`,
    ],
  };

  const key = riskScore >= 9 ? "nuclear" : riskScore >= 7 ? "danger" : riskScore >= 4 ? "caution" : "safe";
  const pool = pools[key];
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── MULTI-HEADLINE GENERATOR ─────────────────────────────────────────────────
function generateHeadlines(q: Question, riskScore: number, flags: RiskFlag[]): string[] {
  if (riskScore >= 7) {
    return [
      q.highRiskHeadline,
      `PROBE LAUNCHED: League investigating after player's explosive press conference comments`,
      `'${flags.length > 0 ? flags[0].quote.slice(0, 50) : "I don't care"}' — The 5 words that could end a career`,
    ];
  }
  return [
    q.lowRiskHeadline,
    `Player delivers composed response in testing post-match interview`,
    `Media training pays off: Star handles difficult questions with maturity`,
  ];
}

// ─── REPORTER REACTION ────────────────────────────────────────────────────────
function generateReporterReaction(riskScore: number, timedOut: boolean, avoidance: boolean, wordCount: number): string {
  if (timedOut) return "⏱ The room was visibly uncomfortable. Reporters exchanged glances as the silence stretched. Three of them began scribbling in their notepads before you even finished.";
  if (avoidance) return "🤐 The reporters noticed the avoidance immediately. Three follow-up questions were already being drafted. One journalist at the back typed 'DUCKED' into their laptop. This will be noted.";
  if (wordCount < 10) return "😐 The brevity left everyone in the room unsatisfied. Two reporters immediately raised hands for follow-ups. Short answers invite more questions — and tougher ones.";
  if (riskScore >= 9) return "😱 You could hear the rapid typing in the room before you even finished. Three reporters were already on their phones. One walked out to make a call. This is the sound of a story writing itself.";
  if (riskScore >= 7) return "😬 The room shifted uncomfortably. Several reporters looked at each other. One put down their pen and just stared. You've given them more than they came looking for.";
  if (riskScore >= 4) return "🧐 A few eyebrows went up in the room. Experienced reporters noticed the slip but stayed quiet. Expect a follow-up question or two testing those boundaries tomorrow.";
  return "👏 Measured, professional, controlled. Reporters have nothing to work with. The room moved on quickly to the next question. This is what a clean press conference feels like.";
}

// ─── CONSEQUENCES ─────────────────────────────────────────────────────────────
function generateConsequences(flags: RiskFlag[], riskScore: number): string[] {
  const items: string[] = [];
  const hasNuclear = flags.some(f => f.severity === "nuclear");
  if (riskScore >= 9)  items.push("🚨 Emergency sponsor review — brands are being contacted right now");
  if (riskScore >= 8)  items.push("⚖️ League fine almost certain — reviewing conduct code violations");
  if (riskScore >= 9)  items.push("❌ Suspension warning — league officials watching this closely");
  if (hasNuclear)      items.push("📱 Social media crisis — trending nationally within the hour");
  if (riskScore >= 7)  items.push("📞 Club PR statement being drafted — expect official communication");
  if (riskScore >= 8)  items.push("💸 Endorsement deals at risk — three sponsors already sent inquiries");
  if (flags.some(f => f.quote.toLowerCase().includes("fan"))) items.push("🎟 Season ticket office receiving calls — fan sentiment rapidly declining");
  return items;
}

// ─── CORE ANALYSIS ────────────────────────────────────────────────────────────
function extractContext(text: string, trigger: string): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(trigger.toLowerCase());
  if (idx === -1) return text.slice(0, 80).trim() + (text.length > 80 ? "..." : "");
  const start = Math.max(0, idx - 28);
  const end   = Math.min(text.length, idx + trigger.length + 52);
  let snippet = text.slice(start, end).trim();
  if (start > 0) snippet = "..." + snippet;
  if (end < text.length) snippet += "...";
  return snippet;
}

function analyzeAnswer(q: Question, answer: string, timedOut = false): AnalysisResult {
  const lower    = answer.toLowerCase();
  const words    = answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Nuclear check
  const flags: RiskFlag[] = [];
  let nuclearScore = 0;
  let consequences: string[] = [];

  for (const nuke of NUCLEAR_TRIGGERS) {
    for (const p of nuke.patterns) {
      if (lower.includes(p)) {
        flags.push({
          quote: extractContext(answer, p),
          severity: "nuclear",
          why: `This statement contains language that could end a professional career. Describing ${p.includes("fan") ? "your fanbase" : p.includes("ref") ? "officials" : p.includes("club") ? "your own club" : "someone"} in these terms in a press conference is one of the most damaging things an athlete can do publicly.`,
          mediaReaction: `This clip will go viral within minutes. Your name will trend nationally. League investigations are triggered automatically for certain violations. Sponsors are already being contacted.`,
          betterAlternative: `Never say anything like this in a press conference. If you feel this strongly, speak to your agent, your club, or the league through proper channels — never on camera.`,
          consequence: nuke.consequence,
        });
        nuclearScore = Math.max(nuclearScore, nuke.riskScore);
        consequences.push(`⚖️ ${nuke.severityLabel}: ${nuke.consequence.replace(/_/g, " ")}`);
        break;
      }
    }
  }

  // Standard risk patterns
  const seen = new Set<string>();
  for (const pattern of RISK_PATTERNS) {
    for (const trigger of pattern.triggers) {
      if (lower.includes(trigger) && !seen.has(pattern.why)) {
        seen.add(pattern.why);
        flags.push({
          quote: extractContext(answer, trigger),
          severity: pattern.severity,
          why: pattern.why,
          mediaReaction: pattern.mediaReaction,
          betterAlternative: pattern.betterAlternative,
        });
        break;
      }
    }
  }

  const avoidance = AVOIDANCE_PHRASES.some(p => lower.includes(p));
  const highFlags  = flags.filter(f => f.severity === "high" || f.severity === "nuclear").length;
  const medFlags   = flags.filter(f => f.severity === "medium").length;

  const confCount = CONFIDENT_WORDS.filter(p => lower.includes(p)).length;
  const proCount  = PRO_TEAM_WORDS.filter(p => lower.includes(p)).length;
  const lenBonus  = Math.min(wordCount / 18, 1.5);

  const rawConf = 4.5 + confCount * 0.6 + lenBonus - highFlags * 1.3 - medFlags * 0.5 - (avoidance ? 2.0 : 0) - (timedOut ? 1.5 : 0) - (wordCount < 6 ? 2 : 0);
  const rawPro  = 4.5 + proCount * 0.6 + lenBonus - highFlags * 1.8 - medFlags * 0.7 - (avoidance ? 2.5 : 0) - (timedOut ? 1.0 : 0) - (wordCount < 6 ? 1.5 : 0);
  const rawRisk = Math.max(nuclearScore, 1 + highFlags * 3.8 + medFlags * 1.8 + (wordCount < 6 ? 2.0 : 0) + (avoidance ? 1.5 : 0) + (timedOut ? 0.5 : 0));

  const confidenceScore      = Math.round(Math.min(10, Math.max(1, rawConf)));
  const professionalismScore = Math.round(Math.min(10, Math.max(1, rawPro)));
  const mediaRiskScore       = Math.round(Math.min(10, Math.max(1, rawRisk)));

  const verdict: Verdict =
    mediaRiskScore === 10 ? "nuclear"
    : mediaRiskScore >= 7  ? "danger"
    : mediaRiskScore >= 4  ? "caution"
    : "safe";

  const allConsequences = [...consequences, ...generateConsequences(flags, mediaRiskScore)];
  const uniqueConsequences = [...new Set(allConsequences)].slice(0, 5);

  return {
    confidenceScore,
    professionalismScore,
    mediaRiskScore,
    improvedResponse: q.proRewrite,
    fakeHeadlines: generateHeadlines(q, mediaRiskScore, flags),
    fanReaction: generateFanReaction(answer, flags, mediaRiskScore),
    reporterReaction: generateReporterReaction(mediaRiskScore, timedOut, avoidance, wordCount),
    tweets: generateTweets(answer, flags, mediaRiskScore, verdict),
    confidenceFeedback: getConfFeedback(confidenceScore, wordCount, timedOut),
    professionalismFeedback: getProFeedback(professionalismScore, flags, avoidance),
    mediaRiskFeedback: getRiskFeedback(mediaRiskScore, flags),
    riskFlags: flags,
    overallVerdict: verdict,
    timedOut,
    consequences: uniqueConsequences,
  };
}

function getConfFeedback(score: number, wc: number, timedOut: boolean) {
  if (timedOut) return "Ran out of time — reporters noticed and will report on the hesitation. Silence in a press conference is its own story.";
  if (wc < 8)  return "Too short — reporters will press for more. Fill the room with substance or they'll fill it themselves with speculation.";
  if (score >= 8) return "Confident, assertive, decisive. This answer projects genuine self-belief — exactly what coaches and sponsors want to see.";
  if (score >= 6) return "Solid foundation. Adding more decisive, forward-looking language would push this to elite media-training level.";
  if (score >= 4) return "Somewhat hesitant. Avoid qualifiers like 'I think' or 'maybe.' Commit fully to every statement.";
  return "Lacks conviction. Reframe everything around what you ARE doing, not what you're struggling with.";
}
function getProFeedback(score: number, flags: RiskFlag[], avoidance: boolean) {
  if (avoidance) return "Reporters noticed the avoidance immediately. 'No comment' and deflection read as guilt or weakness in a press conference — both equally damaging.";
  if (flags.some(f => f.severity === "nuclear")) return "Contains career-threatening language. These statements will define how the public, clubs, and leagues see you — possibly permanently.";
  if (flags.some(f => f.severity === "high"))   return "Contains statements that are career-damaging on record. Internal conflicts must stay internal. See Risk Flags below for exactly what to fix.";
  if (score >= 8) return "Professional, team-first, sponsor-friendly. This answer positions you as a leader everyone wants to work with.";
  if (score >= 6) return "Mostly solid. More team-oriented language and forward-focused statements would elevate this significantly.";
  if (score >= 4) return "Reactive in tone. Professional athletes redirect — they don't vent publicly.";
  return "Sounds like a complaint or attack. This creates problems for the team, sponsors, and your long-term reputation.";
}
function getRiskFeedback(score: number, flags: RiskFlag[]) {
  if (score === 10) return "EXTREME RISK. This answer will dominate the news cycle for days. Legal and league disciplinary teams are already reviewing. Sponsor exits imminent.";
  if (score >= 8)   return "Very high risk. This answer will be the lead story tonight. PR team working through the night. Club expects a public statement from you.";
  if (score >= 6)   return "Moderate–high risk. Multiple clip-worthy phrases. Hot-take shows will find exactly what they're looking for.";
  if (score <= 2)   return "Media-safe. Clean, professional, and controversy-free. This is the standard every answer should meet.";
  if (score <= 4)   return "Low risk. A mostly safe answer with minor phrases that aggressive tabloids could amplify.";
  return "Moderate risk. Some phrases could be pulled out of context. Worth revising before a major press conference.";
}

// ─── QUESTION FILTERING ───────────────────────────────────────────────────────
function filterAndShuffle(sport: string, difficulty: string, mode: string, count: number): Question[] {
  let pool = [...QUESTIONS];
  if (sport !== "all") pool = pool.filter(q => q.sport === sport || q.sport === "all");
  if (mode === "trap") pool = pool.filter(q => q.type === "trap" || q.difficulty === "hard");
  else if (mode === "standard") pool = pool.filter(q => q.type !== "trap");
  if (difficulty === "easy")  pool = pool.filter(q => q.difficulty !== "hard");
  if (difficulty === "hard") {
    const hard = pool.filter(q => q.difficulty === "hard");
    if (hard.length >= 3) pool = hard;
  }
  if (pool.length < 2) pool = QUESTIONS;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length));
}

// ─── UI HELPERS ───────────────────────────────────────────────────────────────
function sc(score: number, isRisk = false) {
  if (isRisk) return score <= 3 ? "#22c55e" : score <= 6 ? "#f59e0b" : score < 10 ? "#ef4444" : "#7f1d1d";
  return score >= 7 ? "#22c55e" : score >= 5 ? "#f59e0b" : "#ef4444";
}
function sl(score: number, isRisk = false) {
  if (isRisk) {
    const m = ["","Safe","Safe","Low","Low","Moderate","Moderate","High","High","Extreme","NUCLEAR"];
    return m[score] ?? "NUCLEAR";
  }
  const m = ["","Poor","Poor","Weak","Weak","Average","Average","Strong","Strong","Elite","Elite"];
  return m[score] ?? "Elite";
}

function ScoreRow({ label, score, feedback, isRisk = false }: { label: string; score: number; feedback: string; isRisk?: boolean }) {
  const color = sc(score, isRisk);
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider" style={{ background: color + "22", color }}>{sl(score, isRisk)}</span>
          <span className="font-display text-2xl" style={{ color }}>{score}<span className="text-xs text-muted-foreground font-sans font-normal">/10</span></span>
        </div>
      </div>
      <div className="score-bar mb-2"><div className="score-bar-fill" style={{ width: `${score * 10}%`, background: color }} /></div>
      <p className="text-muted-foreground text-xs leading-relaxed">{feedback}</p>
    </div>
  );
}

function RiskFlagCard({ flag, index }: { flag: RiskFlag; index: number }) {
  const isNuclear = flag.severity === "nuclear";
  const c = isNuclear
    ? { bg: "rgba(127,29,29,0.15)", border: "rgba(239,68,68,0.5)",   label: "☢️ NUCLEAR — CAREER RISK", color: "#ef4444" }
    : flag.severity === "high"
    ? { bg: "rgba(239,68,68,0.07)", border: "rgba(239,68,68,0.25)", label: "HIGH RISK",   color: "#ef4444" }
    : flag.severity === "medium"
    ? { bg: "rgba(249,115,22,0.07)", border: "rgba(249,115,22,0.25)",label: "MEDIUM RISK", color: "#f97316" }
    : { bg: "rgba(234,179,8,0.07)",  border: "rgba(234,179,8,0.25)", label: "LOW RISK",   color: "#eab308" };
  return (
    <div className="rounded-xl p-5 space-y-4" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: c.color }}>{c.label}</span>
        {isNuclear && <span className="text-[10px] font-black text-white bg-red-700 px-2 py-0.5 rounded-full">IMMEDIATE ACTION REQUIRED</span>}
      </div>
      <div className="rounded-lg p-3.5" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">You said:</p>
        <p className="text-sm font-bold" style={{ color: c.color }}>"{flag.quote}"</p>
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Why it's risky</p>
        <p className="text-xs leading-relaxed opacity-85">{flag.why}</p>
      </div>
      <div>
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">How media will react</p>
        <p className="text-xs leading-relaxed opacity-85">{flag.mediaReaction}</p>
      </div>
      <div className="rounded-lg p-3.5" style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
        <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "#22c55e" }}>What to say instead</p>
        <p className="text-xs leading-relaxed italic">{flag.betterAlternative}</p>
      </div>
    </div>
  );
}

function TweetCard({ tweet }: { tweet: FakeTweet }) {
  return (
    <div className="card-base p-4 space-y-2">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm flex-shrink-0">{tweet.emoji}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold truncate">{tweet.name}</span>
            {tweet.verified && <span className="text-blue-400 text-xs flex-shrink-0">✓</span>}
          </div>
          <div className="text-muted-foreground text-[10px]">{tweet.handle} · {tweet.time}</div>
        </div>
      </div>
      <p className="text-xs leading-relaxed">{tweet.content}</p>
      <div className="flex gap-4 text-muted-foreground text-[10px] font-semibold">
        <span>🔁 {tweet.rts.toLocaleString()}</span>
        <span>❤️ {tweet.likes.toLocaleString()}</span>
      </div>
    </div>
  );
}

function SessionSummary({ results, qs, onHome }: { results: AnalysisResult[]; qs: Question[]; onHome: () => void }) {
  const avgConf = Math.round(results.reduce((a, r) => a + r.confidenceScore, 0) / results.length);
  const avgPro  = Math.round(results.reduce((a, r) => a + r.professionalismScore, 0) / results.length);
  const avgRisk = Math.round(results.reduce((a, r) => a + r.mediaRiskScore, 0) / results.length);
  const totalFlags = results.reduce((a, r) => a + r.riskFlags.length, 0);
  const overallScore = Math.round(((avgConf + avgPro + (10 - avgRisk)) / 30) * 100);
  const grade =
    avgRisk >= 8 ? { l: "NEEDS WORK",    c: "#ef4444", i: "🚨", d: "Your answers contain serious media risks. Keep training before facing real cameras." }
    : avgRisk >= 5 ? { l: "DEVELOPING",   c: "#f59e0b", i: "⚠️", d: "Some strong moments but too many risky phrases. You're getting closer." }
    : avgConf >= 7 ? { l: "PRESS READY",  c: "#22c55e", i: "✅", d: "Confident, professional, and media-safe. You're ready for real cameras." }
    : { l: "SOLID BASE", c: "#22c55e", i: "📈", d: "Low risk and professional. Work on projecting more confidence." };

  return (
    <div className="space-y-5 anim-scale-in">
      <div className="card-base p-8 text-center" style={{ borderColor: grade.c + "40" }}>
        <div className="text-5xl mb-3">{grade.i}</div>
        <p className="font-display text-4xl mb-1" style={{ color: grade.c }}>{grade.l}</p>
        <p className="font-display text-6xl gradient-text mb-3">{overallScore}%</p>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">{grade.d}</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Avg Confidence",   val: `${avgConf}/10`,  color: sc(avgConf) },
          { label: "Avg Professional", val: `${avgPro}/10`,   color: sc(avgPro) },
          { label: "Avg Media Risk",   val: `${avgRisk}/10`,  color: sc(avgRisk, true) },
          { label: "Total Risk Flags", val: `${totalFlags}`,  color: totalFlags === 0 ? "#22c55e" : totalFlags <= 3 ? "#f59e0b" : "#ef4444" },
        ].map(s => (
          <div key={s.label} className="card-base p-4 text-center">
            <p className="font-display text-3xl" style={{ color: s.color }}>{s.val}</p>
            <p className="text-muted-foreground text-xs mt-1 font-semibold">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="card-base p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Question Breakdown</p>
        <div className="space-y-3">
          {results.map((r, i) => (
            <div key={i} className="flex items-center gap-3 text-xs">
              <span className="text-muted-foreground w-6 flex-shrink-0">Q{i+1}</span>
              <span className="flex-1 truncate text-muted-foreground">{qs[i]?.cat}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold" style={{ color: sc(r.mediaRiskScore, true) }}>Risk {r.mediaRiskScore}/10</span>
                <span>{r.overallVerdict === "safe" ? "✅" : r.overallVerdict === "caution" ? "⚠️" : "🚨"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-3 pb-10">
        <button onClick={onHome} className="btn-primary flex-1 py-4 text-base">Try Another Session →</button>
      </div>
    </div>
  );
}

// ─── TIMER COMPONENT ──────────────────────────────────────────────────────────
function TimerRing({ seconds, total }: { seconds: number; total: number }) {
  const pct = seconds / total;
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const color = seconds <= 5 ? "#ef4444" : seconds <= 10 ? "#f59e0b" : "var(--orange)";
  return (
    <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
      <svg width="48" height="48" className="absolute" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="24" cy="24" r={r} fill="none" stroke="hsl(var(--secondary))" strokeWidth="3" />
        <circle cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s linear" }} />
      </svg>
      <span className="font-display text-lg relative z-10" style={{ color }}>{seconds}</span>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const [theme, setThemeLocal] = useState(store.theme);

  const sessionQuestions = useMemo(() =>
    filterAndShuffle(store.sport, store.difficulty, store.mode, store.count),
  []);

  const [qIndex,  setQIndex]  = useState(0);
  const [answer,  setAnswer]  = useState("");
  const [result,  setResult]  = useState<AnalysisResult | null>(null);
  const [sessRes, setSessRes] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [done,    setDone]    = useState(false);

  // Timer
  const timerTotal = store.timer === "off" ? 0 : parseInt(store.timer);
  const [timeLeft, setTimeLeft] = useState(timerTotal);
  const [timerGo,  setTimerGo] = useState(false);
  const submitted = useRef(false);

  useEffect(() => {
    if (!timerGo || timerTotal === 0) return;
    if (timeLeft <= 0) {
      if (!submitted.current) {
        submitted.current = true;
        doAnalyze(true);
      }
      return;
    }
    const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timerGo, timeLeft]);

  const startTimer = () => {
    if (timerTotal > 0 && !timerGo && !result) {
      setTimerGo(true);
    }
  };

  const question = sessionQuestions[qIndex];
  const progress = (qIndex / sessionQuestions.length) * 100;
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setThemeLocal(next);
    applyTheme(next);
  };

  function doAnalyze(timed = false) {
    setLoading(true);
    setTimerGo(false);
    setTimeout(() => {
      setResult(analyzeAnswer(question, answer, timed));
      setLoading(false);
    }, 1400);
  }

  const handleSubmit = () => {
    if ((answer.trim().length < 2 && !submitted.current) || loading) return;
    submitted.current = true;
    doAnalyze(false);
  };

  const handleNext = () => {
    if (!result) return;
    const updated = [...sessRes, result];
    setSessRes(updated);
    if (qIndex + 1 >= sessionQuestions.length) {
      setDone(true);
    } else {
      setQIndex(qIndex + 1);
      setAnswer("");
      setResult(null);
      submitted.current = false;
      setTimeLeft(timerTotal);
      setTimerGo(false);
    }
  };

  if (!question && !done) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">No questions available for this selection.</p></div>;
  }

  const vCfg = result ? {
    safe:    { l: "MEDIA SAFE",          c: "#22c55e", bg: "rgba(34,197,94,0.07)",   border: "rgba(34,197,94,0.25)",  i: "✅" },
    caution: { l: "USE WITH CAUTION",    c: "#f59e0b", bg: "rgba(245,158,11,0.07)", border: "rgba(245,158,11,0.25)", i: "⚠️" },
    danger:  { l: "DO NOT GO ON RECORD", c: "#ef4444", bg: "rgba(239,68,68,0.07)",  border: "rgba(239,68,68,0.25)",  i: "🚨" },
    nuclear: { l: "☢️ NUCLEAR — CAREER CRISIS", c: "#ef4444", bg: "rgba(127,29,29,0.2)", border: "rgba(239,68,68,0.6)", i: "☢️" },
  }[result.overallVerdict] : null;

  const pressureMsg = timerTotal > 0 && timerGo && !result
    ? timeLeft <= 5  ? "🔴 Reporters are visibly frustrated. Answer NOW."
    : timeLeft <= 10 ? "🟡 Reporters are getting impatient. Wrap up."
    : null : null;

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Nav */}
      <header className="border-b border-border/60 bg-background/85 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => setLocation("/")} className="flex items-center gap-2 group text-sm font-semibold">
            <span className="text-muted-foreground group-hover:text-foreground transition-colors">←</span>
            <span className="font-display text-xl gradient-text">PRESS</span><span className="font-display text-xl">PREP</span>
          </button>
          <div className="flex items-center gap-3">
            {!done && <span className="text-muted-foreground text-xs font-semibold hidden sm:block">{qIndex + 1} / {sessionQuestions.length}</span>}
            <button onClick={toggleTheme} className="theme-toggle"><div className="theme-toggle-knob">{theme === "dark" ? "🌙" : "☀️"}</div></button>
            <div className="flex items-center gap-2 text-[11px] font-bold px-3 py-1.5 rounded-full tracking-widest uppercase"
              style={{ background: "rgba(245,78,0,0.1)", border: "1px solid rgba(245,78,0,0.25)", color: "var(--orange)" }}>
              <span className="w-1.5 h-1.5 rounded-full live-dot" style={{ background: "var(--orange)" }} />
              Live
            </div>
          </div>
        </div>
        {!done && <div className="progress-bar rounded-none"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>}
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">
        {done ? (
          <SessionSummary results={sessRes} qs={sessionQuestions} onHome={() => setLocation("/")} />
        ) : (
          <>
            {/* Question */}
            <div className="card-base p-7 anim-fade-up">
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider" style={{ background: "var(--orange)" }}>{question.cat}</span>
                <span className="bg-secondary text-muted-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">{question.sport === "all" ? "Multi-Sport" : question.sport.toUpperCase()}</span>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider diff-${question.difficulty}`}>{question.difficulty}</span>
                {question.type === "trap" && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider text-red-400" style={{ background: "rgba(239,68,68,0.1)" }}>⚠️ Trap</span>}
              </div>
              <div className="context-card mb-5">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--orange)" }}>Scenario</p>
                <p className="text-sm leading-relaxed opacity-85">{question.context}</p>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center text-lg flex-shrink-0">🎤</div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">Reporter asks:</p>
                  <p className="text-base md:text-lg font-semibold leading-relaxed">{question.q}</p>
                </div>
              </div>
            </div>

            {/* Answer */}
            <div className="card-base p-7 anim-fade-up d1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                  style={{ background: "rgba(245,78,0,0.12)", border: "1px solid rgba(245,78,0,0.25)" }}>🏆</div>
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Your Response</p>
                  <p className="text-xs text-muted-foreground">Answer exactly as you would in a real press conference</p>
                </div>
                {timerTotal > 0 && !result && <TimerRing seconds={timeLeft} total={timerTotal} />}
              </div>

              {pressureMsg && (
                <div className="mb-3 px-4 py-2 rounded-lg text-xs font-bold animate-pulse" style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }}>
                  {pressureMsg}
                </div>
              )}

              <textarea
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                onFocus={startTimer}
                placeholder="Type your answer here... the system analyzes every word."
                className="w-full bg-background border border-border rounded-xl p-4 text-foreground placeholder:text-muted-foreground/40 resize-none focus:outline-none transition-all text-sm leading-relaxed min-h-[120px]"
                style={{ borderColor: pressureMsg ? "rgba(239,68,68,0.4)" : undefined }}
                disabled={loading || !!result}
              />

              <div className="flex items-center justify-between mt-4">
                <span className="text-muted-foreground text-xs font-medium">
                  {wordCount} words
                  {wordCount > 0 && wordCount < 10 && <span className="text-yellow-500 ml-2">— say more</span>}
                </span>
                {!result && (
                  <button onClick={handleSubmit} disabled={answer.trim().length < 2 || loading}
                    className="btn-primary text-sm px-8 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
                    {loading ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing...</span> : "Analyze Response →"}
                  </button>
                )}
              </div>
            </div>

            {/* Results */}
            {result && vCfg && (
              <div className="space-y-5 anim-fade-up">

                {/* Verdict */}
                <div className="rounded-xl px-6 py-5 flex items-center gap-4" style={{ background: vCfg.bg, border: `1px solid ${vCfg.border}` }}>
                  <span className="text-3xl">{vCfg.i}</span>
                  <div className="flex-1">
                    <p className="font-black text-sm tracking-widest uppercase" style={{ color: vCfg.c }}>{vCfg.l}</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {result.overallVerdict === "safe" && "This answer can go on record. Clean and professional."}
                      {result.overallVerdict === "caution" && "Revise before a major press conference. Moderate risk detected."}
                      {result.overallVerdict === "danger" && "Do not say this publicly. This will become the lead story."}
                      {result.overallVerdict === "nuclear" && "This answer will end careers. Sponsors, leagues, and clubs will all react."}
                    </p>
                    {result.timedOut && <p className="text-red-400 text-xs mt-1 font-bold">⏱ Time expired — submitted automatically</p>}
                  </div>
                  {result.riskFlags.length > 0 && (
                    <div className="text-right">
                      <p className="font-black text-2xl" style={{ color: vCfg.c }}>{result.riskFlags.length}</p>
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Risk Flag{result.riskFlags.length > 1 ? "s" : ""}</p>
                    </div>
                  )}
                </div>

                {/* Consequences */}
                {result.consequences.length > 0 && (
                  <div className="rounded-xl p-5 space-y-2" style={{ background: "rgba(127,29,29,0.12)", border: "1px solid rgba(239,68,68,0.35)" }}>
                    <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mb-3">Potential Consequences</p>
                    {result.consequences.map((c, i) => (
                      <p key={i} className="text-xs leading-relaxed">{c}</p>
                    ))}
                  </div>
                )}

                {/* Scores */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-7">
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">📊</div>
                    <div><h2 className="font-display text-xl">Media Analysis</h2><p className="text-muted-foreground text-xs">Scored 1–10</p></div>
                  </div>
                  <div className="space-y-7">
                    <ScoreRow label="Confidence"      score={result.confidenceScore}      feedback={result.confidenceFeedback} />
                    <ScoreRow label="Professionalism" score={result.professionalismScore} feedback={result.professionalismFeedback} />
                    <ScoreRow label="Media Risk"      score={result.mediaRiskScore}       feedback={result.mediaRiskFeedback} isRisk />
                  </div>
                </div>

                {/* Risk Flags */}
                {result.riskFlags.length > 0 && (
                  <div className="card-base p-7">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center">🚩</div>
                      <div><h2 className="font-display text-xl">Risk Flags</h2><p className="text-muted-foreground text-xs">{result.riskFlags.length} issue{result.riskFlags.length > 1 ? "s" : ""} requiring immediate attention</p></div>
                    </div>
                    <div className="space-y-4">{result.riskFlags.map((f, i) => <RiskFlagCard key={i} flag={f} index={i} />)}</div>
                  </div>
                )}

                {/* Reporter Reaction */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">🎙</div>
                    <div><h2 className="font-display text-xl">Reporter Reaction</h2><p className="text-muted-foreground text-xs">How the press room responded</p></div>
                  </div>
                  <div className="bg-background border border-border/60 rounded-xl p-4">
                    <p className="text-sm leading-relaxed opacity-85">{result.reporterReaction}</p>
                  </div>
                </div>

                {/* Fan Reaction */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">👥</div>
                    <div><h2 className="font-display text-xl">Fan Reaction</h2><p className="text-muted-foreground text-xs">Social media response to your answer</p></div>
                  </div>
                  <div className="bg-background border border-border/60 rounded-xl p-4">
                    <p className="text-sm leading-relaxed opacity-85">{result.fanReaction}</p>
                  </div>
                </div>

                {/* Tweets */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">🐦</div>
                    <div><h2 className="font-display text-xl">Social Media Storm</h2><p className="text-muted-foreground text-xs">How social media is reacting right now</p></div>
                  </div>
                  <div className="space-y-3">{result.tweets.map((t, i) => <TweetCard key={i} tweet={t} />)}</div>
                </div>

                {/* Headlines */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center">📰</div>
                    <div><h2 className="font-display text-xl">Media Headlines</h2><p className="text-muted-foreground text-xs">How three outlets would run this story</p></div>
                  </div>
                  <div className="space-y-3">
                    {result.fakeHeadlines.map((h, i) => (
                      <div key={i} className="bg-background border border-border/60 rounded-xl p-4">
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">
                          {["SPORTS INSIDER — BREAKING", "THE DAILY SPORTS REPORT", "TRANSFER & DRAMA DESK"][i]}
                        </p>
                        <p className="font-black text-sm md:text-base leading-snug">{h}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pro Response */}
                <div className="card-base p-7" style={{ borderColor: "rgba(245,78,0,0.25)" }}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(245,78,0,0.12)", border: "1px solid rgba(245,78,0,0.25)" }}>✨</div>
                    <div><h2 className="font-display text-xl">Pro-Level Response</h2><p className="text-muted-foreground text-xs">How a media-trained athlete answers this exact question</p></div>
                  </div>
                  <div className="bg-background border border-border/60 rounded-xl p-5">
                    <p className="text-sm leading-relaxed italic opacity-90">"{result.improvedResponse}"</p>
                  </div>
                </div>

                {/* Next */}
                <div className="flex gap-3 pt-1 pb-10">
                  <button onClick={handleNext} className="btn-primary flex-1 py-4 text-base">
                    {qIndex + 1 >= sessionQuestions.length ? "View Session Summary →" : `Next (${qIndex + 2}/${sessionQuestions.length}) →`}
                  </button>
                  <button onClick={() => setLocation("/")} className="btn-outline py-4 px-8 text-sm">Home</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
