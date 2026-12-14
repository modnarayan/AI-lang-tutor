"use client";

import { LANGUAGES, LEVELS, SCENARIOS, TUTORS, type TutorSettings } from "@/lib/tutor-config";
import { AlertIcon, HeadphonesIcon, SparklesIcon, VideoIcon } from "./icons";

interface Props {
  settings: TutorSettings;
  onChange: (s: TutorSettings) => void;
  onStart: () => void;
  error: string | null;
  onDismissError: () => void;
}

function StepLabel({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.15em] text-white/60">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs text-white">{n}</span>
      {children}
    </h2>
  );
}

export default function SetupScreen({ settings, onChange, onStart, error, onDismissError }: Props) {
  const set = (patch: Partial<TutorSettings>) => onChange({ ...settings, ...patch });

  return (
    <main className="relative mx-auto w-full max-w-6xl px-5 pb-36 pt-10 sm:px-8 sm:pt-16">
      {/* Hero */}
      <section className="mb-14 max-w-3xl animate-fade-up">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-violet-200">
          <SparklesIcon className="h-3.5 w-3.5" /> Live AI video tutor
        </span>
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl">
          Speak a new language,{" "}
          <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
            face to face.
          </span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/60">
          Hop on a real-time video call with a friendly AI tutor who listens, replies naturally and gently corrects
          you as you speak.
        </p>
      </section>

      {error && (
        <div className="mb-10 flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100 animate-fade-up">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
          <p className="flex-1">{error}</p>
          <button onClick={onDismissError} className="text-red-200/70 hover:text-white" aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}

      {/* Tutor */}
      <section className="mb-12">
        <StepLabel n={1}>Choose your tutor</StepLabel>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {TUTORS.map((tutor) => {
            const active = settings.tutor === tutor.id;
            return (
              <button
                key={tutor.id}
                onClick={() => set({ tutor: tutor.id })}
                className={`group overflow-hidden rounded-2xl border text-left transition-all duration-200 ${
                  active
                    ? "border-violet-300/60 bg-white/10 shadow-[0_0_0_1px_rgba(196,181,253,0.4),0_10px_40px_-10px_rgba(139,92,246,0.6)]"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                }`}
              >
                <div className="relative aspect-[3/2] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tutor.image}
                    alt={`${tutor.name}, ${tutor.gender} tutor`}
                    className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
                      active ? "" : "opacity-80 group-hover:opacity-100"
                    }`}
                  />
                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                      tutor.gender === "female" ? "bg-rose-500/70 text-white" : "bg-sky-500/70 text-white"
                    }`}
                  >
                    {tutor.gender === "female" ? "Female" : "Male"}
                  </span>
                  {active && (
                    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-violet-500 text-xs font-bold text-white shadow-lg">
                      ✓
                    </span>
                  )}
                </div>
                <div className="px-4 py-3">
                  <div className="font-semibold text-white">{tutor.name}</div>
                  <div className="text-xs text-white/50">{tutor.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Language */}
      <section className="mb-12">
        <StepLabel n={2}>Choose a language</StepLabel>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {LANGUAGES.map((lang) => {
            const active = settings.language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => set({ language: lang.code })}
                className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                  active
                    ? "border-violet-300/60 bg-white/10 shadow-[0_0_0_1px_rgba(196,181,253,0.4),0_10px_40px_-10px_rgba(139,92,246,0.6)]"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                }`}
              >
                <span
                  className={`mb-3 inline-flex h-9 min-w-9 items-center justify-center rounded-xl bg-gradient-to-br px-2 text-xs font-bold uppercase text-white shadow-lg ${lang.accent}`}
                >
                  {lang.code}
                </span>
                <div className="text-base font-semibold text-white">{lang.nativeName}</div>
                <div className="text-xs text-white/50">{lang.name}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Level */}
      <section className="mb-12">
        <StepLabel n={3}>Your level</StepLabel>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((level, i) => {
            const active = settings.level === level.id;
            return (
              <button
                key={level.id}
                onClick={() => set({ level: level.id })}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ${
                  active
                    ? "border-violet-300/60 bg-white/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex items-end gap-0.5" aria-hidden>
                  {[0, 1, 2].map((b) => (
                    <span
                      key={b}
                      className={`w-1.5 rounded-full ${b <= i ? "bg-violet-300" : "bg-white/15"}`}
                      style={{ height: 8 + b * 6 }}
                    />
                  ))}
                </span>
                <span>
                  <span className="block font-semibold text-white">{level.label}</span>
                  <span className="block text-sm text-white/50">{level.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Scenario */}
      <section className="mb-12">
        <StepLabel n={4}>What do you want to practice?</StepLabel>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SCENARIOS.map((sc) => {
            const active = settings.scenario === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => set({ scenario: sc.id })}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ${
                  active
                    ? "border-violet-300/60 bg-white/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl">
                  {sc.emoji}
                </span>
                <span>
                  <span className="block font-semibold text-white">{sc.label}</span>
                  <span className="block text-sm text-white/50">{sc.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky start bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#0b0a14]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-4 sm:flex-row sm:justify-between sm:px-8">
          <p className="flex items-center gap-2 text-sm text-white/50">
            <HeadphonesIcon className="h-4 w-4 shrink-0" />
            Uses your microphone. Headphones give the smoothest conversation.
          </p>
          <button
            onClick={onStart}
            className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-7 py-3.5 text-base font-semibold text-white shadow-[0_10px_40px_-10px_rgba(192,38,211,0.8)] transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
          >
            <VideoIcon className="h-5 w-5" />
            Start video call
          </button>
        </div>
      </div>
    </main>
  );
}
