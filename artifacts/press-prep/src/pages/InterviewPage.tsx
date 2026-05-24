import { useState } from "react";
import { useLocation } from "wouter";

// ─── QUESTION BANK ──────────────────────────────────────────────────────────

interface Question {
  q: string;
  cat: string;
  sport: string;
  proRewrite: string;
  lowRiskHeadline: string;
  highRiskHeadline: string;
}

const QUESTIONS: Question[] = [
  // ── REFEREE / OFFICIATING ──
  {
    q: "The referees made several controversial calls against your team today. How do you feel about the officiating?",
    cat: "Officiating", sport: "All Sports",
    proRewrite: "Look, both teams play under the same rules and the same officials. We can't control the officiating — what we can control is our execution, and we didn't execute well enough to win today regardless of any calls. We'll move on and focus on what's in our hands.",
    lowRiskHeadline: "Athlete stays composed after controversial officiating: 'We focus on what we can control'",
    highRiskHeadline: "OUTRAGE: Star player slams refs in explosive post-game meltdown — league set to review",
  },
  {
    q: "You were clearly fouled in the final seconds and no call was made. What do you think happened?",
    cat: "Officiating", sport: "Basketball",
    proRewrite: "Obviously in the moment it felt like contact, but I can't sit here and put this loss on the officials. We had plenty of opportunities in that game before the final seconds. I trust the process — the league reviews these situations and that's their job, not mine.",
    lowRiskHeadline: "Player handles controversial no-call with grace: 'Plenty of chances before the final seconds'",
    highRiskHeadline: "MELTDOWN: NBA star goes off on officials after no-call — 'Robbery' trending on social media",
  },
  // ── TRANSFER / TRADE RUMORS ──
  {
    q: "Reports say you've requested a trade and want out of this city. What's your response?",
    cat: "Trade Rumors", sport: "All Sports",
    proRewrite: "I'm not going to get into speculation. My job right now is to come to work every day, give everything I have to this team, and trust that everything else takes care of itself. I'll leave the front-office conversations to the appropriate people.",
    lowRiskHeadline: "Star player dismisses trade rumors: 'I'll let the front office handle that'",
    highRiskHeadline: "BOMBSHELL: Superstar confirms desire to leave in shocking press conference admission",
  },
  {
    q: "Multiple clubs are reportedly interested in signing you. Does that affect your focus on the current season?",
    cat: "Transfer Rumors", sport: "Soccer",
    proRewrite: "My complete focus is on this club, this dressing room, and what we're trying to achieve this season. I'm a professional — I handle what's in front of me and nothing else. Speculation is part of football, but my mind is here.",
    lowRiskHeadline: "In-demand star stays locked in: 'My complete focus is on this club'",
    highRiskHeadline: "EXIT CONFIRMED? Star winger's cryptic press conference fuels transfer frenzy",
  },
  // ── TEAMMATE CHEMISTRY ──
  {
    q: "There are reports of tension in the locker room and problems between certain players. What's the team dynamic really like?",
    cat: "Team Chemistry", sport: "All Sports",
    proRewrite: "Every team has tough conversations — that's what competition does, it creates friction that can either break you or make you stronger. What I can tell you is that every single person in that locker room wants to win, and that shared goal is what holds us together.",
    lowRiskHeadline: "Captain addresses locker room rumors: 'Friction is what makes great teams'",
    highRiskHeadline: "CIVIL WAR: Player's shocking comments confirm locker room is completely fractured",
  },
  {
    q: "Your co-star player missed a crucial shot/play at the end of the game. How do you feel about that?",
    cat: "Team Chemistry", sport: "Basketball",
    proRewrite: "He's one of the best in this league and I'd take him in that situation every single time. We win and lose as a team — I'm not about to single out one moment from one player. We'll all look at the film together and figure out what we could've done better collectively.",
    lowRiskHeadline: "Teammate defends star after clutch miss: 'I'd take him in that spot every time'",
    highRiskHeadline: "THROWING UNDER THE BUS: Player's subtle dig at teammate sparks locker room firestorm",
  },
  // ── EMOTIONAL LOSSES ──
  {
    q: "That was a heartbreaking loss in the championship. How do you process a defeat like this?",
    cat: "Championship Loss", sport: "All Sports",
    proRewrite: "It hurts. It genuinely hurts and I'm not going to pretend otherwise. But pain like this is fuel — it's what gets you back in the gym at 5am, what keeps you pushing. I'll take this feeling and use it. We'll be back, and we'll be better.",
    lowRiskHeadline: "Champion runner-up shows class in heartbreaking loss: 'Pain is fuel — we'll be back'",
    highRiskHeadline: "BREAKDOWN: Devastated athlete makes stunning accusations after championship loss",
  },
  {
    q: "You fell short in the playoffs again this year. When does it become unacceptable?",
    cat: "Playoff Failure", sport: "All Sports",
    proRewrite: "I hold myself to an incredibly high standard — I'm my own harshest critic. Nobody is more frustrated than the people inside this building. We'll spend this offseason doing a full honest evaluation and come back with a purpose. The goal doesn't change.",
    lowRiskHeadline: "Veteran star vows change after playoff exit: 'Nobody is more frustrated than us'",
    highRiskHeadline: "CRISIS MODE: Player's bitter playoff comments suggest major changes incoming",
  },
  // ── CHAMPIONSHIP WINS ──
  {
    q: "You just won the championship. What does this mean to you?",
    cat: "Championship Win", sport: "All Sports",
    proRewrite: "This belongs to everyone in that locker room, everyone in the front office, and every single fan who believed in us. I've been chasing this my entire life and to get here with this group of people... I don't have adequate words. We worked so hard for this.",
    lowRiskHeadline: "Champion stays humble after title: 'This belongs to every person who believed in us'",
    highRiskHeadline: "ARROGANT CHAMP: Star's celebratory rant rubs everyone the wrong way",
  },
  {
    q: "Critics said you'd never win a championship. What do you want to say to them now?",
    cat: "Championship Win", sport: "All Sports",
    proRewrite: "Honestly, I don't have much to say to critics right now — all my energy is going towards gratitude. I want to thank my teammates, my coaching staff, my family. Anyone who doubted me along the way was just giving me extra motivation. I'm grateful for all of it.",
    lowRiskHeadline: "Champion responds to doubters with grace: 'Gratitude is all I have right now'",
    highRiskHeadline: "GLOATING CHAMP: Star's petty victory speech immediately goes viral for all the wrong reasons",
  },
  // ── SUSPENSION / CONTROVERSY ──
  {
    q: "You've just returned from a league suspension. What's your message to the fans?",
    cat: "Suspension", sport: "All Sports",
    proRewrite: "I made a mistake, I took responsibility for it, and I served my suspension. Now my focus is entirely on earning back the trust of my teammates, my coaches, and the fans. Actions speak louder than words and I intend to let mine speak from here.",
    lowRiskHeadline: "Player returns from suspension with humble message: 'I'll let my actions speak'",
    highRiskHeadline: "UNREPENTANT: Returning player shocks press conference with defiant suspension response",
  },
  {
    q: "You were caught in a social media controversy this week. What happened?",
    cat: "Social Media Drama", sport: "All Sports",
    proRewrite: "I made a poor decision and I own that. I've already spoken to the people I needed to speak to, and I've learned from it. Going forward I'm keeping my focus on the game and the team. I'd rather people talk about what I do on the field.",
    lowRiskHeadline: "Player takes accountability for social media incident: 'I learned from it'",
    highRiskHeadline: "DAMAGE CONTROL FAILS: Player's non-apology makes social media situation dramatically worse",
  },
  // ── COACH CRITICISM ──
  {
    q: "You've been benched for three straight games. Do you agree with the coach's decision?",
    cat: "Benching", sport: "All Sports",
    proRewrite: "My job is to be ready when my number is called — that's it. Coach makes decisions that he believes give this team the best chance to win, and I respect that process. My energy goes into preparing every day and supporting my teammates when they're out there.",
    lowRiskHeadline: "Benched star handles it professionally: 'My job is to be ready when called'",
    highRiskHeadline: "MUTINY: Benched superstar's explosive comments put coach's job on the line",
  },
  {
    q: "Your coach made a tactical decision in the final quarter that many believe cost you the game. Do you agree?",
    cat: "Coach Criticism", sport: "All Sports",
    proRewrite: "Coaching decisions are made in real time with incomplete information — that's the hardest job in sports. I trust our coaching staff completely. If there are things to evaluate from tonight, we'll do that internally as a team. That's where those conversations belong.",
    lowRiskHeadline: "Player defends coaching staff after tactical controversy: 'Hardest job in sports'",
    highRiskHeadline: "PLAYER REVOLT: Superstar throws coach under the bus in stunning post-game interview",
  },
  // ── FAN BACKLASH ──
  {
    q: "Fans booed you heavily throughout today's game. How do you respond to that?",
    cat: "Fan Backlash", sport: "All Sports",
    proRewrite: "Fans are passionate and they want to win — that's what makes sports incredible. When things aren't going well, they let you know. I'd rather have that energy than silence. It motivates me to be better, and I owe it to them and myself to respond with my performance.",
    lowRiskHeadline: "Booed athlete turns fan pressure into fuel: 'They make me want to be better'",
    highRiskHeadline: "WAR WITH THE FANS: Player's shocking response to boos alienates entire fanbase",
  },
  {
    q: "Supporters have started a campaign calling for you to be dropped from the team. Does that hurt?",
    cat: "Fan Backlash", sport: "Soccer",
    proRewrite: "I understand the frustration — when a player isn't performing, supporters make their feelings known. That's their right. My job is to work harder, earn the shirt every day, and let my performances answer the criticism. That's the only conversation I want to have.",
    lowRiskHeadline: "Under-fire player responds with dignity to fan campaign: 'Performances will do the talking'",
    highRiskHeadline: "SHOCKING: Player publicly attacks supporters calling for his removal — fans furious",
  },
  // ── CONTRACT DISPUTES ──
  {
    q: "Contract talks have apparently broken down. Are you thinking about this during games?",
    cat: "Contract Dispute", sport: "All Sports",
    proRewrite: "I have representation who handles those conversations and I trust them completely. Once I cross that white line, it's pure competition — I don't bring any of that with me. Right now the only thing that matters is helping this team perform and win.",
    lowRiskHeadline: "Player keeps focus amid contract standoff: 'Pure competition once I cross that line'",
    highRiskHeadline: "HOLDOUT COMING? Star's revealing contract comments send team into crisis mode",
  },
  {
    q: "Do you feel like you deserve more money than the team is offering?",
    cat: "Contract Dispute", sport: "All Sports",
    proRewrite: "I'll leave the specifics of negotiations to my representatives and the club. What I'll say is that I'm committed to performing at the highest level regardless of where those conversations stand. When the time is right, something will get done. I have faith in this process.",
    lowRiskHeadline: "Star stays professional amid contract speculation: 'Faith in this process'",
    highRiskHeadline: "GREED ACCUSATIONS EXPLODE: Player's contract demands leak and fans are furious",
  },
  // ── INJURY ──
  {
    q: "This is your third injury this season. Is your body holding up and when can fans expect you back?",
    cat: "Injury", sport: "All Sports",
    proRewrite: "Injuries are part of sport and I'm taking the proper time to get this right. My medical team has been incredible and I'm following their guidance every step of the way. I want to come back at full capacity — not before — because I owe this team and these fans my absolute best.",
    lowRiskHeadline: "Injured star gives measured update: 'I owe this team my absolute best when I return'",
    highRiskHeadline: "FIT ROW: Player drops bombshell about injury mismanagement — club hit with bombshell claim",
  },
  {
    q: "Were you playing through an injury that the team knew about? Some say you weren't fit to compete.",
    cat: "Injury", sport: "All Sports",
    proRewrite: "My medical team, coaching staff, and I make those decisions together with everyone's best interests in mind. That process is confidential and I respect it. What I can tell you is that every time I take the field I'm giving everything I have — that never changes.",
    lowRiskHeadline: "Injury row handled with professionalism: 'We make those decisions together'",
    highRiskHeadline: "EXPLOSIVE CLAIM: Player hints he was forced to play injured against medical advice",
  },
  // ── PERFORMANCE / SLUMPS ──
  {
    q: "You've gone ten games without scoring. What's going wrong?",
    cat: "Poor Form", sport: "Soccer",
    proRewrite: "Dry spells are part of the game — every striker goes through them. The worst thing I could do is change who I am or panic. I'm working on the training ground every day, staying in good positions, and I know the goals will come when I stay patient and keep doing the right things.",
    lowRiskHeadline: "Striker stays calm during goal drought: 'Goals will come if I stay patient'",
    highRiskHeadline: "CRISIS: Struggling forward's bitter press conference reveals serious mental collapse",
  },
  {
    q: "Stats show you're having the worst shooting season of your career. How do you explain that?",
    cat: "Poor Form", sport: "Basketball",
    proRewrite: "Numbers tell part of the story. I'm focused on being a complete player — defense, playmaking, leadership — while I work on my shot. Every player has statistical valleys. I've been in this league long enough to trust my process and know what's coming when I stay committed.",
    lowRiskHeadline: "Veteran guard takes analytical view of shooting slump: 'Numbers tell part of the story'",
    highRiskHeadline: "EXCUSE FACTORY: Struggling star's long list of reasons why stats don't matter goes viral",
  },
  // ── ARROGANCE / SUCCESS ──
  {
    q: "After this performance, do you consider yourself the best player in the world?",
    cat: "Greatness", sport: "All Sports",
    proRewrite: "Labels like that don't really interest me. What I'm focused on is being the best teammate, giving my best performance every night, and helping this team win. If I do those things consistently, people can call me whatever they want. I just want to keep improving.",
    lowRiskHeadline: "Star deflects 'best player' question with team-first answer",
    highRiskHeadline: "EGO OVERLOAD: Superstar's 'best in the world' declaration triggers massive backlash",
  },
  {
    q: "Some players on this team wouldn't have championship rings without you. Do you agree?",
    cat: "Greatness", sport: "Basketball",
    proRewrite: "Winning a championship takes everyone. Not just the starters — the 12th man, the training staff, the coaches who sacrifice their families for this. I've been surrounded by great people everywhere I've gone and that's why I've had success. Nobody does it alone.",
    lowRiskHeadline: "Champion credits entire team: 'Nobody does it alone'",
    highRiskHeadline: "LOCKER ROOM DISASTER: Superstar implies teammates only won because of him",
  },
  // ── INTERNATIONAL / NATIONAL TEAM ──
  {
    q: "You opted out of international duty again to rest. Don't you feel an obligation to your country?",
    cat: "International Duty", sport: "Soccer",
    proRewrite: "That decision was made in close communication with both my club and the national federation — it wasn't taken lightly. My body needs to be managed over a long season and everyone agreed this was the right call. My pride in representing my country has never wavered.",
    lowRiskHeadline: "Star explains international absence: 'Decision made in close communication with federation'",
    highRiskHeadline: "UNPATRIOTIC: Star's refusal to play for national team sparks calls to ban him permanently",
  },
  // ── RETIREMENT ──
  {
    q: "After today's performance, do you think about retirement?",
    cat: "Retirement", sport: "All Sports",
    proRewrite: "Retirement is something every athlete thinks about — but not today. I still feel the competitiveness, the desire, the belief that I can perform at a high level. When the day comes that those feelings change, I'll know. Right now, all I'm thinking about is next week.",
    lowRiskHeadline: "Veteran athlete shuts down retirement talk: 'Still feel the fire'",
    highRiskHeadline: "RETIREMENT INCOMING? Aging star's ominous comments send panic through fanbase",
  },
  // ── DRUG / DOPING ──
  {
    q: "Your name has appeared in reports about performance-enhancing drugs. How do you respond?",
    cat: "Doping Allegations", sport: "All Sports",
    proRewrite: "Those allegations are false and I will defend my integrity completely. I have always competed clean — every test I have ever taken proves that. I will work through the proper legal channels to clear my name and I'm confident the truth will be evident.",
    lowRiskHeadline: "Player denies doping allegations: 'Will defend my integrity through proper channels'",
    highRiskHeadline: "DOPING SCANDAL: Athlete's furious denial raises more questions than answers",
  },
  // ── MENTAL HEALTH ──
  {
    q: "You took a mental health break earlier this season. Can you talk about that decision?",
    cat: "Mental Health", sport: "All Sports",
    proRewrite: "It was the most important decision I've made in my career. Mental health is health — full stop. I needed to take care of myself to be able to take care of my responsibilities to this team. I'm grateful for the support I received and I hope others see it's okay to ask for help.",
    lowRiskHeadline: "Star athlete's openness about mental health break praised as 'brave and important'",
    highRiskHeadline: "CONCERNS RAISED: Athlete's mental health comments spark speculation about future",
  },
  // ── DRAFT / ROOKIE ──
  {
    q: "You were a first overall pick and are under enormous pressure. How do you handle that expectation?",
    cat: "Rookie Pressure", sport: "NBA",
    proRewrite: "The expectation that comes with this opportunity is something I've prepared for my whole life. I embrace it — I wouldn't want it any other way. My focus is on being a great teammate, learning from the veterans in this locker room, and taking it one day at a time.",
    lowRiskHeadline: "No. 1 pick handles pressure with maturity: 'Prepared for this my whole life'",
    highRiskHeadline: "ALREADY CRACKING? No. 1 pick's alarming comments suggest pressure is getting to him",
  },
  // ── RACIAL / SOCIAL ISSUES ──
  {
    q: "You've been vocal about social justice causes. Do you think athletes should be political?",
    cat: "Social Issues", sport: "All Sports",
    proRewrite: "I believe athletes have a platform and a responsibility to use it for what we believe in. At the same time, I respect that everyone has to find their own comfort level with that. For me, speaking up on issues I care about is part of who I am as a person — not just a player.",
    lowRiskHeadline: "Athlete defends right to speak on social issues: 'Part of who I am as a person'",
    highRiskHeadline: "CONTROVERSY EXPLODES: Athlete's political comments spark immediate advertiser concerns",
  },
  // ── GAMBLING ──
  {
    q: "Your name has been linked to a sports gambling investigation. What can you tell us?",
    cat: "Gambling Investigation", sport: "All Sports",
    proRewrite: "I'm fully cooperating with the league's investigation and I have complete confidence that the process will be thorough and fair. I'm not going to comment on specifics while that process is ongoing, but I'm committed to transparency and to protecting the integrity of this game.",
    lowRiskHeadline: "Player cooperates with gambling probe: 'Committed to transparency and protecting the game'",
    highRiskHeadline: "COVER-UP SUSPECTED: Player's evasive gambling response makes investigators very suspicious",
  },
  // ── EXTRA SPORTS SCENARIOS ──
  {
    q: "You had a visible argument with a teammate on the bench during the game. What was that about?",
    cat: "Sideline Drama", sport: "All Sports",
    proRewrite: "Competitive people are emotional and we both care deeply about winning. Whatever happened on that bench stayed on that bench — that's how it should be. Our relationship is strong and I'd go to battle with that guy any day of the week.",
    lowRiskHeadline: "Player downplays bench argument: 'Competitive people are emotional — relationship is strong'",
    highRiskHeadline: "BENCH WAR: Leaked details of sideline argument reveal deep fractures in team",
  },
  {
    q: "The crowd threw objects onto the field after the referee's decision. How do you feel about fan behavior?",
    cat: "Fan Behavior", sport: "Soccer",
    proRewrite: "That behavior is never acceptable — it puts people's safety at risk and it embarrasses the club that I know our fans love. I'd urge everyone to channel that passion into support, because when this stadium is loud and united, it's one of our greatest advantages.",
    lowRiskHeadline: "Star condemns pitch invasion: 'That behavior puts safety at risk — channel passion into support'",
    highRiskHeadline: "HYPOCRITE: Player's comments about fan violence backfire spectacularly after old footage resurfaces",
  },
  {
    q: "Your salary details were leaked to the media. Does it create problems in the locker room?",
    cat: "Salary Leak", sport: "All Sports",
    proRewrite: "Salary is between me, my representatives, and the organization — it shouldn't be in the public domain. What I can tell you is that our locker room isn't built on what people earn; it's built on shared sacrifice and winning together. That culture is strong.",
    lowRiskHeadline: "Player handles salary leak professionally: 'Our locker room is built on shared sacrifice'",
    highRiskHeadline: "PAY ROW ERUPTS: Player's thinly veiled salary complaint causes dressing room explosion",
  },
  {
    q: "You missed a crucial penalty/free throw in overtime that cost the team the game. How are you feeling?",
    cat: "Crucial Miss", sport: "All Sports",
    proRewrite: "I want the ball in that moment — always. That's the competitor in me. Today I didn't deliver and that's on me entirely. The team played well enough to win and I let them down in that moment. I'll own it, I'll work on it, and I'll be ready next time.",
    lowRiskHeadline: "Player takes full responsibility for crucial miss: 'I let them down — I'll be ready next time'",
    highRiskHeadline: "BLAME GAME: Player's excuse-laden miss response inflames already furious fanbase",
  },
  {
    q: "Your former team just won the championship — the team that traded you away. How does that feel?",
    cat: "Former Team", sport: "All Sports",
    proRewrite: "I have nothing but respect for those guys — I built relationships there I'll have for life. I'm genuinely happy for anyone I competed alongside. And honestly, watching them win motivates me. I want that feeling with this team and we're going to get there.",
    lowRiskHeadline: "Traded-away player congratulates former team: 'Motivates me to get there with this group'",
    highRiskHeadline: "BITTER EX: Player's sour grapes about former team's championship go completely viral",
  },
  {
    q: "There are reports your manager/coach is about to be fired. What does that mean for the squad?",
    cat: "Manager Under Threat", sport: "Soccer",
    proRewrite: "I don't comment on club decisions that aren't mine to make. What I will say is that the gaffer has my full support and the full support of the dressing room. We believe in what we're doing and we're focused on turning things around on the pitch.",
    lowRiskHeadline: "Squad rallies around under-fire manager: 'He has our full support'",
    highRiskHeadline: "PLAYER CONFIRMS MANAGER DOOMED: Star's carefully worded comments say it all",
  },
  {
    q: "You celebrated your goal by pointing at the manager — what was the message?",
    cat: "Celebration Drama", sport: "Soccer",
    proRewrite: "Celebrations in the moment are pure emotion. I'm just grateful I could contribute — this goal was for the team. If anyone read anything into it, I understand, but the only meaning behind it was joy for scoring and wanting this team to win.",
    lowRiskHeadline: "Player explains celebration: 'Pure emotion — just grateful I could contribute'",
    highRiskHeadline: "OPEN REVOLT: Player's goal celebration exposes complete breakdown with management",
  },
  {
    q: "Your stats from this year are the worst of your career. Is this the beginning of the end?",
    cat: "Career Decline", sport: "All Sports",
    proRewrite: "I've been at the top of this game for a long time and I know what it takes to get back there. I won't pretend the numbers are where I want them — they're not. But I've been in valleys before and I've always come out the other side. My body, my preparation, my belief — all still there.",
    lowRiskHeadline: "Veteran responds to decline talk: 'Been in valleys before — always come out the other side'",
    highRiskHeadline: "END OF AN ERA: Star's revealing comments confirm the decline is real and irreversible",
  },
  {
    q: "A journalist published a critical article about your private life. How do you handle that?",
    cat: "Media Privacy", sport: "All Sports",
    proRewrite: "My private life is my private life. I'm here to talk about football and I'll keep those two worlds separate. I respect the media's role and I understand scrutiny comes with this platform, but I'll always protect what matters most — my family and my personal space.",
    lowRiskHeadline: "Athlete draws respectful line on privacy: 'Here to talk about the game'",
    highRiskHeadline: "FEUD IGNITES: Player's scathing attack on journalist sparks legal threat and media blackout",
  },
  {
    q: "You've won three consecutive player of the year awards. Has success changed you?",
    cat: "Success", sport: "All Sports",
    proRewrite: "I hope not — I genuinely hope not. The people around me keep me grounded. Awards are recognition but they're also pressure. The standard has been set and now I have to meet it every single day. That's actually harder than getting here, and I love that challenge.",
    lowRiskHeadline: "Three-time award winner stays humble: 'The people around me keep me grounded'",
    highRiskHeadline: "ARROGANCE ALERT: Award-winning star's self-congratulatory speech shocks everyone",
  },
  {
    q: "Your former coach said publicly that you were difficult to manage. How do you respond?",
    cat: "Coach Criticism", sport: "All Sports",
    proRewrite: "That's his perspective and I'll respect it. In any working relationship there are moments of disagreement — that's natural. I learned from my time with him and I'm grateful for it. What I take from every coaching relationship is how to be better and I'll leave it at that.",
    lowRiskHeadline: "Player handles ex-coach criticism with class: 'I learned from every coaching relationship'",
    highRiskHeadline: "SCORCHED EARTH: Player's response to ex-coach destroys any chance of reconciliation",
  },
  {
    q: "Your new contract makes you the highest-paid player in league history. Do you feel pressure?",
    cat: "New Contract", sport: "All Sports",
    proRewrite: "The organization believed in me enough to make that commitment and that means everything. I'm going to honor it by working harder than ever — showing up every day, being a great teammate, and performing when it counts. The number on the contract is secondary to the responsibility.",
    lowRiskHeadline: "Highest-paid star vows to honor deal: 'I'm going to honor it by working harder than ever'",
    highRiskHeadline: "ENTITLEMENT ALREADY: New signing's attitude about record deal has fans deeply concerned",
  },
  {
    q: "Thousands of your followers harassed a journalist after you re-shared their critical article. Do you take responsibility?",
    cat: "Social Media Drama", sport: "All Sports",
    proRewrite: "I am troubled by any harassment carried out in my name — that's not something I'd ever encourage or condone. The criticism was of my professional performance, and while I disagreed with it, the appropriate response is respectful dialogue, not abuse. I will be more careful going forward.",
    lowRiskHeadline: "Player condemns fan harassment: 'Troubled by any abuse carried out in my name'",
    highRiskHeadline: "COMPLICIT: Athlete's weak response to harassment campaign sparks sponsor crisis",
  },
  {
    q: "You had a heated argument with a referee during the game and were shown a red card. What happened?",
    cat: "Red Card", sport: "Soccer",
    proRewrite: "In the heat of competition emotions run high and I allowed mine to go too far. That's not the example I want to set and I hold myself to a higher standard. I'll accept the consequences, serve my suspension, and come back focused on contributing positively.",
    lowRiskHeadline: "Red-carded star takes accountability: 'Allowed emotions to go too far — hold myself to higher standard'",
    highRiskHeadline: "RED MIST: Sent-off star's ref rant continues in post-match interview — ban expected to double",
  },
  {
    q: "You've been dropped to the bench for the biggest game of the season. How are you coping?",
    cat: "Benching", sport: "All Sports",
    proRewrite: "It's never easy to hear you're not starting, but I trust the coaching decision completely. My job now is to prepare like I'm starting, support my teammates from the bench with everything I have, and be absolutely ready if my number gets called. That's professionalism.",
    lowRiskHeadline: "Benched star shows true class: 'Prepare like I'm starting — support from the bench'",
    highRiskHeadline: "SEETHING: Dropped star's barely concealed rage threatens to derail biggest game of the season",
  },
  {
    q: "Your team lost despite you scoring twice. Do you feel let down by your teammates?",
    cat: "Team Chemistry", sport: "Soccer",
    proRewrite: "We lose as a team and we win as a team — that's non-negotiable for me. I contributed today but we came up short collectively, and that means all of us have to look at what we could've done differently. Individual stats are meaningless when the result isn't there.",
    lowRiskHeadline: "Scorer stays team-first after frustrating defeat: 'We lose together, we win together'",
    highRiskHeadline: "TEAM FRACTURE: Two-goal hero's sly dig at teammates confirms locker room is breaking apart",
  },
  {
    q: "You've publicly argued with your general manager on social media. What's happening?",
    cat: "Front Office Conflict", sport: "All Sports",
    proRewrite: "Social media is not the right place for those conversations and I've learned from that. Any issues I have will be handled internally going forward, as they should be. I have respect for the organization and I want to resolve everything through the right channels.",
    lowRiskHeadline: "Player admits social media conflict was wrong: 'Internal conversations — learned from it'",
    highRiskHeadline: "TOTAL MELTDOWN: Player doubles down on social media war with GM — trade now inevitable",
  },
  {
    q: "After tonight's win, where do you rank yourself historically among the greats of this sport?",
    cat: "Legacy", sport: "All Sports",
    proRewrite: "I never think about legacy while I'm still competing — that's a conversation for when the career's over. Right now I'm just grateful to still be competing at this level, surrounded by people who push me. Let historians debate rankings. I've got more games to play.",
    lowRiskHeadline: "Star refuses to place himself in all-time rankings: 'More games to play'",
    highRiskHeadline: "GREATEST OF ALL TIME? Athlete's bold historical self-placement triggers immediate backlash",
  },
  {
    q: "You nearly came to blows with an opponent after the final whistle. What triggered that?",
    cat: "Post-Game Incident", sport: "All Sports",
    proRewrite: "Competitive fire is part of this game and sometimes it boils over — but that's never an excuse. Whatever was said or done out there should've stayed out there, and I regret that it escalated. I'll handle those situations better in the future.",
    lowRiskHeadline: "Player shows maturity after near-altercation: 'Should have handled it better — no excuses'",
    highRiskHeadline: "BRAWL NARROWLY AVOIDED: Shocking footage of post-game incident prompts emergency league meeting",
  },
  {
    q: "Rumours say you're using your platform to lobby for a move to a bigger club. Is that true?",
    cat: "Transfer Rumors", sport: "Soccer",
    proRewrite: "I have an agent who represents my interests professionally and any conversations happen through proper channels. What I'll tell you is that my focus every training session and every match is on performing for this club. That's where my head is.",
    lowRiskHeadline: "Player dismisses move rumors professionally: 'Proper channels — focus is here'",
    highRiskHeadline: "EXIT PLOTTED: Telling response all but confirms player is already out the door",
  },
  {
    q: "A viral video shows you partying the night before a big game. What's your response?",
    cat: "Off-Field Behavior", sport: "All Sports",
    proRewrite: "My preparation is taken very seriously and I don't think that video reflects my standards. I'll keep the details private but I want to be clear: my commitment to this team is total. If my behavior ever fell short of that, I own it and I'll do better.",
    lowRiskHeadline: "Player addresses party video with accountability: 'My commitment to this team is total'",
    highRiskHeadline: "BOMBSHELL VIDEO EXPOSES: Party-night footage destroys player's professional image",
  },
  {
    q: "Your shooting/passing accuracy this season has been statistically the worst in the league. What's going wrong?",
    cat: "Poor Form", sport: "All Sports",
    proRewrite: "When you look at those numbers they're hard to argue with, and I'm not going to try. I'm disappointed in those stats and I'm working on it every single day. Sometimes you go through stretches where nothing clicks and all you can do is keep the right habits and trust the process.",
    lowRiskHeadline: "Player addresses poor stats honestly: 'Hard to argue — working on it every day'",
    highRiskHeadline: "CRISIS POINT: Star's stats admission reveals depth of problems — team considering emergency changes",
  },
  {
    q: "You celebrated in front of the opposition fans after scoring. Was that deliberate?",
    cat: "Celebration Drama", sport: "Soccer",
    proRewrite: "Goal celebrations are emotional — I was excited for my team and the fans who travelled to support us. I didn't go out of my way to antagonize anyone. If anyone took offense, that wasn't my intention. I'll always respect the game and everyone in the stadium.",
    lowRiskHeadline: "Player explains controversial celebration: 'Emotion not provocation — respect the game always'",
    highRiskHeadline: "DISGRACE: Player's inflammatory celebration ignites riot fears as fans demand action",
  },
];

