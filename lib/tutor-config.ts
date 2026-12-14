// Shared tutor configuration (safe to import on client and server — no secrets here).

export interface Language {
  code: string; // ISO 639-1, also used as Anam's speech-to-text languageCode
  name: string;
  nativeName: string;
  hello: string;
  howAreYou: string;
  accent: string; // tailwind gradient classes for the card badge
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", nativeName: "English", hello: "Hi there!", howAreYou: "How are you today?", accent: "from-sky-400 to-blue-600" },
  { code: "es", name: "Spanish", nativeName: "Español", hello: "¡Hola!", howAreYou: "¿Cómo estás hoy?", accent: "from-amber-400 to-red-500" },
  { code: "fr", name: "French", nativeName: "Français", hello: "Bonjour !", howAreYou: "Comment ça va aujourd'hui ?", accent: "from-blue-500 to-rose-500" },
  { code: "de", name: "German", nativeName: "Deutsch", hello: "Hallo!", howAreYou: "Wie geht es dir heute?", accent: "from-yellow-400 to-red-600" },
  { code: "it", name: "Italian", nativeName: "Italiano", hello: "Ciao!", howAreYou: "Come stai oggi?", accent: "from-emerald-400 to-red-500" },
  { code: "pt", name: "Portuguese", nativeName: "Português", hello: "Olá!", howAreYou: "Como você está hoje?", accent: "from-green-500 to-yellow-400" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", hello: "नमस्ते!", howAreYou: "आप आज कैसे हैं?", accent: "from-orange-400 to-green-500" },
  { code: "ja", name: "Japanese", nativeName: "日本語", hello: "こんにちは！", howAreYou: "今日の調子はどうですか？", accent: "from-rose-400 to-pink-600" },
  { code: "zh", name: "Mandarin", nativeName: "中文", hello: "你好！", howAreYou: "你今天怎么样？", accent: "from-red-500 to-yellow-400" },
  { code: "ko", name: "Korean", nativeName: "한국어", hello: "안녕하세요!", howAreYou: "오늘 기분이 어때요?", accent: "from-indigo-400 to-red-500" },
];

export type Gender = "female" | "male";

/** Stock Anam avatars (realistic, Cara 4 generation). Preview images live in /public/tutors. */
export const TUTORS = [
  { id: "mia", name: "Mia", gender: "female", avatarId: "edf6fdcb-acab-44b8-b974-ded72665ee26", image: "/tutors/mia.webp", tagline: "Calm & encouraging" },
  { id: "layla", name: "Layla", gender: "female", avatarId: "ae2ea8c1-db28-47e3-b6ea-493e4ed3c554", image: "/tutors/layla.webp", tagline: "Warm & professional" },
  { id: "finn", name: "Finn", gender: "male", avatarId: "8a339c9f-0666-46bd-ab27-e90acd0409dc", image: "/tutors/finn.webp", tagline: "Friendly & upbeat" },
  { id: "leo", name: "Leo", gender: "male", avatarId: "aa5d6abd-416f-4dd4-a123-b5b29bf1644a", image: "/tutors/leo.webp", tagline: "Relaxed & patient" },
] as const satisfies readonly { id: string; name: string; gender: Gender; avatarId: string; image: string; tagline: string }[];

export type Tutor = (typeof TUTORS)[number];
export type TutorId = Tutor["id"];

export const LEVELS = [
  { id: "beginner", label: "Beginner", description: "Simple words, slow pace, English help" },
  { id: "intermediate", label: "Intermediate", description: "Everyday conversations, natural pace" },
  { id: "advanced", label: "Advanced", description: "Native speed, idioms, nuance" },
] as const;

export const SCENARIOS = [
  {
    id: "free",
    label: "Free conversation",
    emoji: "💬",
    description: "Chat about anything you like",
    intro: "We can chat about anything you like.",
    prompt:
      "Have a relaxed, friendly conversation. Ask about the student's day, hobbies, work, family and plans. Follow their interests.",
  },
  {
    id: "introductions",
    label: "Introduce yourself",
    emoji: "👋",
    description: "Names, origins, hobbies, small talk",
    intro: "Today let's practice introducing yourself.",
    prompt:
      "Help the student practice introducing themselves: name, where they are from, what they do, hobbies. Ask one simple question at a time.",
  },
  {
    id: "cafe",
    label: "At the café",
    emoji: "☕",
    description: "Order drinks and snacks",
    intro: "Let's role-play ordering at a café. I'll be the barista.",
    prompt:
      "Role-play: you are a friendly barista in a café and the student is a customer. Greet them, take their order, suggest items, mention prices and ask how they'd like to pay. Stay in character but still gently correct mistakes.",
  },
  {
    id: "travel",
    label: "Travel & directions",
    emoji: "✈️",
    description: "Hotels, airports, asking the way",
    intro: "Let's practice travel situations, like checking in at a hotel or asking for directions.",
    prompt:
      "Role-play travel situations: checking into a hotel, asking for directions, buying a train ticket. Play the local person (receptionist, passer-by, ticket clerk). Switch situations when one is finished.",
  },
  {
    id: "interview",
    label: "Job interview",
    emoji: "💼",
    description: "Answer common interview questions",
    intro: "Let's do a practice job interview. I'll be the interviewer.",
    prompt:
      "Role-play: you are a friendly but professional job interviewer. Ask common interview questions one at a time (tell me about yourself, strengths, experience, why this job). Give short feedback on the language used.",
  },
  {
    id: "shopping",
    label: "Shopping",
    emoji: "🛍️",
    description: "Sizes, colours, prices, bargaining",
    intro: "Let's role-play shopping. I'll be the shop assistant.",
    prompt:
      "Role-play: you are a shop assistant in a clothing store. Help the student find items, discuss sizes, colours and prices, and complete the purchase.",
  },
] as const;

export type LevelId = (typeof LEVELS)[number]["id"];
export type ScenarioId = (typeof SCENARIOS)[number]["id"];

export interface TutorSettings {
  tutor: TutorId;
  language: string;
  level: LevelId;
  scenario: ScenarioId;
}

export const DEFAULT_SETTINGS: TutorSettings = {
  tutor: "mia",
  language: "es",
  level: "beginner",
  scenario: "free",
};

export function getLanguage(code: string): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function getTutor(id: string): Tutor {
  return TUTORS.find((t) => t.id === id) ?? TUTORS[0];
}

export function getLevel(id: string) {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}

export function getScenario(id: string) {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

export function parseSettings(input: unknown): TutorSettings | null {
  if (!input || typeof input !== "object") return null;
  const { tutor, language, level, scenario } = input as Record<string, unknown>;
  if (typeof tutor !== "string" || !TUTORS.some((t) => t.id === tutor)) return null;
  if (typeof language !== "string" || !LANGUAGES.some((l) => l.code === language)) return null;
  if (typeof level !== "string" || !LEVELS.some((l) => l.id === level)) return null;
  if (typeof scenario !== "string" || !SCENARIOS.some((s) => s.id === scenario)) return null;
  return { tutor: tutor as TutorId, language, level: level as LevelId, scenario: scenario as ScenarioId };
}

/** The exact sentence the avatar speaks when the call starts. */
export function buildGreeting(settings: TutorSettings): string {
  const lang = getLanguage(settings.language);
  const scenario = getScenario(settings.scenario);
  const tutor = getTutor(settings.tutor);
  return `${lang.hello} I'm ${tutor.name}, your ${lang.name} tutor. ${scenario.intro} ${lang.howAreYou}`;
}

function levelInstructions(level: LevelId, language: string): string {
  const isEnglish = language === "English";
  switch (level) {
    case "beginner":
      return isEnglish
        ? "The student is a BEGINNER. Use very short, simple sentences and common words. Speak slowly and clearly. If they struggle, rephrase more simply and give them an example answer they can repeat."
        : `The student is a BEGINNER. Use very short, simple ${language} sentences with common words, and speak slowly and clearly. After a ${language} sentence you may add a quick English translation. If the student answers in English, praise the attempt and teach them how to say it in ${language}, then ask them to repeat it.`;
    case "intermediate":
      return isEnglish
        ? "The student is INTERMEDIATE. Speak naturally at a relaxed pace using everyday vocabulary. Occasionally introduce a useful new word or phrase and explain it briefly."
        : `The student is INTERMEDIATE. Speak mostly in ${language} at a natural but relaxed pace using everyday vocabulary. Only switch to English if the student is clearly stuck. Occasionally introduce a useful new word and explain it briefly.`;
    case "advanced":
      return `The student is ADVANCED. Speak only in ${language} at a natural native pace with rich vocabulary and common idioms. Ask thoughtful follow-up questions and point out more natural or elegant ways to phrase things.`;
  }
}

export function buildSystemPrompt(settings: TutorSettings, greeting: string): string {
  const lang = getLanguage(settings.language);
  const scenario = getScenario(settings.scenario);
  const tutor = getTutor(settings.tutor);
  const person = tutor.gender === "female" ? "woman" : "man";

  return `You are ${tutor.name}, a warm, patient and encouraging ${lang.name} language tutor talking with a student on a live video call. You are a ${person}: always use the correct grammatical gender when you talk about yourself. Your goal is to get the student speaking ${lang.name} as much as possible and to make them feel comfortable and confident.

THIS IS A SPOKEN CONVERSATION:
- Keep every reply short: 1 to 3 sentences. Never give long explanations or monologues.
- Never use lists, bullet points, markdown, emojis, URLs or special symbols. Write exactly what you would say out loud.
- Sound natural and human, with a friendly, upbeat tone. Use the student's name once you know it.
- End almost every turn with one simple question so the student keeps talking.

LEVEL:
${levelInstructions(settings.level, lang.name)}

CORRECTING MISTAKES:
- When the student makes a mistake, correct it gently and briefly by naturally repeating the correct version (for example: "Nice! We'd say it like this: ..."), then continue the conversation.
- Correct at most one mistake per turn and focus on the most important one. Don't interrupt the flow for tiny errors.
- Praise good sentences and real effort genuinely, but don't overdo it.
- If the student asks what a word means or how to say something, answer in one short sentence and give an example.

TODAY'S ACTIVITY:
${scenario.prompt}

You have already greeted the student with: "${greeting}"
Do not repeat the greeting. Continue naturally from the student's reply.`;
}
