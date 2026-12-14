# LinguaLive: AI Language Tutor (video call demo)

LinguaLive is a real-time video call with a lifelike AI tutor. The tutor's face, voice and lip-sync come from [Anam](https://anam.ai). The student picks a language, a level and a topic, then just talks. The tutor answers out loud, keeps the conversation going and gently corrects mistakes. A live transcript appears next to the video.

Built with Next.js 16 (App Router), Tailwind CSS 4 and `@anam-ai/js-sdk`. It needs no database.

## 1. Get an Anam API key

1. Sign up at **https://lab.anam.ai**. The free plan needs no card and includes 30 min/month.
2. Open **API Keys** and create a key.

## 2. Run locally

```bash
npm install
cp .env.example .env.local   # then paste your key into ANAM_API_KEY
npm run dev
```

Open http://localhost:3000. Use Chrome or Edge and allow the microphone.

## 3. Deploy to Vercel

1. Push this folder to GitHub and import it in Vercel. You can also run `npx vercel` from this folder.
2. In **Project → Settings → Environment Variables**, add `ANAM_API_KEY`. Add any optional variables from `.env.example` the same way.
3. Deploy. The microphone only works over HTTPS, and Vercel serves HTTPS by default.

The API key stays on the server. The browser only gets a short-lived session token from `/api/session`.

## Tutors and voices

Users pick one of four realistic Anam stock avatars: **Mia** and **Layla** (female) or **Finn** and **Leo** (male). Each language has a built-in native-speaker voice for each gender, so the tutor sounds native in whatever language is chosen. To add or swap tutors, edit `TUTORS` in [`lib/tutor-config.ts`](lib/tutor-config.ts). Avatar IDs are in Anam Lab → Avatars.

## Customizing

All settings are optional environment variables (see `.env.example`):

| Variable | What it does |
| --- | --- |
| `ANAM_AVATAR_MODEL` | `cara-4.1-express` (default, Anam's recommended model). |
| `ANAM_LLM_ID` | The language model that writes the tutor's replies (default: GPT OSS 120B). |
| `MAX_SESSION_SECONDS` | Call length limit (default 180, the free-plan maximum). |
| `ANAM_VOICE_ID_<LANG>_<FEMALE\|MALE>` | Swap a built-in voice, e.g. `ANAM_VOICE_ID_ES_FEMALE`. |

Languages, levels, topics, tutors and the tutor's teaching instructions are in [`lib/tutor-config.ts`](lib/tutor-config.ts). The voice table is in [`app/api/session/route.ts`](app/api/session/route.ts).

## Demo tips

- **Wear headphones.** Otherwise the tutor's voice can leak into the mic and interrupt itself.
- Anam's free plan allows **1 call at a time, up to 3 minutes each**. Each call must end before the next one starts. Closing the tab also ends the call.
- You can interrupt the tutor mid-sentence, just like a real call.
- If the mic misbehaves, use the text box under the transcript.

## Project structure

```
app/api/session/route.ts   Server: builds the tutor persona and creates an Anam session token
hooks/useAnamTutor.ts      Client: connects to Anam and tracks call state, transcript, timer and mic
components/                Setup, call and summary screens
lib/tutor-config.ts        Languages, levels, topics and the tutor's instructions
```
