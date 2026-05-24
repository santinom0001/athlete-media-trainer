import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { store, applyTheme, type Sport } from "../store";

// ─── TYPES ───────────────────────────────────────────────────────────────────

type Difficulty = "easy" | "medium" | "hard";
type QuestionType = "soft" | "standard" | "trap";

interface Question {
  q: string;
  context: string;
  cat: string;
  sport: Sport | "all";
  difficulty: Difficulty;
  type: QuestionType;
  proRewrite: string;
  lowRiskHeadline: string;
  highRiskHeadline: string;
}

// ─── QUESTION BANK ───────────────────────────────────────────────────────────

const QUESTIONS: Question[] = [
  // ── ALL SPORTS / GENERAL ──
  {
    q: "How do you respond to critics who say you're not performing at the level expected of you this season?",
    context: "You've had three consecutive below-average performances and sports analysts have been openly questioning your form on national TV.",
    cat: "Poor Form", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "I appreciate the question and I take that criticism seriously. I hold myself to a very high standard and right now I'm not meeting it. I'm working harder than ever with my coaches to fix what needs fixing, and I'll let my performances do the responding.",
    lowRiskHeadline: "Athlete handles form slump with class: 'Working harder than ever to fix it'",
    highRiskHeadline: "MELTDOWN: Struggling star snaps at critics in disastrous press conference",
  },
  {
    q: "You had a public falling-out with your agent this week. Does it affect your focus?",
    context: "Screenshots of a heated text exchange between you and your agent leaked to the media this morning.",
    cat: "Off-Field Drama", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "My professional relationships are private and I'll keep them that way. I'm a professional and whatever is happening off the pitch stays off the pitch. My focus when I walk through those doors is 100% on competing.",
    lowRiskHeadline: "Star keeps cool on agent row: 'Whatever's off the pitch stays off the pitch'",
    highRiskHeadline: "AGENT WAR CONFIRMED: Star's revealing comments expose full extent of bitter split",
  },
  {
    q: "The officiating crew tonight made several calls that went against your team. What's your reaction?",
    context: "Your team lost by two points. Three calls in the final four minutes were overturned on review but the damage was already done.",
    cat: "Officiating", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "Both teams play under the same rules and the same officials. I'm not going to sit here and blame the result on calls — we had every opportunity to win this game regardless. We'll focus on what's in our control.",
    lowRiskHeadline: "Composed athlete deflects officiating question: 'Every opportunity to win regardless'",
    highRiskHeadline: "OFFICIAL BLAST: Star erupts at referees in post-game rant — league to review",
  },
  {
    q: "You've been benched for the last three games. Can you accept the coach's decision?",
    context: "You were the team's starting player for two straight seasons. This is the first time you've been dropped and the decision came without warning.",
    cat: "Benching", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "My job is to be ready every single day — whether that's starting or coming off the bench. The coach makes the calls and I'll always support whatever decision gives this team the best chance to win. I trust that process completely.",
    lowRiskHeadline: "Dropped star handles benching with professionalism: 'I'll be ready whenever called'",
    highRiskHeadline: "PLAYER REVOLT: Benched superstar's barely-controlled rage threatens team's season",
  },
  {
    q: "There are reports your contract demands are so high the team can't afford you. Is money more important than winning?",
    context: "Contract talks have been ongoing for seven months and no deal is close. Multiple reports say you're asking for a record-breaking salary.",
    cat: "Contract", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I'll leave the specifics of negotiations to my representatives and the front office. What I can tell you is that winning is the only reason I show up every day. When the time is right, we'll get something done. I have faith in that.",
    lowRiskHeadline: "Player shuts down contract questions professionally: 'Winning is why I show up'",
    highRiskHeadline: "GREED EXPOSED: Star's contract answer confirms money is the only thing that matters",
  },
  {
    q: "You just won the championship. What do you want to say to everyone who doubted you?",
    context: "You were written off completely two years ago. Critics said your best years were behind you. Tonight you delivered the winning performance.",
    cat: "Championship Win", sport: "all", difficulty: "easy", type: "soft",
    proRewrite: "Honestly, I'm just grateful. Grateful for my teammates, my coaches, my family — the people who believed in me when it was hard to. I don't have anything to say to doubters. All my energy goes to the people who stood with me.",
    lowRiskHeadline: "Champion responds to doubters with grace: 'All my energy goes to who stood with me'",
    highRiskHeadline: "ARROGANT CHAMPION: Rubbing it in — star's gloating victory speech triggers massive backlash",
  },
  {
    q: "Reports say you've been requesting a trade. Is that true?",
    context: "The trade deadline is 48 hours away. Two rival clubs have already made calls to your front office according to multiple sources.",
    cat: "Trade Rumors", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I'm not going to get into speculation. My focus is on giving everything I have to this team today and every day. Contract and transfer conversations happen through the right channels and I'll leave it there.",
    lowRiskHeadline: "Star dismisses trade rumors: 'Focus is on giving everything to this team'",
    highRiskHeadline: "TRADE BOMBSHELL: Player's press conference answer makes exit look inevitable",
  },
  {
    q: "There are locker room reports of tension between you and a key teammate. Care to address that?",
    context: "A video circulated on social media that appears to show you and your teammate arguing in the tunnel after last week's loss.",
    cat: "Team Chemistry", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "Competitive people are emotional. Any conversations that happen between teammates stay in-house — that's how winning environments work. I'd go to battle with every single person in that locker room. Our focus is winning together.",
    lowRiskHeadline: "Player downplays teammate tension: 'I'd go to battle with every person in that room'",
    highRiskHeadline: "CIVIL WAR: Star's response confirms deep fractures in already fragile locker room",
  },
  {
    q: "You just returned from a league suspension. What's your message?",
    context: "You served a five-game ban for conduct unbecoming. This is your first interview since the suspension ended.",
    cat: "Suspension Return", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "I made a mistake, I accepted the consequences, and I've used that time to reflect seriously. My focus now is entirely on earning back the trust of my teammates, my coaches, and the fans — through my actions every single day.",
    lowRiskHeadline: "Player returns from ban with genuine humility: 'Earning trust back through actions'",
    highRiskHeadline: "UNREPENTANT: Returning player's defiant response to suspension raises fresh concerns",
  },
  {
    q: "A veteran on your team publicly questioned your work ethic. How do you respond?",
    context: "In an interview yesterday, a respected locker-room leader suggested that some younger players — clearly referring to you — are not putting in the extra work required at this level.",
    cat: "Team Conflict", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I have enormous respect for that player and I'll take that as motivation, not an attack. Veterans hold you to a standard. I'll respond on the training ground — that's the only place it matters.",
    lowRiskHeadline: "Young star responds to work ethic dig maturely: 'I'll respond on the training ground'",
    highRiskHeadline: "LOCKER ROOM EXPLOSION: Star fires back at veteran in stunning public confrontation",
  },

  // ── SOCCER ──
  {
    q: "You scored the own goal that eliminated your country from the World Cup. Can you speak about that?",
    context: "86th minute, 1-1 score, knockout round. Your miscommunication with the keeper put the ball in your own net. The whole country watched.",
    cat: "Own Goal", sport: "soccer", difficulty: "medium", type: "standard",
    proRewrite: "It's the hardest thing I've ever experienced in football. I take full responsibility — there's no other way to see it. I'll carry this, I'll process it, and I'll work every single day to come back and give this shirt the moment it deserves.",
    lowRiskHeadline: "Own goal hero shows remarkable dignity: 'I'll carry this and come back stronger'",
    highRiskHeadline: "BLAME GAME: World Cup villain refuses accountability in tone-deaf post-match interview",
  },
  {
    q: "The referee gave you a controversial red card in the dying minutes. Was it fair?",
    context: "You were sent off in the 88th minute for a challenge that replays show was clean. Your team held on for a draw but you'll miss the next three matches.",
    cat: "Red Card", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "Emotions are high in the moment and I accept the decision was made. My job now is to support my teammates from the stands and make sure I'm ready to contribute the moment I'm eligible again. I won't let this distract anyone.",
    lowRiskHeadline: "Red-carded star accepts punishment: 'Support the team, be ready when eligible'",
    highRiskHeadline: "RED MIST CONTINUES: Sent-off star's ref attack sparks emergency league disciplinary review",
  },
  {
    q: "Supporters have been chanting for your manager to be sacked. Do you share that frustration?",
    context: "The club has lost seven of the last ten matches. Fan protests have started outside the stadium. Multiple players have been linked with transfers.",
    cat: "Manager Under Pressure", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "The gaffer has my full support and the full support of the dressing room. Results haven't been what we want but our belief in the process hasn't wavered. We're focused on turning this around on the pitch — that's all we can do.",
    lowRiskHeadline: "Star backs under-fire manager: 'Full support of the dressing room'",
    highRiskHeadline: "PLAYER CONFIRMS MANAGER'S FATE: Telling response all but seals coach's exit",
  },
  {
    q: "Multiple top clubs are reportedly bidding for you this January. Is your head here or elsewhere?",
    context: "Three major European clubs have all submitted formal bids in the last 48 hours. Your club has rejected all of them publicly.",
    cat: "Transfer Window", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "My head is completely here — in this dressing room, with these teammates, fighting for this club. My agent handles those conversations and I trust the club to manage whatever comes from that. I'm a professional and my focus doesn't waver.",
    lowRiskHeadline: "Transfer-linked star stays focused: 'Head completely here — full trust in the club'",
    highRiskHeadline: "EXIT CERTAIN: Player's carefully worded response all but confirms he's already gone",
  },
  {
    q: "You missed a penalty in the shootout that ended your team's Champions League dream. What happened?",
    context: "After 120 minutes tied at 1-1, the shootout went to sudden death. You were the fifth taker. The keeper guessed right and saved it clean.",
    cat: "Penalty Miss", sport: "soccer", difficulty: "medium", type: "standard",
    proRewrite: "I stepped up because I wanted the responsibility and I'll always do that. Today it didn't go in and that's entirely on me. The courage of every one of my teammates who stepped up before me — I owe it to them to come back stronger.",
    lowRiskHeadline: "Penalty miss hero shows courage: 'Always step up — owe my teammates to come back'",
    highRiskHeadline: "EXCUSES ALREADY: Penalty villain points finger in first interview after shootout horror",
  },
  {
    q: "Your goal celebration where you pointed to your badge — was that a message to the fans who booed you last week?",
    context: "Last week you were booed by your own fans after a poor performance. This week you scored the winner and pointed to the club badge emphatically.",
    cat: "Celebration Drama", sport: "soccer", difficulty: "medium", type: "trap",
    proRewrite: "I love this club, I love this badge, and every time I score I want to show that. Whatever happened last week is done. The fans' passion drives me — when they're behind us, this place is unstoppable. I hope today showed that.",
    lowRiskHeadline: "Star badge-kisser quiets critics: 'Love this club — fans' passion drives me'",
    highRiskHeadline: "PROVOCATEUR: Star's pointed celebration inflames tensions with already restless supporters",
  },
  {
    q: "You refused to shake the opposing manager's hand after the match. What was that about?",
    context: "The opposing manager had made comments in pre-match suggesting you were 'past your best.' Cameras caught you walking straight past his outstretched hand.",
    cat: "Sportsmanship", sport: "soccer", difficulty: "hard", type: "trap",
    proRewrite: "Post-match, emotions are raw and I regret that. The handshake is a tradition of this sport and I should have honoured it regardless of what was said in the build-up. I'll make a point to address that.",
    lowRiskHeadline: "Player shows remorse over handshake incident: 'Should have honoured the tradition'",
    highRiskHeadline: "DISGRACE: Star's refusal to shake hands triggers furious response from football authorities",
  },
  {
    q: "Your former club just won the league — the club that sold you. Any message for them?",
    context: "The club that transferred you three years ago — saying you weren't good enough — just won the championship without you.",
    cat: "Former Club", sport: "soccer", difficulty: "medium", type: "trap",
    proRewrite: "Congratulations to them — genuinely. Football is a small world and I have nothing but good memories of my time there. If anything, watching them lift that trophy makes me more determined to get there with this club. We're working for that.",
    lowRiskHeadline: "Sold star congratulates former club: 'Makes me more determined here'",
    highRiskHeadline: "BITTER EX: Player's thinly veiled response to former club exposes long-running grudge",
  },

  // ── BASKETBALL ──
  {
    q: "You shot 3-for-19 from the field in an elimination game. How do you explain that?",
    context: "Your team's season ended tonight. You finished with 9 points on 3-of-19 shooting, 4 turnovers, and a minus-22 in the fourth quarter.",
    cat: "Elimination Game", sport: "basketball", difficulty: "medium", type: "standard",
    proRewrite: "I let my team down tonight and I'm not going to sugarcoat it. When your team needs you most and you shoot like that — that's on me. I'll think about this all summer and come back a different player. That's my promise.",
    lowRiskHeadline: "Star takes ownership of playoff disaster: 'I let my team down — back a different player'",
    highRiskHeadline: "POINTING FINGERS: Playoff failure star's excuse-filled interview sparks outrage",
  },
  {
    q: "After that performance, do you still think you deserve a maximum contract extension?",
    context: "You're a free agent at the end of the season and contract talks are stalled. Tonight's 9-point outing in an elimination game wasn't what anyone expected.",
    cat: "Contract", sport: "basketball", difficulty: "hard", type: "trap",
    proRewrite: "My agent and the front office handle those conversations and I trust that process completely. Tonight I didn't perform the way I know I can and that stings. Right now my only focus is processing this and coming back ready to prove what I'm capable of.",
    lowRiskHeadline: "Playoff flop stays professional on contract talk: 'Those conversations aren't mine to have'",
    highRiskHeadline: "PAY ME ANYWAY: Star's contract response after horror playoff game is jaw-dropping",
  },
  {
    q: "Your teammate publicly said you should have taken less shots in the fourth quarter. Thoughts?",
    context: "In a post-game interview, your All-Star teammate was asked about the final possession strategy. He suggested the ball should not have come to you.",
    cat: "Teammate Conflict", sport: "basketball", difficulty: "hard", type: "trap",
    proRewrite: "Every competitor has their view on game situations and that's healthy. Any real conversation we need to have about strategy will happen between us, in-house. Our relationship is strong and winning is what we both want. Everything else is noise.",
    lowRiskHeadline: "Player handles teammate dig maturely: 'Conversation happens in-house — focus on winning'",
    highRiskHeadline: "ALL-OUT WAR: Star's simmering response to teammate confirms locker room is imploding",
  },
  {
    q: "You were caught on a hot mic saying you want to be traded before the deadline. Can you clarify that?",
    context: "A video from the bench area clearly picked up audio of you saying 'I need out of here' to an assistant coach during the third quarter.",
    cat: "Trade Demand", sport: "basketball", difficulty: "hard", type: "trap",
    proRewrite: "In the heat of competition, you say things in frustration that don't represent how you truly feel. I love competing for this franchise and I'm committed here. If there was anything caught on a mic, please take it for what it was — an emotional moment.",
    lowRiskHeadline: "Hot-mic star explains himself: 'Emotional moment — committed to this franchise'",
    highRiskHeadline: "TRADE CONFIRMED? Star doubles down on hot-mic comments — front office reportedly furious",
  },
  {
    q: "Multiple analysts say your role should be reduced. Do you agree with that assessment?",
    context: "Three respected basketball analysts — all former players — appeared on national TV yesterday saying your usage rate should be dropped significantly.",
    cat: "Role Reduction", sport: "basketball", difficulty: "medium", type: "standard",
    proRewrite: "Analysts are paid to analyse and I respect that. My job is to compete as hard as I can within whatever role the coach decides is best for this team. I've never put individual usage above winning and I never will.",
    lowRiskHeadline: "Star responds to role reduction talk with maturity: 'Winning is all that matters'",
    highRiskHeadline: "FURY: Analyst-blasting star's ego-driven response backfires spectacularly",
  },
  {
    q: "You scored 40 points tonight. Some say you should have been looking for your teammates more. What do you say?",
    context: "You dropped 40 in a win but your teammates combined for 35. The offense ran entirely through you and some are questioning the team's balance.",
    cat: "Ball Hog Accusations", sport: "basketball", difficulty: "medium", type: "trap",
    proRewrite: "I'm never thinking about my number — I'm thinking about making the right play. Tonight the defense was giving me looks and my teammates were finding me in the right spots. If I'm hurting our team by being too aggressive with the ball, my coaches will tell me and I'll adjust.",
    lowRiskHeadline: "40-point scorer deflects ball hog talk: 'Making the right play — coaches will tell me if off'",
    highRiskHeadline: "BALL HOG CONFIRMED: Star's own words make the case against himself",
  },
  {
    q: "You publicly posted on social media criticizing the coach's play-calling. Do you regret that?",
    context: "Last night you posted a reaction emoji to a tweet criticizing the final play call. You deleted it 20 minutes later but screenshots spread everywhere.",
    cat: "Social Media", sport: "basketball", difficulty: "hard", type: "trap",
    proRewrite: "That was a mistake and I own it. Social media and heat-of-the-moment don't mix and I should know better. Any issue I have with how we play will always be handled in-house, directly. I have full respect for this coaching staff.",
    lowRiskHeadline: "Player takes full accountability for social media slip: 'Should know better — in-house from here'",
    highRiskHeadline: "TOTAL MELTDOWN: Player doubles down on coach criticism — emergency team meeting called",
  },
  {
    q: "You were fined for showing up late to practice three times this month. What's going on?",
    context: "The team confirmed the fine today. It's the third time this month and the second season in a row you've faced disciplinary action for punctuality.",
    cat: "Discipline", sport: "basketball", difficulty: "medium", type: "standard",
    proRewrite: "I take full responsibility. There are no acceptable excuses for that and I'd never try to offer one. I've spoken to the coaching staff, I've accepted the consequences, and I'll make sure my actions going forward are the only statement needed.",
    lowRiskHeadline: "Star addresses lateness with full accountability: 'No excuses — actions going forward'",
    highRiskHeadline: "TOXIC PLAYER: Late star's non-apology reveals troubling attitude problem — trade talks begin",
  },

  // ── FOOTBALL (NFL) ──
  {
    q: "You fumbled twice in the red zone. How do you process a game like that?",
    context: "Both fumbles led to touchdowns for the opposition. Your team lost by seven. Both turnovers happened inside the five-yard line with the game in the balance.",
    cat: "Turnover", sport: "football", difficulty: "medium", type: "standard",
    proRewrite: "Those are game-changing mistakes and I know it. You don't have to remind me — I'll be watching those plays on repeat until I fix them. Protecting the football is a fundamental and I didn't do my job. My teammates deserved better.",
    lowRiskHeadline: "Running back takes ownership after crucial fumbles: 'Teammates deserved better'",
    highRiskHeadline: "EXCUSES SPILL OUT: Fumbling star's bizarre press conference raises more questions than answers",
  },
  {
    q: "You're coming back from a torn ACL. Are you really 100% and is this the right time?",
    context: "You were cleared to play ten days ago after seven months of rehab. Questions about your readiness have dominated the week. Medical staff reportedly had concerns.",
    cat: "Injury Return", sport: "football", difficulty: "medium", type: "trap",
    proRewrite: "I've worked harder in these seven months than I've ever worked in my life. My medical team cleared me, my coaching staff cleared me — and I feel ready. I'll never do anything that puts this team's success at risk and that's a promise.",
    lowRiskHeadline: "Returning star confident after ACL comeback: 'Seven months of hardest work — feel ready'",
    highRiskHeadline: "BOMBSHELL: Returning player hints medical staff forced him back before he was ready",
  },
  {
    q: "Your quarterback threw for 400 yards but you dropped three passes. Who's responsible for this loss?",
    context: "Your QB stats were outstanding. However your two drops — including a potential touchdown — directly cost the team the game on the scoreboard.",
    cat: "Drops", sport: "football", difficulty: "hard", type: "trap",
    proRewrite: "We lose as a unit and we win as a unit. I missed some balls that I should have caught — that's on me and I own that completely. The QB played outstanding football. Our preparation this week will be about me doing my job when it counts.",
    lowRiskHeadline: "Wide receiver takes ownership of drops: 'That's on me — QB played outstanding'",
    highRiskHeadline: "FINGER POINTING: WR's subtle blame-shifting confirms team chemistry crisis",
  },
  {
    q: "Your head coach said your off-field behavior has been a distraction. How do you respond?",
    context: "Your coach addressed the media this morning making the first-ever public comment about your private life and its impact on your focus.",
    cat: "Coach Criticism", sport: "football", difficulty: "hard", type: "trap",
    proRewrite: "If my head coach is addressing something publicly it means it needed to be addressed. I respect that. I'll have a direct conversation with him, which is where that conversation should've started. My commitment to this team doesn't waver.",
    lowRiskHeadline: "Player accepts coach's public call-out: 'Direct conversation is where it should be'",
    highRiskHeadline: "OPEN REBELLION: Star's dismissive response to coach confirms relationship is completely broken",
  },
  {
    q: "You held out from training camp over your contract. Did you let your teammates down?",
    context: "You missed the first three weeks of training camp. Your team started 0-2 in the preseason and teammates were visibly frustrated in post-practice interviews.",
    cat: "Holdout", sport: "football", difficulty: "hard", type: "trap",
    proRewrite: "That was an incredibly difficult decision and I won't pretend otherwise. I understand my teammates' frustration and I'm going to earn their trust back every single day. I'm fully committed now and I'm ready to work.",
    lowRiskHeadline: "Returning holdout shows accountability: 'Earn trust back every day — fully committed'",
    highRiskHeadline: "NO REMORSE: Holdout star's self-righteous response confirms teammates' worst fears",
  },
  {
    q: "Three different coaches have described you as 'difficult to work with.' Is there a pattern here?",
    context: "A new book profiling the league features quotes from three unnamed coaches — all of whom coached you — describing you as uncoachable and selfish.",
    cat: "Reputation", sport: "football", difficulty: "hard", type: "trap",
    proRewrite: "I have huge respect for every coach I've worked with. People have different working styles and not every relationship clicks perfectly — that's true in any profession. What I know is that I give everything I have in every room I walk into.",
    lowRiskHeadline: "Player addresses 'difficult' reputation calmly: 'Give everything in every room I walk into'",
    highRiskHeadline: "THREE COACHES CAN'T BE WRONG: Star's defensive response confirms the pattern is very real",
  },

  // ── BASEBALL ──
  {
    q: "You went 0-for-5 with three strikeouts in Game 7 of the World Series. How are you processing this?",
    context: "Your team lost the World Series by one run. You had the two highest-leverage at-bats of the game and struck out both times. The series is over.",
    cat: "World Series", sport: "baseball", difficulty: "medium", type: "standard",
    proRewrite: "Tonight is about as hard as it gets in this game. I had my chances and I didn't deliver. I'll own that completely. What I won't do is let it define this team — because the men in that clubhouse gave everything. That part I'm proud of.",
    lowRiskHeadline: "World Series goat shows genuine dignity: 'Own it completely — won't let it define the team'",
    highRiskHeadline: "BLAME SHIFTING: World Series flop refuses to face accountability in uncomfortable interview",
  },
  {
    q: "The manager called you 'unclutch' in a recent interview. Is that fair?",
    context: "In a radio interview that was not supposed to be public, your manager was caught on a hot mic referring to you as 'unclutch when it matters.' The audio is now everywhere.",
    cat: "Manager Conflict", sport: "baseball", difficulty: "hard", type: "trap",
    proRewrite: "Whatever was said is between me and the manager and we'll handle it directly like professionals. My job is to prepare every day, compete as hard as I can, and let the results speak. That's what I'm focused on.",
    lowRiskHeadline: "Slighted player keeps composure: 'We'll handle it directly like professionals'",
    highRiskHeadline: "CLUBHOUSE INFERNO: Player's manager response fans flames of already toxic relationship",
  },
  {
    q: "You've struck out 200+ times this season. At what point does that become unacceptable?",
    context: "Your strikeout total is on pace to break the all-time record. You're also batting .235 — well below what your contract demands.",
    cat: "Performance", sport: "baseball", difficulty: "medium", type: "standard",
    proRewrite: "That number is hard to hear and I won't pretend otherwise. Strikeouts are part of the modern game but when it gets to that level it's a problem I take seriously. I'm working with my hitting coach every morning and I'm committed to finding the answer.",
    lowRiskHeadline: "Strikeout king faces the music honestly: 'A problem I take seriously — working every morning'",
    highRiskHeadline: "EXCUSES FROM A STRIKEOUT MACHINE: Star's weak response infuriates already furious fanbase",
  },
  {
    q: "You were photographed partying two nights before a playoff game. What's your response?",
    context: "Photos circulated online showing you at a nightclub until 2am, 48 hours before Game 3 of the ALCS.",
    cat: "Off-Field Behavior", sport: "baseball", difficulty: "hard", type: "trap",
    proRewrite: "My preparation is taken very seriously and my performance will show that. I'll keep the details of my personal time private but I want to be clear: every time I step between those lines I am fully committed. That has never changed.",
    lowRiskHeadline: "Player addresses party photo calmly: 'Performance will show my commitment'",
    highRiskHeadline: "PARTY BOY EXPOSED: Playoff star's admission about night out sends team into emergency crisis mode",
  },
  {
    q: "Your ERA this season is 6.42. Should you be in the starting rotation?",
    context: "You're a three-time All-Star pitcher being paid $24 million per year. This is the worst ERA of your career, and calls for you to be demoted to the bullpen are growing.",
    cat: "Performance", sport: "baseball", difficulty: "hard", type: "trap",
    proRewrite: "The numbers don't lie and I'm not going to pretend they're acceptable — they're not. That's on me. Pitching decisions belong to the manager and I'll support whatever he decides is best for this team. My job is to earn my spot back.",
    lowRiskHeadline: "Struggling pitcher stays professional: 'Decisions belong to the manager — earn my spot back'",
    highRiskHeadline: "CRISIS PITCHER MELTS DOWN AT PODIUM: $24M man's response confirms rotation fears",
  },
  {
    q: "Your teammate just broke a franchise record you held for ten years. How does that feel?",
    context: "Tonight your franchise's all-time home run record was broken by the youngest player in your team's history. He's 23. You held the record for a decade.",
    cat: "Personal Record", sport: "baseball", difficulty: "easy", type: "soft",
    proRewrite: "I'm proud of that record and I'm just as proud watching someone in this uniform break it. Records are meant to be broken by the next great one. I'm rooting for him — watching him grow has been one of the highlights of these last few seasons.",
    lowRiskHeadline: "Veteran shows class as record falls: 'Rooting for him — that's what this game is about'",
    highRiskHeadline: "JEALOUSY CONFIRMED: Veteran's barely-concealed bitterness as record falls is cringeworthy",
  },

  // ── UFC / MMA ──
  {
    q: "You tapped out in the first round to an unranked opponent. What happened inside the octagon?",
    context: "You were a -350 favourite going in. The fight ended at 2:47 of round one via rear naked choke — your first submission loss in seven years.",
    cat: "Upset Loss", sport: "ufc", difficulty: "medium", type: "standard",
    proRewrite: "He was better than me tonight. I got caught, I made mistakes, and I'll own all of it. You don't tap in a fight without knowing you're in trouble. He deserves full credit and I respect the result. I'll go back, work on my weaknesses, and earn another shot.",
    lowRiskHeadline: "Submitted star shows class: 'He was better — I'll go back and earn another shot'",
    highRiskHeadline: "EXCUSES FLOW: Submitted favourite points finger in embarrassing post-fight interview",
  },
  {
    q: "Your pre-fight trash talk was extremely personal about his family. Do you regret any of it?",
    context: "In the lead-up to tonight's fight you made several comments about your opponent's personal life and family that crossed many lines. He beat you convincingly.",
    cat: "Trash Talk", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "The fight game is about promotion and build-up, but looking back, some of what I said crossed lines it shouldn't have. When it gets personal and away from the sport, that's not where I want my character to be. I'll think hard about that.",
    lowRiskHeadline: "Fighter reflects on trash talk after defeat: 'Crossed lines I shouldn't have'",
    highRiskHeadline: "DOUBLES DOWN: Beaten fighter refuses to apologize for family comments — promotion furious",
  },
  {
    q: "The judges scored the fight for your opponent but everyone ringside thought you won. Are you robbed?",
    context: "You controlled three of the five rounds by most scorecards. The official decision was a split — two judges gave it to your opponent. You're visibly furious.",
    cat: "Judging Controversy", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "I believed I did enough to win. But judges have the hardest job in combat sports and I've seen it go both ways. I'm going to request the fight be reviewed through the proper channels and let that process play out. I respect the sport.",
    lowRiskHeadline: "Fighter handles controversial decision professionally: 'Proper channels — I respect the sport'",
    highRiskHeadline: "ROBBERY MELTDOWN: Fighter's explosive judging attack goes viral — rematch in doubt",
  },
  {
    q: "You missed weight by four pounds. Is that a lack of discipline or a sign of bigger problems?",
    context: "The weigh-in this morning was a disaster — you missed by the biggest margin of any main event fighter this year. Your opponent accepted the fight at a financial penalty to you.",
    cat: "Weight Miss", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "Missing weight is completely unacceptable and there's no way to dress that up. I let my opponent down, I let the promotion down, and I let the fans down. I've accepted the financial consequences. My preparation going forward will reflect the seriousness of this.",
    lowRiskHeadline: "Fighter takes full responsibility for weight miss: 'Let everyone down — preparation will change'",
    highRiskHeadline: "WEIGHT MISS DISASTER: Fighter's shocking response reveals complete lack of professionalism",
  },
  {
    q: "You called out the champion after your win but you're ranked eighth. Don't you have to earn that fight?",
    context: "You just picked up your second consecutive first-round finish. You immediately grabbed the mic and called out the champion by name before the crowd settled.",
    cat: "Title Call-Out", sport: "ufc", difficulty: "medium", type: "standard",
    proRewrite: "I understand the rankings and I know I have work to do. But I believe in myself completely and sometimes you have to announce what you're after. I'll keep competing, keep winning, and let the promotion make the right call when the time comes.",
    lowRiskHeadline: "Ambitious fighter states his case respectfully: 'Keep winning and let the promotion decide'",
    highRiskHeadline: "ENTITLEMENT: Fighter's brash title demand triggers furious response from ranked rivals",
  },
  {
    q: "Your last fight was three years ago. Critics say you're fighting for the paycheque, not the belt. Respond.",
    context: "You've had an incredible career but inactivity has defined your last three years. Tonight's fight is your return after the longest layoff of your career.",
    cat: "Comeback", sport: "ufc", difficulty: "medium", type: "trap",
    proRewrite: "Three years is a long time and the sport doesn't owe you anything for what you've done before. I'm not here for a paycheque — I'm here because the fire is still there. Tonight is about showing that. I'll let the performance respond to any critics.",
    lowRiskHeadline: "Comeback fighter dismisses paycheque accusations: 'Fire is still there — performance will respond'",
    highRiskHeadline: "MONEY GRAB CONFIRMED: Returning star's telling comments about motivation says everything",
  },
  {
    q: "You've made inflammatory statements about your opponent's religion and ethnicity. Will you apologize?",
    context: "In a promotional video released yesterday, several of your comments about your opponent were widely condemned as discriminatory. Sponsors are already reacting.",
    cat: "Controversy", sport: "ufc", difficulty: "hard", type: "trap",
    proRewrite: "I crossed a line that should never have been crossed and I apologize — fully and without condition. There is no room in this sport or anywhere else for those kinds of comments. I've reached out privately and I'll do whatever is needed to make this right.",
    lowRiskHeadline: "Fighter issues genuine apology: 'Crossed a line — apologize fully without condition'",
    highRiskHeadline: "NON-APOLOGY DISASTER: Fighter's carefully worded response makes sponsorship crisis dramatically worse",
  },

  // ── MORE ALL-SPORTS ──
  {
    q: "You've won three consecutive MVP awards. Has the success changed who you are?",
    context: "At your post-season awards ceremony, a reporter from a major outlet asked you this after watching your increasingly flashy celebration routine on the field.",
    cat: "Legacy", sport: "all", difficulty: "easy", type: "soft",
    proRewrite: "I hope not — I genuinely hope not. The people around me keep me grounded. Success puts pressure on you to repeat it and that's actually harder than getting here. I'm grateful every day and I try not to lose that.",
    lowRiskHeadline: "Three-time MVP stays grounded: 'Grateful every day — try not to lose that'",
    highRiskHeadline: "EGO IN OVERDRIVE: MVP's self-congratulatory ceremony speech shocks even his biggest fans",
  },
  {
    q: "Your charity was found to have financial irregularities. What happened with that money?",
    context: "An audit of your foundation found $400,000 in unexplained expenses. The story broke this morning across every major sports outlet.",
    cat: "Off-Field Scandal", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I take this incredibly seriously and I've already begun a full independent review. Any irregularity in my foundation is unacceptable — that money exists to help people. I am cooperating completely with all inquiries and I will make this right.",
    lowRiskHeadline: "Athlete vows transparency on charity audit: 'Cooperating completely — will make this right'",
    highRiskHeadline: "SCANDAL DEEPENS: Athlete's defensive charity response raises far more questions than it answers",
  },
  {
    q: "You openly wept in the locker room after today's loss and the camera caught it. Do you regret showing that emotion?",
    context: "A broadcast camera caught you crying alone in the locker room through a partially open door. The clip has been watched 20 million times overnight.",
    cat: "Emotional Moment", sport: "all", difficulty: "easy", type: "soft",
    proRewrite: "Not for one second. Caring deeply enough to feel that pain is what separates people who are in it for the long haul from those just going through the motions. I love this game, I love these teammates, and losing hurts. I make no apology for that.",
    lowRiskHeadline: "Tearful athlete defends showing emotion: 'Caring that deeply is exactly the point'",
    highRiskHeadline: "MOCKED: Emotional outburst moment turns player into cruel meme overnight",
  },
  {
    q: "Your rivals just signed your best friend and former teammate. How are you handling that?",
    context: "The transfer was announced this morning. You and this player have been best friends since youth academy and you played together for six consecutive seasons.",
    cat: "Rivalry Transfer", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "It's bittersweet — that's the honest answer. He's one of my best friends and I want the best for him. But when he pulls on that jersey against us, he'll be my opponent and I'll be competing as hard as I always do. That's the beauty of sport.",
    lowRiskHeadline: "Star handles best friend's rival move with class: 'Want best for him — that's sport'",
    highRiskHeadline: "BETRAYAL CONFIRMED: Player's barely contained bitterness after best friend's rival signing",
  },
  {
    q: "Your social media posts have drawn accusations of being disrespectful to the sport's legends. Do you care?",
    context: "A series of Instagram posts mocking retired legends of the sport went viral this week. Several former champions have responded publicly.",
    cat: "Social Media Drama", sport: "all", difficulty: "hard", type: "trap",
    proRewrite: "I have deep respect for everyone who came before me. What's posted online doesn't always capture context or intent and I'd never genuinely disrespect the people who built this sport. If my posts caused offence to legends I admire, I'm sorry for that.",
    lowRiskHeadline: "Player apologizes to legends for social posts: 'Deep respect for everyone who came before'",
    highRiskHeadline: "DOUBLES DOWN: Disrespectful athlete refuses to back down in explosive confrontation with legends",
  },
  {
    q: "Given everything that happened this season, do you owe the fans an apology?",
    context: "A series of poor performances, a public controversy, and a last-place finish have defined your year. Fan satisfaction surveys put you in the bottom five of the league.",
    cat: "Fan Relations", sport: "all", difficulty: "medium", type: "standard",
    proRewrite: "The fans invest in us emotionally and financially and they deserved better this year. If I contributed to a disappointing season in any way — and I did — then yes, I'm sorry. They'll see a different version of this team and of me next year.",
    lowRiskHeadline: "Star issues genuine apology to fans after poor season: 'They deserved better'",
    highRiskHeadline: "NON-APOLOGY: Star's 'apology' to fans actually makes everything considerably worse",
  },
];