// ─── RISK PATTERN ENGINE ─────────────────────────────────────────────────────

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
  extract: (answer: string, trigger: string) => string;
}

const RISK_PATTERNS: RiskPattern[] = [
  {
    triggers: ["ref", "referee", "refs", "officials", "official", "blind", "rigged", "cheating", "corrupt", "biased", "terrible call", "bad call", "wrong call", "no call", "robbed"],
    severity: "high",
    why: "Attacking officials publicly violates league policy, shows poor sportsmanship, and opens you up to fines and suspensions. It also shifts the narrative from the game to a controversy.",
    mediaReaction: "Sports networks will run your clip on repeat. '#RefsBlamingAlways' will trend. The story becomes about your outburst, not the game itself.",
    betterAlternative: "\"Both teams play under the same rules. We need to focus on what we can control — our own execution.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["my teammates", "they didn't", "if my team", "let me down", "poor support", "no support", "didn't help", "useless", "worst teammates"],
    severity: "high",
    why: "Publicly blaming teammates destroys locker room trust, makes you look selfish, and makes any future team reluctant to sign you. It's one of the fastest ways to end a career.",
    mediaReaction: "Headlines will read 'STAR PLAYER THROWS TEAMMATES UNDER THE BUS.' Every teammate will be asked about it. The locker room story runs for weeks.",
    betterAlternative: "\"We fall short as a team and we win as a team. I'll look at what I personally could've done better.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["coach should", "bad coaching", "wrong decision", "coach doesn't", "he doesn't know", "terrible tactics", "stupid tactics", "coach is wrong", "coaching staff failed", "mismanaged", "overrated coach"],
    severity: "high",
    why: "Criticizing your coach in the press is a career red flag. No team wants a player who goes public with internal disagreements. It signals you're uncoachable and creates a toxic dynamic.",
    mediaReaction: "Immediate calls for either the coach or you to be fired. The GM gets asked to choose sides. This feud dominates coverage for the rest of the season.",
    betterAlternative: "\"Those conversations stay internal — that's how winning teams operate. I have full confidence in our coaching staff.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["fans are wrong", "stupid fans", "fans don't understand", "ignore the fans", "fans need to", "sick of fans", "fans can", "fans should shut", "boo me", "ungrateful fans"],
    severity: "high",
    why: "Attacking your own fanbase is commercial suicide. Sponsors pay attention to fan sentiment. Clubs protect their relationship with supporters above almost everything — including players.",
    mediaReaction: "'PLAYER ATTACKS FANS' will dominate every sports outlet. Sponsors get nervous. The club is forced to release a statement. Merchandise gets boycotted.",
    betterAlternative: "\"Fans are passionate and I understand their frustration. The best response I can give them is to perform better.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["i'm the best", "no one is better", "they need me", "lucky to have me", "without me", "i'm better than", "i deserve", "not appreciated", "most talented"],
    severity: "medium",
    why: "Public arrogance creates enemies — in the locker room, with fans, and with future teams. It makes you easy to root against and invites extra media scrutiny of every imperfection.",
    mediaReaction: "Takes the spotlight off your performance and onto your ego. Opinion columns about entitlement. Former coaches and teammates get asked to comment.",
    betterAlternative: "\"I hold myself to a very high standard. My job is to earn every opportunity and let my performance do the talking.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["want out", "trade me", "don't want to be here", "request a trade", "move on", "bigger club", "better team", "leave this"],
    severity: "high",
    why: "Publicly expressing desire to leave poisons your relationship with the club, upsets supporters, and gives other teams leverage to lowball in negotiations. It turns fans against you overnight.",
    mediaReaction: "BREAKING TRANSFER NEWS banners everywhere. Agent gets called. Current team starts planning life without you. Merchandise goes on sale at a discount.",
    betterAlternative: "\"I'm focused on competing here every day. Contract and transfer conversations happen through the proper channels.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["underpaid", "not paid enough", "deserve more", "they owe me", "money isn't", "about the money", "pay me", "low offer", "disrespectful offer"],
    severity: "medium",
    why: "Discussing contract grievances publicly comes across as entitled and alienates fans who earn a fraction of athlete salaries. It shifts the narrative from sport to greed.",
    mediaReaction: "Instant fan backlash. 'Millionaire complains about not making enough' becomes the headline. Sponsors quietly begin exit conversations.",
    betterAlternative: "\"I'll let my representatives handle those conversations. My focus is on performing and helping this team win.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["hate", "disgusting", "pathetic", "i'm sick of", "furious", "absolutely done", "terrible people", "awful", "worst ever", "humiliating", "embarrassing organization"],
    severity: "medium",
    why: "Strong emotional language in press conferences is almost always clipped and taken out of context. What feels justified in the moment reads as a meltdown in the headlines.",
    mediaReaction: "The specific words get looped on every sports talk show. 'Athlete FURIOUS' becomes the story. Your actual point gets completely lost.",
    betterAlternative: "\"I'm disappointed and I'll be honest about that, but I'm going to channel that into improving rather than venting.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
  {
    triggers: ["media lies", "you guys", "fake news", "biased reporting", "agenda against me", "you're wrong", "journalists", "you don't know"],
    severity: "medium",
    why: "Attacking the media in the media is a paradox — and it never ends well for the athlete. Reporters have the microphone, the platform, and the last word. You need them more than they need you.",
    mediaReaction: "Your comments become the story. Every reporter in that room starts digging for more negative angles. You've made enemies of the people who control your public image.",
    betterAlternative: "\"I understand that's how it was reported. My focus is on what happens on the field, and I'll let my actions respond.\"",
    extract: (answer, trigger) => extractContext(answer, trigger),
  },
];

function extractContext(text: string, trigger: string): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(trigger.toLowerCase());
  if (idx === -1) return trigger;
  const start = Math.max(0, idx - 25);
  const end = Math.min(text.length, idx + trigger.length + 40);
  let snippet = text.slice(start, end).trim();
  if (start > 0) snippet = "..." + snippet;
  if (end < text.length) snippet = snippet + "...";
  return snippet;
}

