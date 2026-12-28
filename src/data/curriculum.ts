import type { Goal, Level, NavTab, WeakArea } from '../types';

export const GOALS: { id: Goal; label: string; desc: string }[] = [
  { id: 'confidence', label: 'Speak with Confidence', desc: 'Sound calm, steady, and assured in meetings and groups.' },
  { id: 'interviews', label: 'Ace Job Interviews', desc: 'Give crisp, structured answers without rambling.' },
  { id: 'clarity', label: 'Improve Clarity & Pace', desc: 'Cut filler words and articulate every point clearly.' },
  { id: 'everyday', label: 'Better Everyday Conversations', desc: 'Handle small talk, boundaries, and disagreements smoothly.' },
  { id: 'leadership', label: 'Lead & Persuade', desc: 'Inspire teams, pitch ideas, and summarize key takeaways.' },
];

export const CHALLENGE_TOPICS: { topic: string; category: string; hint: string }[] = [
  { topic: 'Describe a small habit that noticeably improved your daily life, and explain why it works.', category: 'Reflection', hint: 'Point → Reason → Example → Point' },
  { topic: 'If you could teach one practical skill to everyone in the world, what would it be and why?', category: 'Persuasion', hint: 'Start with the skill, give 2 concrete benefits.' },
  { topic: 'Tell the story of a time you changed your mind about something important.', category: 'Storytelling', hint: 'Set the scene → turning point → what you learned.' },
  { topic: 'Explain your favorite tool, app, or book to someone who has never heard of it.', category: 'Clarity', hint: 'Avoid jargon; use a simple everyday analogy.' },
  { topic: 'What makes a great listener? Share one example from your own experience.', category: 'Communication', hint: 'Contrast good listening vs. distracted listening.' },
  { topic: 'Should remote work be the default for office jobs? Argue one side clearly.', category: 'Opinion', hint: 'State your stance in the first 10 seconds.' },
  { topic: 'Describe a challenge you faced recently and the first step you took to solve it.', category: 'Problem Solving', hint: 'Focus on action and outcome.' },
  { topic: 'What is one piece of advice you wish you had heard five years ago?', category: 'Reflection', hint: 'Give a specific moment where it would have helped.' },
  { topic: 'Pitch a 1-minute idea for a community event in your neighborhood.', category: 'Pitch', hint: 'Who is it for, what happens, why come?' },
  { topic: 'Explain why a hobby you enjoy is worth trying, even for busy people.', category: 'Persuasion', hint: 'Address the "no time" objection directly.' },
  { topic: 'Describe a meal or place that reminds you of home.', category: 'Descriptive', hint: 'Use sensory details: sound, taste, atmosphere.' },
  { topic: 'How do you handle a busy day when everything feels urgent?', category: 'Workplace', hint: 'Walk through 2-3 clear steps.' },
];

export interface DrillItem {
  id: string;
  title: string;
  category: 'pause' | 'reading' | 'twisters' | 'prep' | 'vocab' | 'listen' | 'posture';
  level: Level;
  durationMin: number;
  summary: string;
  prompt: string;
  tip: string;
  audioScript?: string; // for listen & summarize (spoken via TTS + captions)
  selfCheckItems: string[];
}

