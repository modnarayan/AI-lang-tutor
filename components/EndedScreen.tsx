"use client";

import type { TranscriptItem } from "@/hooks/useAnamTutor";
import { getLanguage, type TutorSettings } from "@/lib/tutor-config";
import { ArrowLeftIcon, RefreshIcon } from "./icons";

interface Props {
  settings: TutorSettings;
  tutorName: string;
  transcript: TranscriptItem[];
  durationSeconds: number;
  note: string | null;
  onRestart: () => void;
  onBack: () => void;
}

export default function EndedScreen({ settings, tutorName, transcript, durationSeconds, note, onRestart, onBack }: Props) {
  const lang = getLanguage(settings.language);
  const userTurns = transcript.filter((t) => t.role === "user").length;
  const wordsSpoken = transcript
    .filter((t) => t.role === "user")
    .reduce((n, t) => n + t.content.trim().split(/\s+/).filter(Boolean).length, 0);
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <div className="animate-fade-up text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-3xl shadow-[0_10px_40px_-10px_rgba(192,38,211,0.8)]">
          🎉
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Great practice session!</h1>
        <p className="mt-3 text-white/60">
          You practiced {lang.name} with {tutorName}.{note ? ` ${note}` : ""}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-3">
        {[
          { label: "Duration", value: `${minutes}:${seconds.toString().padStart(2, "0")}` },
          { label: "Your turns", value: userTurns },
          { label: "Words spoken", value: wordsSpoken },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center">
            <div className="text-2xl font-semibold tabular-nums text-white">{s.value}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-white/45">{s.label}</div>
          </div>
        ))}
      </div>

      {transcript.length > 0 && (
        <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="mb-4 font-semibold text-white">Conversation</h2>
          <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
            {transcript.map((item) => (
              <div key={item.id} className="text-[15px] leading-relaxed">
                <span className={`mr-2 font-semibold ${item.role === "user" ? "text-fuchsia-300" : "text-violet-300"}`}>
                  {item.role === "user" ? "You" : tutorName}:
                </span>
                <span className="text-white/80">{item.content}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-7 py-3.5 font-semibold text-white transition hover:brightness-110"
        >
          <RefreshIcon className="h-5 w-5" /> Practice again
        </button>
        <button
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
        >
          <ArrowLeftIcon className="h-5 w-5" /> Change language or topic
        </button>
      </div>
    </main>
  );
}