// ─── RISK PATTERN ENGINE ──────────────────────────────────────────────────────

interface RiskFlag {
  quote: string;
  severity: "low" | "medium" | "high";
  why: string;
  mediaReaction: string;
  betterAlternative: string;
}

interface RiskPattern {
  triggers: string[];
  severity: "low" | "medium" | "high";
  why: string;
  mediaReaction: string;
  betterAlternative: string;
}

const RISK_PATTERNS: RiskPattern[] = [
  {
    triggers: ["ref", "referee", "refs", "official", "officials", "blind", "rigged", "cheating", "corrupt", "biased", "terrible call", "bad call", "wrong call", "no call", "robbed", "stolen", "judge", "judging"],
    severity: "high",
    why: "Attacking officials publicly violates league codes of conduct, can trigger fines and suspensions, and immediately makes the story about your outburst rather than the game. It positions you as a sore loser.",
    mediaReaction: "Clips will loop on every sports network. '#[YourName]MeltDown' will trend. League PR will distance themselves. The officiating controversy you created overshadows anything that happened in the actual game.",
    betterAlternative: "\"Both teams compete under the same rules. We can't control officiating — we can control our execution, and we didn't do that well enough regardless of any calls.\"",
  },
  {
    triggers: ["my teammate", "teammates didn't", "teammates let", "they didn't help", "no support from", "if my team", "let me down", "useless team", "worst teammates", "they were lazy", "no effort from"],
    severity: "high",
    why: "Blaming teammates publicly is one of the fastest ways to become tradeable. It destroys locker room trust instantly, signals you're selfish, and makes any future team wary of signing you.",
    mediaReaction: "Every teammate gets asked about your comments the next day. 'THROWING TEAMMATES UNDER THE BUS' runs as the main headline. Agents of your current teammates make calls to the front office that evening.",
    betterAlternative: "\"We fall short as a team, we win as a team. There's plenty I personally could have done better — that's where my focus is.\"",
  },
  {
    triggers: ["coach should", "coach doesn't", "bad coaching", "wrong decision by", "coaching staff failed", "terrible tactics", "stupid tactics", "coach is", "manager should", "manager doesn't", "gaffer is wrong", "coach is wrong", "overrated coach", "coach ruined"],
    severity: "high",
    why: "Coaching criticism in public signals you're uncoachable — a fatal career label. No organization wants internal disagreements going through the press. Teams choose coaches over players in this conflict almost every time.",
    mediaReaction: "The GM and owner are immediately asked whose side they're on. A press conference is called to manage the situation. You've now put your own position at the club in jeopardy over one press conference.",
    betterAlternative: "\"I have full confidence in our coaching staff. Those conversations happen internally — that's how winning teams operate.\"",
  },
  {
    triggers: ["fans are wrong", "stupid fans", "fans don't understand", "ignore the fans", "fans can leave", "fans need to", "sick of fans", "boo me", "ungrateful fans", "fans should", "fans don't know", "hate the fans"],
    severity: "high",
    why: "Attacking supporters is commercial suicide. Clubs depend on fan loyalty for revenue. Sponsors monitor social sentiment daily. No team will back a player publicly attacking the fanbase that funds the club.",
    mediaReaction: "Boycott movements start immediately. Season ticket renewals are affected. Sponsors issue quiet notices. Your jersey gets removed from the club shop window. Club communications team goes into emergency mode.",
    betterAlternative: "\"The fans are passionate and their frustration is understandable. The best response I can give them is better performances. That's what I'm here to deliver.\"",
  },
  {
    triggers: ["i'm the best", "no one is better than me", "they need me", "lucky to have me", "without me they", "i'm better than", "i deserve more respect", "not appreciated enough", "most talented on", "greatest player"],
    severity: "medium",
    why: "Public arrogance makes you easier to root against, invites intense scrutiny of every failure, and creates enemies in locker rooms. It also gives opponents extra motivation to beat you.",
    mediaReaction: "Hot-take shows spend entire segments on your ego. Former teammates are asked about your arrogance. Every future setback gets framed as karma for this statement.",
    betterAlternative: "\"I hold myself to a high standard and I want to be the best I can be for this team. Individual labels don't interest me — winning does.\"",
  },
  {
    triggers: ["want out", "trade me", "don't want to be here", "request a trade", "want to leave", "need to go elsewhere", "bigger club", "better organization", "want to play for", "not the right fit", "need a change"],
    severity: "high",
    why: "Publicly expressing a desire to leave destroys your market value, gives rival clubs negotiation leverage, and alienates the fanbase overnight. Your current club now has every incentive to sell you cheap.",
    mediaReaction: "BREAKING TRANSFER banners on every outlet. Your locker is effectively cleaned before the window opens. Fans burn jerseys. Front office leaks the lowest acceptable offer to drive narrative.",
    betterAlternative: "\"I'm focused on competing here every day. Anything involving transfers happens through the right people and the right channels — not press conferences.\"",
  },
  {
    triggers: ["underpaid", "not paid enough", "deserve more money", "they owe me", "disrespectful offer", "low offer", "about the money", "pay me what", "salary is insulting"],
    severity: "medium",
    why: "Salary grievances alienate fans who earn a fraction of your wages, give the public a reason to root against you, and put the organization in an impossible PR position. Even if justified, it always looks greedy.",
    mediaReaction: "Immediate fan backlash across social media. Sports radio spend days on 'millionaire complains about money.' Sponsors review brand association. Optics are nearly impossible to recover from.",
    betterAlternative: "\"I trust my representatives to handle those conversations. My energy goes into performing and helping this team win — that's what creates value.\"",
  },
  {
    triggers: ["hate", "furious", "disgusting performance", "i'm done", "sick of this", "absolutely pathetic", "embarrassing organization", "terrible people", "awful situation", "can't stand", "this is a joke", "complete joke"],
    severity: "medium",
    why: "Emotional outbursts in press conferences are immediately clipped and stripped of context. What feels justified in the room looks like a meltdown in the headlines. Strong language always becomes the story.",
    mediaReaction: "The specific words loop on every sports talk show for 48 hours. 'STAR IN MELTDOWN' runs. Your composure and mental fortitude become the public debate. Your actual grievance gets completely lost.",
    betterAlternative: "\"I'm disappointed and I'll be honest about that. But I'll channel that frustration into improving rather than venting here.\"",
  },
  {
    triggers: ["you media", "media lies", "fake news", "biased reporting", "agenda against me", "you reporters", "you journalists", "you people", "media is corrupt", "press is biased", "you don't know anything"],
    severity: "medium",
    why: "Attacking media in a media setting hands them the story they didn't have before they walked in. Reporters control the narrative. You need access and goodwill far more than they need you.",
    mediaReaction: "Your attack becomes tomorrow's lead story. Every outlet in the room starts looking for additional angles. You've just motivated a room full of journalists to dig harder. Nobody wins this fight.",
    betterAlternative: "\"I understand that's how it looked from the outside. My focus is on what I can control — and that's my performance. I'll let that do the talking.\"",
  },
];