export const DRILLS: DrillItem[] = [
  {
    id: 'drill-pause',
    title: 'Pause Instead of "Um"',
    category: 'pause',
    level: 'beginner',
    durationMin: 3,
    summary: 'Train yourself to take a silent 1-second breath between thoughts instead of using filler words.',
    prompt: 'Answer out loud: "Walk me through your typical morning routine, pausing silently for 1 full second after each sentence."',
    tip: 'Silence feels longer to you than to your listener — to them, it sounds confident.',
    selfCheckItems: [
      'I paused silently instead of saying "um" or "uh"',
      'I finished each sentence with a downward, steady tone',
    ],
  },
  {
    id: 'drill-reading',
    title: 'Reading Aloud with Expression',
    category: 'reading',
    level: 'beginner',
    durationMin: 3,
    summary: 'Read a short passage aloud, emphasizing key words and honoring punctuation.',
    prompt: 'Read aloud slowly and clearly: "Great communication is not about speaking louder or faster. It is about making your listener feel understood. When you slow down on your key point, people lean in and remember what you said."',
    tip: 'Pause for a beat at every period and stress the boldest words ("not", "understood", "slow down").',
    selfCheckItems: [
      'I paused at every comma and period',
      'I varied my pitch and volume on key words',
    ],
  },
  {
    id: 'drill-twisters',
    title: 'Crisp Articulation & Tongue Twisters',
    category: 'twisters',
    level: 'beginner',
    durationMin: 2,
    summary: 'Sharpen consonant endings and mouth clarity with 3 progressive tongue twisters.',
    prompt: 'Say each 3 times clearly (speed up only if crystal clear): 1) "Red leather, yellow leather." 2) "Unique New York, you know you need unique New York." 3) "Specific statistics require crisp speech."',
    tip: 'Over-articulate the final T, D, K, and P sounds.',
    selfCheckItems: [
      'I pronounced word endings clearly without slurring',
      'I kept a steady rhythm rather than rushing',
    ],
  },
  {
    id: 'drill-prep',
    title: 'Point → Reason → Example → Point (PREP)',
    category: 'prep',
    level: 'intermediate',
    durationMin: 4,
    summary: 'Structure impromptu answers in 45–60 seconds so you never ramble.',
    prompt: 'Use PREP to answer: "What is the best way to learn a new skill?" (Point: state your view. Reason: why it works. Example: a real story. Point: restate your takeaway.)',
    tip: 'Say "For example..." out loud to signal your transition.',
    selfCheckItems: [
      'I stated my main point in the first sentence',
      'I included one concrete example',
      'I closed by restating my main point',
    ],
  },
  {
    id: 'drill-vocab',
    title: 'New Words in Action',
    category: 'vocab',
    level: 'intermediate',
    durationMin: 3,
    summary: 'Use 3 high-impact everyday words naturally in a short 45-second response.',
    prompt: 'Speak about a recent project or goal using these 3 words naturally: "clarify", "momentum", and "trade-off".',
    tip: 'Anchor each word to a real detail so it sounds natural, not rehearsed.',
    selfCheckItems: [
      'I used all 3 target words naturally in context',
      'My sentences stayed concise and easy to follow',
    ],
  },
  {
    id: 'drill-listen',
    title: 'Listen & Summarize',
    category: 'listen',
    level: 'intermediate',
    durationMin: 4,
    summary: 'Listen to a short spoken briefing (with live captions) and summarize the 2 key points in your own words.',
    prompt: 'Press "Play Audio" (or read the captions), then summarize the speaker’s main message and next step in 30 seconds.',
    audioScript: 'Hi team, quick update on Friday’s launch. Our mobile checkout is now 40 percent faster, which should reduce drop-offs. However, the help-center FAQ still needs two screenshots before we announce it publicly. Please send those by Thursday at 3 PM so marketing can schedule the post.',
    tip: 'Capture the core update + the deadline without repeating word-for-word.',
    selfCheckItems: [
      'I captured the main update (faster checkout)',
      'I included the action item and deadline (FAQ screenshots by Thursday 3 PM)',
    ],
  },
  {
    id: 'drill-posture',
    title: 'Eye Contact & Posture Mirror',
    category: 'posture',
    level: 'advanced',
    durationMin: 3,
    summary: 'Practice open posture, relaxed shoulders, and steady camera/eye contact using an optional local camera mirror.',
    prompt: 'Introduce yourself and what you are working on this week for 45 seconds while keeping your shoulders relaxed and looking at the lens.',
    tip: 'Keep your chin level and nod naturally at the end of key points. Video stays 100% on your device and is never recorded or uploaded.',
    selfCheckItems: [
      'My shoulders stayed relaxed and open',
      'I looked steadily at the camera lens / listener',
      'My hand gestures stayed natural and visible',
    ],
  },
];

export interface RoleplayScenario {
  id: string;
  title: string;
  level: Level;
  badge: string;
  context: string;
  partnerLines: string[];
  goal: string;
  selfCheckItems: string[];
}