function detectRiskFlags(answer: string): RiskFlag[] {
  const flags: RiskFlag[] = [];
  const lowerAnswer = answer.toLowerCase();
  const seen = new Set<string>();

  for (const pattern of RISK_PATTERNS) {
    for (const trigger of pattern.triggers) {
      if (lowerAnswer.includes(trigger) && !seen.has(pattern.why)) {
        seen.add(pattern.why);
        flags.push({
          quote: pattern.extract(answer, trigger),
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

// ─── SCORING (1–10) ──────────────────────────────────────────────────────────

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

function analyzeAnswer(q: Question, answer: string): AnalysisResult {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = answer.toLowerCase();

  const riskFlags = detectRiskFlags(answer);
  const highFlags = riskFlags.filter(f => f.severity === "high").length;
  const medFlags = riskFlags.filter(f => f.severity === "medium").length;

  // Confident phrases
  const confidentPhrases = ["focused", "committed", "proud", "confident", "determined", "ready", "trust", "believe", "working hard", "prepared", "driven", "motivated", "compete", "win", "hard work", "dedication", "grind", "accountable"];
  const proTeamPhrases = ["team", "teammates", "grateful", "opportunity", "process", "respect", "appreciate", "moving forward", "improve", "grow", "organization", "effort", "collective", "together", "support", "honor", "privileged", "fortunate"];

  const confidentCount = confidentPhrases.filter(p => lower.includes(p)).length;
  const proCount = proTeamPhrases.filter(p => lower.includes(p)).length;
  const lengthBonus = Math.min(wordCount / 15, 1.5);

  const rawConfidence = 4.5 + confidentCount * 0.6 + lengthBonus - highFlags * 0.8 - medFlags * 0.3;
  const rawPro = 4.5 + proCount * 0.6 + lengthBonus - highFlags * 1.2 - medFlags * 0.5;
  const rawRisk = 1 + highFlags * 3.2 + medFlags * 1.5 + (wordCount < 8 ? 1.5 : 0);

  const confidenceScore = Math.round(Math.min(10, Math.max(1, rawConfidence)));
  const professionalismScore = Math.round(Math.min(10, Math.max(1, rawPro)));
  const mediaRiskScore = Math.round(Math.min(10, Math.max(1, rawRisk)));

  const overallVerdict: "safe" | "caution" | "danger" =
    mediaRiskScore >= 7 ? "danger" : mediaRiskScore >= 4 ? "caution" : "safe";

  const fanReaction = generateFanReaction(overallVerdict, q.cat);

  return {
    confidenceScore,
    professionalismScore,
    mediaRiskScore,
    improvedResponse: q.proRewrite,
    fakeHeadline: mediaRiskScore >= 5 ? q.highRiskHeadline : q.lowRiskHeadline,
    fanReaction,
    confidenceFeedback: getConfidenceFeedback(confidenceScore, wordCount),
    professionalismFeedback: getProfessionalismFeedback(professionalismScore, riskFlags),
    mediaRiskFeedback: getMediaRiskFeedback(mediaRiskScore, riskFlags),
    riskFlags,
    overallVerdict,
  };
}

function getConfidenceFeedback(score: number, wordCount: number) {
  if (wordCount < 10) return "Very short answer — reporters will press for more. Give them enough to fill a story or they'll fill it themselves.";
  if (score >= 8) return "Confident and assertive delivery. Your answer projects genuine self-belief and decisiveness — exactly what sponsors and coaches want to see.";
  if (score >= 6) return "Solid confidence level. A few more decisive statements and forward-looking language would push this to elite level.";
  if (score >= 4) return "Somewhat hesitant tone. Avoid qualifiers like 'I think,' 'maybe,' or 'I guess.' Commit fully to your statements.";
  return "Lacks conviction. This answer sounds uncertain and defensive — which media will amplify. Reframe around what you ARE doing, not what you're struggling with.";
}

function getProfessionalismFeedback(score: number, flags: RiskFlag[]) {
  if (flags.some(f => f.severity === "high")) return "Contains statements that are career-damaging if left on record. Professionalism requires keeping internal conflicts internal. See Risk Flags below.";
  if (score >= 8) return "Professional, team-first, and sponsor-friendly. This answer represents you as a leader others want to follow.";
  if (score >= 6) return "Mostly professional. Adding more team-oriented language and gratitude would elevate this significantly.";
  if (score >= 4) return "Some professional elements, but the tone is reactive rather than leadership-oriented. Reframe around accountability and forward focus.";
  return "This answer sounds like a complaint or an attack. Professional athletes redirect — they don't vent publicly.";
}

function getMediaRiskFeedback(score: number, flags: RiskFlag[]) {
  if (score <= 2) return "Clean — this answer is media-safe. No controversial material for outlets to clip and sensationalize.";
  if (score <= 4) return "Low risk. A mostly safe answer with minor phrases that could be taken out of context by aggressive outlets.";
  if (score <= 6) return "Moderate risk. Several phrases here are clip-worthy. Tabloids and hot-take shows will find what they're looking for.";
  if (score <= 8) return "High risk. This answer contains material that will be run on sports shows tonight. Expect this to be the story.";
  return "Extreme risk. This answer will dominate the news cycle. Your team's PR department will be working through the night.";
}

function generateFanReaction(verdict: "safe" | "caution" | "danger", cat: string) {
  if (verdict === "safe") {
    return "💬 Fan reactions: \"Class act.\" / \"That's why he's a leader.\" / \"Exactly what you want to hear from your captain.\" / \"Handled that perfectly — respect.\"";
  }
  if (verdict === "caution") {
    return "💬 Fan reactions: \"Bit shaky but okay I guess.\" / \"He said what everyone was thinking but maybe shouldn't have.\" / \"Controversial but I get it.\" / \"Going to be a long week on social media.\"";
  }
  return "💬 Fan reactions: \"HE NEEDS TO GO.\" / \"Did he really just say that??\" / \"Trade him IMMEDIATELY.\" / \"That presser will follow him for the rest of his career.\" / \"Our sponsors must be sweating right now.\"";
}

function getRandomQuestion() {
  return QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
}

// ─── SCORE COLOR ─────────────────────────────────────────────────────────────

function scoreColor(score: number, isRisk = false) {
  if (isRisk) {
    if (score <= 3) return "#22c55e";
    if (score <= 6) return "#f59e0b";
    return "#ef4444";
  }
  if (score >= 7) return "#22c55e";
  if (score >= 5) return "#f59e0b";
  return "#ef4444";
}

function scoreLabel(score: number, isRisk = false) {
  if (isRisk) {
    if (score <= 2) return "Safe";
    if (score <= 4) return "Low";
    if (score <= 6) return "Moderate";
    if (score <= 8) return "High";
    return "Extreme";
  }
  if (score >= 9) return "Elite";
  if (score >= 7) return "Strong";
  if (score >= 5) return "Average";
  if (score >= 3) return "Weak";
  return "Poor";
}

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function ScoreRow({
  label, score, feedback, isRisk = false
}: { label: string; score: number; feedback: string; isRisk?: boolean }) {
  const color = scoreColor(score, isRisk);
  const label2 = scoreLabel(score, isRisk);
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: color + "22", color }}>{label2}</span>
          <span className="font-display text-2xl" style={{ color }}>
            {score}<span className="text-xs text-muted-foreground font-sans font-normal">/10</span>
          </span>
        </div>
      </div>
      <div className="score-bar mb-2">
        <div className="score-bar-fill" style={{ width: `${score * 10}%`, background: color }} />
      </div>
      <p className="text-muted-foreground text-xs leading-relaxed">{feedback}</p>
    </div>
  );
}

function RiskFlagCard({ flag, index }: { flag: RiskFlag; index: number }) {
  const severityColors = {
    low: { bg: "rgba(234,179,8,0.08)", border: "rgba(234,179,8,0.25)", label: "LOW RISK", text: "#eab308" },
    medium: { bg: "rgba(249,115,22,0.08)", border: "rgba(249,115,22,0.25)", label: "MEDIUM RISK", text: "#f97316" },
    high: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.25)", label: "HIGH RISK", text: "#ef4444" },
  };
  const c = severityColors[flag.severity];

  return (
    <div className="rounded-xl p-5 space-y-4" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white" style={{ background: c.text }}>
          {index + 1}
        </span>
        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: c.text }}>{c.label}</span>
      </div>

      <div className="bg-background/60 rounded-lg p-3.5 border border-white/5">
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">You said:</p>
        <p className="text-sm font-semibold text-foreground">"{flag.quote}"</p>
      </div>

      <div>
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Why it's risky</p>
        <p className="text-xs text-foreground/80 leading-relaxed">{flag.why}</p>
      </div>

      <div>
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">How media will react</p>
        <p className="text-xs text-foreground/80 leading-relaxed">{flag.mediaReaction}</p>
      </div>

      <div className="rounded-lg p-3.5" style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
        <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "#22c55e" }}>What to say instead</p>
        <p className="text-xs text-foreground/80 leading-relaxed italic">{flag.betterAlternative}</p>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function InterviewPage() {
  const [, setLocation] = useLocation();
  const [question, setQuestion] = useState<Question>(getRandomQuestion);
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;

  const handleSubmit = () => {
    if (answer.trim().length < 3) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      setResults(analyzeAnswer(question, answer));
      setIsAnalyzing(false);
    }, 1600);
  };

  const handleNext = () => {
    setQuestion(getRandomQuestion());
    setAnswer("");
    setResults(null);
  };

  const verdictConfig = results ? {
    safe:    { label: "MEDIA SAFE", color: "#22c55e", bg: "rgba(34,197,94,0.08)", border: "rgba(34,197,94,0.25)", icon: "✅" },
    caution: { label: "USE WITH CAUTION", color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.25)", icon: "⚠️" },
    danger:  { label: "DO NOT GO ON RECORD", color: "#ef4444", bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.25)", icon: "🚨" },
  }[results.overallVerdict] : null;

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
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground text-xs hidden sm:block font-medium">
              {QUESTIONS.length} questions across {[...new Set(QUESTIONS.map(q => q.sport))].length} sports
            </span>
            <div className="flex items-center gap-2 bg-[#f54e00]/10 border border-[#f54e00]/25 text-[#f54e00] text-[11px] font-bold px-3.5 py-1.5 rounded-full tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f54e00] live-dot" />
              Live Session
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">

        {/* ── Question Card ── */}
        <div className="card-base p-7 anim-fade-up">
          <div className="flex items-center gap-2 mb-5">
            <span className="bg-[#f54e00] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">{question.cat}</span>
            <span className="bg-secondary text-muted-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">{question.sport}</span>
            <button
              onClick={handleNext}
              className="ml-auto text-muted-foreground hover:text-foreground text-xs font-semibold transition-colors flex items-center gap-1"
            >
              ↻ New Question
            </button>
          </div>
          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center text-lg flex-shrink-0">🎤</div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">Reporter</p>
              <p className="text-base md:text-lg font-semibold leading-relaxed">{question.q}</p>
            </div>
          </div>
        </div>

        {/* ── Answer Box ── */}
        <div className="card-base p-7 anim-fade-up d1">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-[#f54e00]/12 border border-[#f54e00]/25 flex items-center justify-center text-lg flex-shrink-0">🏆</div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Your Response</p>
              <p className="text-xs text-muted-foreground">Answer exactly as you would in a real press conference</p>
            </div>
          </div>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here... be honest. The system will detect everything."
            className="w-full bg-background border border-border rounded-xl p-4 text-foreground placeholder:text-muted-foreground/40 resize-none focus:outline-none focus:border-[#f54e00]/50 focus:shadow-[0_0_0_3px_rgba(245,78,0,0.08)] transition-all text-sm leading-relaxed min-h-[130px]"
            disabled={isAnalyzing || !!results}
          />

          <div className="flex items-center justify-between mt-4">
            <span className="text-muted-foreground text-xs font-medium">
              {wordCount} {wordCount === 1 ? "word" : "words"}
              {wordCount < 10 && wordCount > 0 && <span className="text-yellow-500 ml-2">— try to say more</span>}
            </span>
            {!results && (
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
        {results && verdictConfig && (
          <div className="space-y-5 anim-fade-up">

            {/* Verdict Banner */}
            <div className="rounded-xl px-6 py-4 flex items-center gap-4" style={{ background: verdictConfig.bg, border: `1px solid ${verdictConfig.border}` }}>
              <span className="text-2xl">{verdictConfig.icon}</span>
              <div>
                <p className="font-black text-sm tracking-widest uppercase" style={{ color: verdictConfig.color }}>{verdictConfig.label}</p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  {results.overallVerdict === "safe" && "This answer can go on record. Clean and professional."}
                  {results.overallVerdict === "caution" && "Revise before a major press conference. Moderate risk detected."}
                  {results.overallVerdict === "danger" && "Do not say this publicly. High risk of becoming the lead story."}
                </p>
              </div>
              {results.riskFlags.length > 0 && (
                <div className="ml-auto text-right">
                  <p className="font-black text-lg" style={{ color: verdictConfig.color }}>{results.riskFlags.length}</p>
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Risk Flag{results.riskFlags.length > 1 ? "s" : ""}</p>
                </div>
              )}
            </div>

            {/* Scores */}
            <div className="card-base p-7">
              <div className="flex items-center gap-3 mb-7">
                <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center">📊</div>
                <div>
                  <h2 className="font-display text-xl">Media Analysis Scores</h2>
                  <p className="text-muted-foreground text-xs">Scored on a 1–10 scale</p>
                </div>
              </div>
              <div className="space-y-7">
                <ScoreRow label="Confidence" score={results.confidenceScore} feedback={results.confidenceFeedback} />
                <ScoreRow label="Professionalism" score={results.professionalismScore} feedback={results.professionalismFeedback} />
                <ScoreRow label="Media Risk" score={results.mediaRiskScore} feedback={results.mediaRiskFeedback} isRisk />
              </div>
            </div>

            {/* Risk Flags */}
            {results.riskFlags.length > 0 && (
              <div className="card-base p-7">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center">🚩</div>
                  <div>
                    <h2 className="font-display text-xl">Risk Flags Detected</h2>
                    <p className="text-muted-foreground text-xs">{results.riskFlags.length} issue{results.riskFlags.length > 1 ? "s" : ""} that could make news</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {results.riskFlags.map((flag, i) => (
                    <RiskFlagCard key={i} flag={flag} index={i} />
                  ))}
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
                <p className="text-sm text-foreground/80 leading-relaxed">{results.fanReaction}</p>
              </div>
            </div>

            {/* Pro Response */}
            <div className="card-base p-7" style={{ borderColor: "rgba(245,78,0,0.25)" }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(245,78,0,0.12)", border: "1px solid rgba(245,78,0,0.25)" }}>✨</div>
                <div>
                  <h2 className="font-display text-xl">Pro-Level Response</h2>
                  <p className="text-muted-foreground text-xs">How a media-trained athlete would answer this exact question</p>
                </div>
              </div>
              <div className="bg-background border border-border/60 rounded-xl p-5">
                <p className="text-sm text-foreground/85 leading-relaxed italic">"{results.improvedResponse}"</p>
              </div>
            </div>

            {/* Headline */}
            <div className="card-base p-7" style={{ borderColor: "rgba(239,68,68,0.2)" }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center">📰</div>
                <div>
                  <h2 className="font-display text-xl">Media Coverage Simulation</h2>
                  <p className="text-muted-foreground text-xs">The headline your answer would generate right now</p>
                </div>
              </div>
              <div className="bg-background border border-border/60 rounded-xl p-5">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">SPORTS INSIDER — BREAKING</p>
                <p className="font-black text-base md:text-lg leading-snug">{results.fakeHeadline}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1 pb-10">
              <button onClick={handleNext} className="btn-primary flex-1 py-4 text-base">
                Next Question →
              </button>
              <button onClick={() => setLocation("/")} className="btn-outline py-4 px-8 text-sm">
                Home
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