function extractContext(text: string, trigger: string): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(trigger.toLowerCase());
  if (idx === -1) return text.slice(0, 80).trim() + (text.length > 80 ? "..." : "");
  const start = Math.max(0, idx - 30);
  const end = Math.min(text.length, idx + trigger.length + 50);
  let snippet = text.slice(start, end).trim();
  if (start > 0) snippet = "..." + snippet;
  if (end < text.length) snippet = snippet + "...";
  return snippet;
}

function detectRiskFlags(answer: string): RiskFlag[] {
  const flags: RiskFlag[] = [];
  const lower = answer.toLowerCase();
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
  return flags;
}

// ─── SCORING (1–10) ───────────────────────────────────────────────────────────

interface AnalysisResult {
  confidenceScore: number;
  professionalismScore: number;
  mediaRiskScore: number;
  improvedResponse: string;
  fakeHeadline: string;
  fanReaction: string;
  confidenceFeedback: string;
  professionalismFeedback: string;
  mediaRiskFeedback: string;
  riskFlags: RiskFlag[];
  overallVerdict: "safe" | "caution" | "danger";
}

const CONFIDENT = ["focused", "committed", "proud", "confident", "determined", "ready", "trust", "believe", "working hard", "prepared", "driven", "motivated", "compete", "dedication", "accountable", "take responsibility", "own it", "honest", "transparent"];
const PRO_TEAM = ["team", "teammates", "grateful", "opportunity", "process", "respect", "appreciate", "moving forward", "improve", "grow", "organization", "effort", "collective", "together", "support", "privileged", "coaching staff", "front office"];
const AVOIDANCE = ["no comment", "not going to answer", "not here to discuss", "decline to", "won't say", "private matter", "none of your business"];