export const ROLEPLAYS: RoleplayScenario[] = [
  {
    id: 'rp-interview',
    title: 'Job Interview: Tell Me About a Challenge',
    level: 'beginner',
    badge: 'Career',
    context: 'You are interviewing for a role you want. The interviewer asks how you handle setbacks.',
    partnerLines: [
      'Thanks for coming in! To start, tell me about a time something didn’t go as planned and how you handled it.',
      'That’s helpful context. Looking back, what would you do differently next time?',
    ],
    goal: 'Use Situation → Action → Result in under 90 seconds.',
    selfCheckItems: [
      'I stayed calm and owned my part clearly',
      'I highlighted the concrete result or lesson',
    ],
  },
  {
    id: 'rp-smalltalk',
    title: 'Warm Small Talk at an Event',
    level: 'beginner',
    badge: 'Social',
    context: 'You are at a workshop coffee break and want to start a friendly conversation.',
    partnerLines: [
      'Hey! Pretty interesting session so far, right? What brought you to this event today?',
      'Oh nice! Have you been working on anything exciting lately?',
    ],
    goal: 'Answer warmly and ask an open follow-up question back.',
    selfCheckItems: [
      'I gave a friendly, specific answer (not just "good")',
      'I asked an open-ended question to keep the conversation flowing',
    ],
  },
  {
    id: 'rp-saying-no',
    title: 'Saying No Politely & Firmly',
    level: 'intermediate',
    badge: 'Boundaries',
    context: 'A colleague asks you to take on an urgent extra task when your plate is already full.',
    partnerLines: [
      'Hey, I know you’re busy, but could you possibly take over the client deck for tomorrow morning?',
      'I really appreciate it — what if you just do the first half?',
    ],
    goal: 'Decline clearly without over-apologizing, and offer a realistic alternative.',
    selfCheckItems: [
      'I stated "no" or my capacity limit clearly',
      'I kept a respectful, collaborative tone',
    ],
  },
  {
    id: 'rp-conflict',
    title: 'Resolving a Team Disagreement',
    level: 'advanced',
    badge: 'Leadership',
    context: 'A teammate disagrees with your proposal and sounded frustrated in the meeting.',
    partnerLines: [
      'I honestly don’t think your timeline is realistic — we’re going to burn out if we ship this Friday.',
      'Okay, I hear you. What would a realistic middle ground look like?',
    ],
    goal: 'Acknowledge their concern first, align on the shared goal, and propose a concrete compromise.',
    selfCheckItems: [
      'I validated their concern before defending my view',
      'I proposed a specific, constructive next step',
    ],
  },
];

export interface GameItem {
  id: string;
  kind: 'taboo' | 'story30' | 'rephrase';
  title: string;
  level: Level;
  description: string;
  rounds: {
    prompt: string;
    forbidden?: string[];
    bluntSentence?: string;
    exampleHint: string;
  }[];
}

export const GAMES: GameItem[] = [
  {
    id: 'game-taboo',
    kind: 'taboo',
    title: 'Explain It Without Saying It',
    level: 'beginner',
    description: 'Describe the target word clearly in 30 seconds without using the forbidden words.',
    rounds: [
      { prompt: 'Target Word: COFFEE', forbidden: ['drink', 'morning', 'caffeine', 'cup', 'beans'], exampleHint: 'Think: "A hot roasted beverage people brew to wake up..."' },
      { prompt: 'Target Word: UMBRELLA', forbidden: ['rain', 'wet', 'water', 'open', 'sky'], exampleHint: 'Think: "A folding portable canopy you hold over your head..."' },
      { prompt: 'Target Word: DEADLINE', forbidden: ['time', 'late', 'due', 'finish', 'date'], exampleHint: 'Think: "The final boundary when a project must be handed in..."' },
    ],
  },
  {
    id: 'game-story30',
    kind: 'story30',
    title: '30-Second Story Sprint',
    level: 'intermediate',
    description: 'Tell a complete mini-story (beginning, twist, ending) in just 30 seconds.',
    rounds: [
      { prompt: 'Topic: A missed train or bus that led to a surprise.', exampleHint: 'Hook → what went wrong → unexpected silver lining.' },
      { prompt: 'Topic: Cooking something that turned out completely different than planned.', exampleHint: 'Goal → kitchen chaos → final taste test.' },
      { prompt: 'Topic: Finding an old item you forgot you owned.', exampleHint: 'Where you found it → memory → what you did with it.' },
    ],
  },
  {
    id: 'game-rephrase',
    kind: 'rephrase',
    title: 'Rephrase Politely',
    level: 'intermediate',
    description: 'Turn a blunt or tense message into clear, respectful, diplomatic speech.',
    rounds: [
      { prompt: 'Rephrase this constructively:', bluntSentence: '"Your report is confusing and full of mistakes."', exampleHint: 'Try: "Thanks for putting this together — could we clarify two sections so the numbers match?"' },
      { prompt: 'Rephrase this constructively:', bluntSentence: '"You’re always interrupting me in meetings."', exampleHint: 'Try: "I’d love to finish this thought first, and then I’m eager to hear your take."' },
      { prompt: 'Rephrase this constructively:', bluntSentence: '"That idea will never work."', exampleHint: 'Try: "I like the goal here; my main concern is X — how could we handle that?"' },
    ],
  },
];

