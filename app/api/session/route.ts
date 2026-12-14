import {
  buildGreeting,
  buildSystemPrompt,
  getLanguage,
  getTutor,
  parseSettings,
  type Gender,
} from "@/lib/tutor-config";

const DEFAULT_AVATAR_MODEL = "cara-4.1-express"; // Anam's recommended model
const DEFAULT_LLM_ID = "a7cf662c-2ace-4de1-a21e-ef0fbf144bb7"; // GPT OSS 120B (Anam's recommended default)

/** Native-speaker stock voices per language and gender (from Anam's voice library). */
const VOICES: Record<string, Record<Gender, string>> = {
  en: { female: "90313ddc-4fc0-11f1-84b0-52bacf74fa75", male: "91a47e5a-4fc0-11f1-84b0-52bacf74fa75" }, // Amanda (US) / Corey (US)
  es: { female: "8e9f7bab-4fc0-11f1-84b0-52bacf74fa75", male: "8dc5ffcc-4fc0-11f1-84b0-52bacf74fa75" }, // Marta (ES) / Andres (ES)
  fr: { female: "8d276fed-4fc0-11f1-84b0-52bacf74fa75", male: "793e8179-19b1-41a5-87a8-69b258c87138" }, // Inès (FR) / Marcel (FR)
  de: { female: "562ef6c9-d1ab-4571-94d8-5e838cb3a70f", male: "ea326e08-7103-4ef8-8dba-eff6ab05e41d" }, // Irene (DE) / Ben (DE)
  it: { female: "5777e026-f6a9-4f53-b22f-bc48edc84982", male: "aa7e7f30-66b6-4bdc-b5f2-0516e85dacff" }, // Aida (IT) / Doga (multilingual)
  pt: { female: "df52f7e2-371f-4f27-b0ca-fd3082f4f372", male: "f9564e4d-2c18-4f86-b8f4-12a42a30828d" }, // Raquel (BR) / Yuri (BR)
  hi: { female: "a1a5faa9-ff64-4c99-ab1e-48f461250b23", male: "8e8fd980-4fc0-11f1-84b0-52bacf74fa75" }, // Anjali (IN) / Dev (IN)
  ja: { female: "30514b8e-d457-4e95-bbdf-92106c8acc8b", male: "8d37ce19-4fc0-11f1-84b0-52bacf74fa75" }, // Kaori (JP) / Ren (JP)
  zh: { female: "2ce35b4d-74b2-4419-9082-85ba7953e56a", male: "1bab7ca0-a7b6-5f2c-bef1-32ae1ae82518" }, // Amy (CN) / Jianguo (CN)
  ko: { female: "04e5f40b-15ae-4e5a-861b-e16880a08a7d", male: "6266d643-126b-42e3-b913-ed110c10c87c" }, // Han (KR) / Harry Kim (KR)
};

const ANAM_API_BASE = process.env.ANAM_API_BASE_URL || "https://api.anam.ai";

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export async function POST(request: Request) {
  const apiKey = env("ANAM_API_KEY");
  if (!apiKey) {
    return Response.json(
      { error: "ANAM_API_KEY is not set. Add it to .env.local (or your Vercel project's environment variables) and restart." },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const settings = parseSettings(body);
  if (!settings) {
    return Response.json({ error: "Invalid tutor, language, level or scenario." }, { status: 400 });
  }

  const language = getLanguage(settings.language);
  const tutor = getTutor(settings.tutor);
  const greeting = buildGreeting(settings);
  const maxSessionSeconds = Math.min(
    3600,
    Math.max(30, Number(env("MAX_SESSION_SECONDS")) || 180),
  );

  // Optional override per language + gender, e.g. ANAM_VOICE_ID_ES_FEMALE.
  const voiceId =
    env(`ANAM_VOICE_ID_${language.code.toUpperCase()}_${tutor.gender.toUpperCase()}`) ??
    VOICES[language.code]?.[tutor.gender] ??
    VOICES.en[tutor.gender];

  const personaConfig = {
    name: tutor.name,
    avatarId: tutor.avatarId,
    avatarModel: env("ANAM_AVATAR_MODEL") ?? DEFAULT_AVATAR_MODEL,
    voiceId,
    llmId: env("ANAM_LLM_ID") ?? DEFAULT_LLM_ID,
    systemPrompt: buildSystemPrompt(settings, greeting),
    languageCode: language.code, // speech-to-text listens for the language being practiced
    maxSessionLengthSeconds: maxSessionSeconds,
    skipGreeting: true, // the client makes the avatar speak our own localized greeting
  };

  let anamResponse: Response;
  try {
    anamResponse = await fetch(`${ANAM_API_BASE}/v1/auth/session-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ personaConfig }),
      cache: "no-store",
    });
  } catch (err) {
    console.error("[anam] network error", err);
    return Response.json({ error: "Could not reach Anam. Check your internet connection." }, { status: 502 });
  }

  if (!anamResponse.ok) {
    const details = await anamResponse.text().catch(() => "");
    console.error(`[anam] session-token failed (${anamResponse.status}):`, details);
    const messages: Record<number, string> = {
      401: "Anam rejected the API key. Check ANAM_API_KEY.",
      403: "This Anam API key doesn't have permission for that avatar, voice or model.",
      429: "Anam rate limit or usage limit reached. Wait a moment, or check your remaining free minutes in Anam Lab.",
    };
    return Response.json(
      {
        error: messages[anamResponse.status] ?? `Anam returned an error (${anamResponse.status}).`,
        details: details.slice(0, 500),
      },
      { status: 502 },
    );
  }

  const data = (await anamResponse.json()) as { sessionToken?: string };
  if (!data.sessionToken) {
    return Response.json({ error: "Anam did not return a session token." }, { status: 502 });
  }

  return Response.json(
    { sessionToken: data.sessionToken, greeting, tutorName: tutor.name, maxSessionSeconds },
    { headers: { "Cache-Control": "no-store" } },
  );
}