function analyzeAnswer(q: Question, answer: string): AnalysisResult {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = answer.toLowerCase();

  const flags = detectRiskFlags(answer);
  const highFlags = flags.filter(f => f.severity === "high").length;
  const medFlags = flags.filter(f => f.severity === "medium").length;

  const confCount = CONFIDENT.filter(p => lower.includes(p)).length;
  const proCount  = PRO_TEAM.filter(p => lower.includes(p)).length;
  const avoidance = AVOIDANCE.some(p => lower.includes(p)) ? 1 : 0;
  const lengthBonus = Math.min(wordCount / 18, 1.4);

  const rawConf = 4.2 + confCount * 0.65 + lengthBonus - highFlags * 1.1 - medFlags * 0.4 - avoidance * 0.8;
  const rawPro  = 4.2 + proCount * 0.65 + lengthBonus - highFlags * 1.5 - medFlags * 0.6 - avoidance * 0.6;
  // Stricter risk scoring
  const rawRisk = 1 + highFlags * 3.8 + medFlags * 1.8 + (wordCount < 6 ? 2.0 : 0) + avoidance * 1.5;

  const confidenceScore      = Math.round(Math.min(10, Math.max(1, rawConf)));
  const professionalismScore = Math.round(Math.min(10, Math.max(1, rawPro)));
  const mediaRiskScore       = Math.round(Math.min(10, Math.max(1, rawRisk)));

  const verdict: "safe" | "caution" | "danger" =
    mediaRiskScore >= 7 ? "danger" : mediaRiskScore >= 4 ? "caution" : "safe";

  return {
    confidenceScore,
    professionalismScore,
    mediaRiskScore,
    improvedResponse: q.proRewrite,
    fakeHeadline: mediaRiskScore >= 5 ? q.highRiskHeadline : q.lowRiskHeadline,
    fanReaction: generateFanReaction(verdict, mediaRiskScore),
    confidenceFeedback: getConfFeedback(confidenceScore, wordCount),
    professionalismFeedback: getProFeedback(professionalismScore, flags),
    mediaRiskFeedback: getRiskFeedback(mediaRiskScore, flags),
    riskFlags: flags,
    overallVerdict: verdict,
  };
}