export interface LessonItem {
  id: string;
  pillar: 'listening' | 'clarity' | 'confidence' | 'body-language';
  title: string;
  level: Level;
  readMinutes: number;
  summary: string;
  keyPoints: string[];
  tryItNow: string;
}

export const LESSONS: LessonItem[] = [
  {
    id: 'lesson-listening-1',
    pillar: 'listening',
    title: 'Active Listening: Echo & Clarify',
    level: 'beginner',
    readMinutes: 3,
    summary: 'People trust speakers who make them feel heard first.',
    keyPoints: [
      'Wait 1 full second after the other person finishes before replying.',
      'Paraphrase their core point in 1 sentence ("So what I’m hearing is...").',
      'Ask one curious follow-up question instead of jumping straight to your own story.',
    ],
    tryItNow: 'In your next conversation today, summarize the other person’s point before sharing yours.',
  },
  {
    id: 'lesson-clarity-1',
    pillar: 'clarity',
    title: 'Lead With the Headline',
    level: 'beginner',
    readMinutes: 3,
    summary: 'Give your conclusion first, then the supporting details.',
    keyPoints: [
      'Listeners tune out when they don’t know where a story is heading.',
      'Start with a 1-sentence headline: "My recommendation is X because of Y."',
      'Keep sentences under 20 words when explaining complex ideas.',
    ],
    tryItNow: 'Practice answering "How was your week?" with a 1-sentence headline first.',
  },
  {
    id: 'lesson-confidence-1',
    pillar: 'confidence',
    title: 'Own the Silence (Drop Filler Words)',
    level: 'intermediate',
    readMinutes: 4,
    summary: 'Replace "um", "like", and "uh" with calm, deliberate pauses.',
    keyPoints: [
      'Fillers happen when your mouth moves faster than your next thought.',
      'Inhale quietly through your nose for 1 second whenever you feel an "um" coming.',
      'Pauses give your listener time to absorb what you just said.',
    ],
    tryItNow: 'Do the "Pause Instead of Um" drill for 3 minutes.',
  },
  {
    id: 'lesson-body-1',
    pillar: 'body-language',
    title: 'Grounded Posture & Eye Contact',
    level: 'advanced',
    readMinutes: 4,
    summary: 'Your posture shapes both how others perceive you and how steady your voice sounds.',
    keyPoints: [
      'Plant both feet or sit tall with uncrossed shoulders so your breath flows deeply.',
      'On video calls, look at the camera lens when delivering your key point.',
      'Use open-palm gestures around chest height to reinforce clarity.',
    ],
    tryItNow: 'Open the Eye Contact & Posture Mirror drill for 45 seconds.',
  },
];

export interface DailyPlanStep {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  tab: NavTab;
  itemId?: string;
}

export function buildDailyPlan(weakAreas: WeakArea[], dailyMinutes: number): DailyPlanStep[] {
  const steps: DailyPlanStep[] = [];

  if (weakAreas.includes('fillers')) {
    steps.push({
      id: 'drill-pause',
      title: 'Pause Instead of "Um"',
      subtitle: 'Targeted drill for filler-word control',
      minutes: 3,
      tab: 'drills',
      itemId: 'drill-pause',
    });
  } else if (weakAreas.includes('structure')) {
    steps.push({
      id: 'drill-prep',
      title: 'PREP Structured Answer',
      subtitle: 'Point → Reason → Example → Point',
      minutes: 3,
      tab: 'drills',
      itemId: 'drill-prep',
    });
  } else {
    steps.push({
      id: 'drill-reading',
      title: 'Reading Aloud with Expression',
      subtitle: 'Warm up pacing and vocal clarity',
      minutes: 3,
      tab: 'drills',
      itemId: 'drill-reading',
    });
  }

  steps.push({
    id: 'daily-challenge',
    title: 'Daily 2-Minute Speaking Challenge',
    subtitle: 'Random topic + WPM & filler analysis',
    minutes: 2,
    tab: 'challenge',
  });

  if (dailyMinutes >= 10) {
    steps.push({
      id: weakAreas.includes('listening') ? 'drill-listen' : 'rp-smalltalk',
      title: weakAreas.includes('listening') ? 'Listen & Summarize Drill' : 'Roleplay: Small Talk or Interview',
      subtitle: weakAreas.includes('listening') ? 'Practice summarizing spoken updates' : 'Interactive real-world scenario',
      minutes: 5,
      tab: weakAreas.includes('listening') ? 'drills' : 'roleplays',
    });
  }

  return steps;
}