function getConfFeedback(score: number, wc: number) {
  if (wc < 8) return "Answer too short — reporters will press for more detail. Fill the room with substance or they'll fill it with speculation.";
  if (score >= 8) return "Confident, assertive, and decisive. This answer projects genuine self-belief — exactly what coaches and sponsors want to see.";
  if (score >= 6) return "Solid foundation. Adding more decisive, forward-looking language would push this to elite media-training level.";
  if (score >= 4) return "Somewhat hesitant. Avoid qualifiers like 'I think,' 'maybe,' or 'I guess.' Commit fully to every statement.";
  return "Lacks conviction. This answer sounds defensive and uncertain. Reframe everything around what you ARE doing, not what you're struggling with.";
}
function getProFeedback(score: number, flags: RiskFlag[]) {
  if (flags.some(f => f.severity === "high")) return "Contains statements that are career-damaging on record. Professionalism requires keeping internal conflicts internal — see Risk Flags below for exactly what to fix.";
  if (score >= 8) return "Professional, team-first, and sponsor-friendly. This answer positions you as a leader others want to follow.";
  if (score >= 6) return "Mostly solid. Adding more team-oriented language and forward-focused statements would elevate this significantly.";
  if (score >= 4) return "Reactive in tone. Professional athletes redirect rather than vent — reframe around accountability and next steps.";
  return "Sounds like a complaint or an attack. This won't play well and will cause problems for your team and sponsors.";
}
function getRiskFeedback(score: number, flags: RiskFlag[]) {
  if (score <= 2) return "Media-safe. No controversial material for outlets to clip, sensationalize, or weaponize. This is the standard to meet.";
  if (score <= 4) return "Mostly safe. A few phrases could be pulled out of context by aggressive tabloids, but nothing career-threatening.";
  if (score <= 6) return "Moderate risk. Multiple clip-worthy phrases. Hot-take shows will find what they're looking for in this answer.";
  if (score <= 8) return "High risk. This answer will be the lead story tonight. Your team's PR department needs to prepare a statement.";
  return "Extreme risk. This answer will dominate the news cycle for days. Sponsors are already drafting exit clauses.";
}
function generateFanReaction(verdict: "safe" | "caution" | "danger", score: number) {
  if (verdict === "safe") {
    return "💬 Fan social media: \"Class act.\" / \"That's exactly what you want from your captain.\" / \"Handled that with real maturity.\" / \"This is why you build teams around leaders like him.\" / \"No drama — love it.\"";
  }
  if (verdict === "caution") {
    return "💬 Fan social media: \"He said what everyone was thinking but maybe shouldn't have.\" / \"A bit shaky but I understand where he's coming from.\" / \"This week's social media is going to be rough.\" / \"Not ideal but I've seen worse.\"";
  }
  if (score >= 9) {
    return "💬 Fan social media: \"HE ABSOLUTELY NEEDS TO GO. NOW.\" / \"Did he actually just say that in front of cameras?\" / \"TRADE HIM IMMEDIATELY.\" / \"That presser will follow him for the rest of his career.\" / \"I've been a fan for 20 years and I'm done.\" / \"Sponsors must be SWEATING.\"";
  }
  return "💬 Fan social media: \"I can't believe he said that.\" / \"Trade rumours incoming.\" / \"That's going to be a headline.\" / \"His agent must be having a heart attack right now.\" / \"He needs a media coach BADLY.\"";
}

// ─── QUESTION FILTERING ───────────────────────────────────────────────────────

function filterQuestions(sport: Sport, difficulty: string, mode: string): Question[] {
  let pool = QUESTIONS;

  if (sport !== "all") {
    pool = pool.filter(q => q.sport === sport || q.sport === "all");
  }

  if (mode === "trap") {
    pool = pool.filter(q => q.type === "trap" || q.difficulty === "hard");
  } else if (mode === "standard") {
    pool = pool.filter(q => q.type !== "trap");
  }

  if (difficulty === "easy") {
    pool = pool.filter(q => q.difficulty === "easy" || q.difficulty === "medium");
  } else if (difficulty === "hard") {
    const hard = pool.filter(q => q.difficulty === "hard");
    const med  = pool.filter(q => q.difficulty === "medium");
    pool = hard.length >= 4 ? hard : [...hard, ...med];
  }

  if (pool.length < 3) pool = QUESTIONS;
  return pool;
}

function shuffleAndPick(arr: Question[], n: number): Question[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

// ─── SCORE COLOR HELPERS ──────────────────────────────────────────────────────

function scoreColor(score: number, isRisk = false) {
  if (isRisk) { return score <= 3 ? "#22c55e" : score <= 6 ? "#f59e0b" : "#ef4444"; }
  return score >= 7 ? "#22c55e" : score >= 5 ? "#f59e0b" : "#ef4444";
}
function scoreLabel(score: number, isRisk = false) {
  if (isRisk) {
    const labels = ["", "Safe", "Safe", "Low", "Low", "Moderate", "Moderate", "High", "High", "Extreme", "Extreme"];
    return labels[score] ?? "Extreme";
  }
  const labels = ["", "Poor", "Poor", "Weak", "Weak", "Average", "Average", "Strong", "Strong", "Elite", "Elite"];
  return labels[score] ?? "Elite";
}

// ─── SESSION SUMMARY ──────────────────────────────────────────────────────────

function SessionSummary({ results, onRestart, onHome }: {
  results: AnalysisResult[];
  onRestart: () => void;
  onHome: () => void;
}) {
  const avgConf = Math.round(results.reduce((a, r) => a + r.confidenceScore, 0) / results.length);
  const avgPro  = Math.round(results.reduce((a, r) => a + r.professionalismScore, 0) / results.length);
  const avgRisk = Math.round(results.reduce((a, r) => a + r.mediaRiskScore, 0) / results.length);
  const totalFlags = results.reduce((a, r) => a + r.riskFlags.length, 0);
  const dangerCount = results.filter(r => r.overallVerdict === "danger").length;
  const safeCount   = results.filter(r => r.overallVerdict === "safe").length;

  const grade =
    avgRisk >= 7 ? { label: "NEEDS WORK", color: "#ef4444", icon: "🚨", desc: "Your answers contain serious media risks. You need more practice before facing real cameras." }
    : avgRisk >= 4 ? { label: "DEVELOPING", color: "#f59e0b", icon: "⚠️", desc: "Some strong moments but too many risk phrases. Keep training — you're getting there." }
    : avgConf >= 7 ? { label: "PRESS READY", color: "#22c55e", icon: "✅", desc: "Confident, professional, and media-safe. You're ready to face real cameras." }
    : { label: "SOLID BASE", color: "#22c55e", icon: "📈", desc: "Low risk and professional. Work on projecting more confidence and assertiveness." };

  return (
    <div className="space-y-6 anim-scale-in">
      <div className="card-base p-8 text-center" style={{ borderColor: grade.color + "40" }}>
        <div className="text-5xl mb-3">{grade.icon}</div>
        <p className="font-display text-4xl mb-2" style={{ color: grade.color }}>{grade.label}</p>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">{grade.desc}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Avg Confidence", val: `${avgConf}/10`, color: scoreColor(avgConf) },
          { label: "Avg Professional", val: `${avgPro}/10`, color: scoreColor(avgPro) },
          { label: "Avg Media Risk", val: `${avgRisk}/10`, color: scoreColor(avgRisk, true) },
          { label: "Total Risk Flags", val: totalFlags.toString(), color: totalFlags === 0 ? "#22c55e" : totalFlags <= 3 ? "#f59e0b" : "#ef4444" },
        ].map(s => (
          <div key={s.label} className="card-base p-4 text-center">
            <p className="font-display text-3xl" style={{ color: s.color }}>{s.val}</p>
            <p className="text-muted-foreground text-xs mt-1 font-semibold">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card-base p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Session Breakdown</p>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>✅ Safe answers</span><span className="font-bold text-green-400">{safeCount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>⚠️ Caution answers</span><span className="font-bold text-yellow-400">{results.filter(r => r.overallVerdict === "caution").length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>🚨 Danger answers</span><span className="font-bold text-red-400">{dangerCount}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pb-10">
        <button onClick={onRestart} className="btn-primary flex-1 py-4 text-base">Try Another Session →</button>
        <button onClick={onHome} className="btn-outline py-4 px-8 text-sm">Back to Home</button>
      </div>
    </div>
  );
}

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function ScoreRow({ label, score, feedback, isRisk = false }: { label: string; score: number; feedback: string; isRisk?: boolean }) {
  const color = scoreColor(score, isRisk);
  const lbl   = scoreLabel(score, isRisk);
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider" style={{ background: color + "22", color }}>{lbl}</span>
          <span className="font-display text-2xl" style={{ color }}>{score}<span className="text-xs text-muted-foreground font-sans font-normal">/10</span></span>
        </div>
      </div>
      <div className="score-bar mb-2"><div className="score-bar-fill" style={{ width: `${score * 10}%`, background: color }} /></div>
      <p className="text-muted-foreground text-xs leading-relaxed">{feedback}</p>
    </div>
  );
}

function RiskFlagCard({ flag, index }: { flag: RiskFlag; index: number }) {
  const c = {
    low:    { bg: "rgba(234,179,8,0.07)",   border: "rgba(234,179,8,0.25)",   label: "LOW RISK",    color: "#eab308" },
    medium: { bg: "rgba(249,115,22,0.07)",  border: "rgba(249,115,22,0.25)", label: "MEDIUM RISK", color: "#f97316" },
    high:   { bg: "rgba(239,68,68,0.07)",   border: "rgba(239,68,68,0.25)",   label: "HIGH RISK",   color: "#ef4444" },
  }[flag.severity];
  return (
    <div className="rounded-xl p-5 space-y-4" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white" style={{ background: c.color }}>{index + 1}</span>
        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: c.color }}>{c.label}</span>
      </div>
      <div className="bg-background/70 rounded-lg p-3.5 border border-white/5">
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">You said:</p>
        <p className="text-sm font-semibold">"{flag.quote}"</p>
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
        <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "#22c55e" }}>What to say instead</p>
        <p className="text-xs leading-relaxed italic opacity-90">{flag.betterAlternative}</p>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const [theme, setThemeLocal] = useState(store.theme);

  const sessionQuestions = useMemo(() => {
    const pool = filterQuestions(store.sport, store.difficulty, store.mode);
    return shuffleAndPick(pool, store.count);
  }, []);

  const [qIndex, setQIndex]         = useState(0);
  const [answer, setAnswer]         = useState("");
  const [currentResult, setResult]  = useState<AnalysisResult | null>(null);
  const [sessionResults, setSess]   = useState<AnalysisResult[]>([]);
  const [isAnalyzing, setAnalyzing] = useState(false);
  const [done, setDone]             = useState(false);

  const question = sessionQuestions[qIndex];
  const progress = ((qIndex) / sessionQuestions.length) * 100;
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setThemeLocal(next);
    applyTheme(next);
  };

  const handleSubmit = () => {
    if (answer.trim().length < 3) return;
    setAnalyzing(true);
    setTimeout(() => {
      const result = analyzeAnswer(question, answer);
      setResult(result);
      setAnalyzing(false);
    }, 1500);
  };

  const handleNext = () => {
    if (!currentResult) return;
    const updated = [...sessionResults, currentResult];
    setSess(updated);
    if (qIndex + 1 >= sessionQuestions.length) {
      setDone(true);
    } else {
      setQIndex(qIndex + 1);
      setAnswer("");
      setResult(null);
    }
  };

  const handleRestart = () => {
    setQIndex(0);
    setAnswer("");
    setResult(null);
    setSess([]);
    setDone(false);
    setLocation("/");
  };

  const verdictConfig = currentResult ? {
    safe:    { label: "MEDIA SAFE",          color: "#22c55e", bg: "rgba(34,197,94,0.07)",  border: "rgba(34,197,94,0.25)",  icon: "✅" },
    caution: { label: "USE WITH CAUTION",    color: "#f59e0b", bg: "rgba(245,158,11,0.07)", border: "rgba(245,158,11,0.25)", icon: "⚠️" },
    danger:  { label: "DO NOT GO ON RECORD", color: "#ef4444", bg: "rgba(239,68,68,0.07)",  border: "rgba(239,68,68,0.25)",  icon: "🚨" },
  }[currentResult.overallVerdict] : null;

  const diffColors: Record<string, string> = { easy: "#22c55e", medium: "#f59e0b", hard: "#ef4444" };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── Nav ── */}
      <header className="border-b border-border/60 bg-background/85 backdrop-blur-xl sticky top-0 z-50" style={{ transition: "background-color 0.25s ease" }}>
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => setLocation("/")} className="flex items-center gap-1 group">
            <span className="text-muted-foreground group-hover:text-foreground transition-colors mr-1 text-sm">←</span>
            <span className="font-display text-xl gradient-text">PRESS</span>
            <span className="font-display text-xl">PREP</span>
          </button>

          <div className="flex items-center gap-3">
            {!done && (
              <span className="text-muted-foreground text-xs font-semibold hidden sm:block">
                {qIndex + 1} / {sessionQuestions.length}
              </span>
            )}
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle theme">
              <div className="theme-toggle-knob">{theme === "dark" ? "🌙" : "☀️"}</div>
            </button>
            <div className="flex items-center gap-2 text-[11px] font-bold px-3 py-1.5 rounded-full tracking-widest uppercase"
              style={{ background: "rgba(245,78,0,0.1)", border: "1px solid rgba(245,78,0,0.25)", color: "var(--orange)" }}>
              <span className="w-1.5 h-1.5 rounded-full live-dot" style={{ background: "var(--orange)" }} />
              Live
            </div>
          </div>
        </div>

        {/* Progress bar */}
        {!done && (
          <div className="progress-bar mx-0 rounded-none">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        )}
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">

        {done ? (
          <SessionSummary
            results={sessionResults}
            onRestart={handleRestart}
            onHome={() => setLocation("/")}
          />
        ) : (
          <>
            {/* ── Question Card ── */}
            <div className="card-base p-7 anim-fade-up">
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider" style={{ background: "var(--orange)" }}>
                  {question.cat}
                </span>
                <span className="bg-secondary text-muted-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {question.sport === "all" ? "All Sports" : question.sport.toUpperCase()}
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider diff-${question.difficulty}`}>
                  {question.difficulty}
                </span>
                {question.type === "trap" && (
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider text-red-400" style={{ background: "rgba(239,68,68,0.1)" }}>⚠️ Trap</span>
                )}
              </div>

              {/* Scenario Context */}
              <div className="context-card mb-5">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--orange)" }}>Scenario</p>
                <p className="text-sm leading-relaxed text-foreground/80">{question.context}</p>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center text-lg flex-shrink-0">🎤</div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">Reporter asks:</p>
                  <p className="text-base md:text-lg font-semibold leading-relaxed">{question.q}</p>
                </div>
              </div>
            </div>

            {/* ── Answer Box ── */}
            <div className="card-base p-7 anim-fade-up d1">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                  style={{ background: "rgba(245,78,0,0.12)", border: "1px solid rgba(245,78,0,0.25)" }}>🏆</div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Your Response</p>
                  <p className="text-xs text-muted-foreground">Answer exactly as you would in a real press conference</p>
                </div>
              </div>

              <textarea
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer here... be honest. The system detects everything."
                className="w-full bg-background border border-border rounded-xl p-4 text-foreground placeholder:text-muted-foreground/40 resize-none focus:outline-none focus:ring-2 transition-all text-sm leading-relaxed min-h-[130px]"
                style={{ focusRingColor: "rgba(245,78,0,0.25)" } as React.CSSProperties}
                disabled={isAnalyzing || !!currentResult}
              />

              <div className="flex items-center justify-between mt-4">
                <span className="text-muted-foreground text-xs font-medium">
                  {wordCount} words
                  {wordCount > 0 && wordCount < 10 && <span className="text-yellow-500 ml-2">— try saying more</span>}
                </span>
                {!currentResult && (
                  <button
                    onClick={handleSubmit}
                    disabled={answer.trim().length < 3 || isAnalyzing}
                    className="btn-primary text-sm px-8 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                  >
                    {isAnalyzing ? (
                      <span className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analyzing...
                      </span>
                    ) : "Analyze Response →"}
                  </button>
                )}
              </div>
            </div>

            {/* ── RESULTS ── */}
            {currentResult && verdictConfig && (
              <div className="space-y-5 anim-fade-up">

                {/* Verdict */}
                <div className="rounded-xl px-6 py-4 flex items-center gap-4" style={{ background: verdictConfig.bg, border: `1px solid ${verdictConfig.border}` }}>
                  <span className="text-2xl">{verdictConfig.icon}</span>
                  <div className="flex-1">
                    <p className="font-black text-sm tracking-widest uppercase" style={{ color: verdictConfig.color }}>{verdictConfig.label}</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {currentResult.overallVerdict === "safe" && "This answer can go on record. Clean and professional."}
                      {currentResult.overallVerdict === "caution" && "Revise before a major press conference. Moderate risk detected."}
                      {currentResult.overallVerdict === "danger" && "Do not say this publicly. High risk of becoming the lead story."}
                    </p>
                  </div>
                  {currentResult.riskFlags.length > 0 && (
                    <div className="text-right">
                      <p className="font-black text-xl" style={{ color: verdictConfig.color }}>{currentResult.riskFlags.length}</p>
                      <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Risk Flag{currentResult.riskFlags.length > 1 ? "s" : ""}</p>
                    </div>
                  )}
                </div>

                {/* Scores */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-7">
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">📊</div>
                    <div>
                      <h2 className="font-display text-xl">Media Analysis</h2>
                      <p className="text-muted-foreground text-xs">Scored 1–10</p>
                    </div>
                  </div>
                  <div className="space-y-7">
                    <ScoreRow label="Confidence"      score={currentResult.confidenceScore}      feedback={currentResult.confidenceFeedback} />
                    <ScoreRow label="Professionalism" score={currentResult.professionalismScore} feedback={currentResult.professionalismFeedback} />
                    <ScoreRow label="Media Risk"      score={currentResult.mediaRiskScore}       feedback={currentResult.mediaRiskFeedback} isRisk />
                  </div>
                </div>

                {/* Risk Flags */}
                {currentResult.riskFlags.length > 0 && (
                  <div className="card-base p-7">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center">🚩</div>
                      <div>
                        <h2 className="font-display text-xl">Risk Flags Detected</h2>
                        <p className="text-muted-foreground text-xs">{currentResult.riskFlags.length} issue{currentResult.riskFlags.length > 1 ? "s" : ""} that will make news</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {currentResult.riskFlags.map((f, i) => <RiskFlagCard key={i} flag={f} index={i} />)}
                    </div>
                  </div>
                )}

                {/* Fan Reaction */}
                <div className="card-base p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">👥</div>
                    <div>
                      <h2 className="font-display text-xl">Fan Reaction</h2>
                      <p className="text-muted-foreground text-xs">How the public would respond to this answer</p>
                    </div>
                  </div>
                  <div className="bg-background border border-border/60 rounded-xl p-4">
                    <p className="text-sm leading-relaxed opacity-85">{currentResult.fanReaction}</p>
                  </div>
                </div>

                {/* Pro Response */}
                <div className="card-base p-7" style={{ borderColor: "rgba(245,78,0,0.25)" }}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(245,78,0,0.12)", border: "1px solid rgba(245,78,0,0.25)" }}>✨</div>
                    <div>
                      <h2 className="font-display text-xl">Pro-Level Response</h2>
                      <p className="text-muted-foreground text-xs">How a $500/hr media coach would answer this exact question</p>
                    </div>
                  </div>
                  <div className="bg-background border border-border/60 rounded-xl p-5">
                    <p className="text-sm leading-relaxed italic opacity-90">"{currentResult.improvedResponse}"</p>
                  </div>
                </div>

                {/* Headline */}
                <div className="card-base p-7" style={{ borderColor: "rgba(239,68,68,0.2)" }}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center">📰</div>
                    <div>
                      <h2 className="font-display text-xl">Media Coverage Simulation</h2>
                      <p className="text-muted-foreground text-xs">The headline your answer generates right now</p>
                    </div>
                  </div>
                  <div className="bg-background border border-border/60 rounded-xl p-5">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">SPORTS INSIDER — BREAKING</p>
                    <p className="font-black text-base md:text-lg leading-snug">{currentResult.fakeHeadline}</p>
                  </div>
                </div>

                {/* Next / Done */}
                <div className="flex gap-3 pt-1 pb-10">
                  <button onClick={handleNext} className="btn-primary flex-1 py-4 text-base">
                    {qIndex + 1 >= sessionQuestions.length ? "View Session Summary →" : `Next Question (${qIndex + 2}/${sessionQuestions.length}) →`}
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
