"use client";

import { useEffect, useRef, useState } from "react";
import { VIDEO_ELEMENT_ID, type CallStatus, type Speaker, type TranscriptItem } from "@/hooks/useAnamTutor";
import { getLanguage, getLevel, getScenario, getTutor, type TutorSettings } from "@/lib/tutor-config";
import { MicIcon, MicOffIcon, PhoneOffIcon, SendIcon } from "./icons";

interface Props {
  status: CallStatus;
  step: string;
  settings: TutorSettings;
  tutorName: string;
  transcript: TranscriptItem[];
  speaker: Speaker;
  micMuted: boolean;
  secondsLeft: number | null;
  onToggleMic: () => void;
  onEnd: () => void;
  onSendText: (text: string) => void;
}

function formatTime(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function SpeakingBars({ className = "" }: { className?: string }) {
  return (
    <span className={`flex h-3.5 items-end gap-[3px] ${className}`} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="w-[3px] origin-bottom animate-wave rounded-full bg-current"
          style={{ animationDelay: `${i * 0.12}s`, height: "100%" }}
        />
      ))}
    </span>
  );
}

export default function CallScreen({
  status,
  step,
  settings,
  tutorName,
  transcript,
  speaker,
  micMuted,
  secondsLeft,
  onToggleMic,
  onEnd,
  onSendText,
}: Props) {
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const lang = getLanguage(settings.language);
  const tutor = getTutor(settings.tutor);
  const isLive = status === "live";
  const lowTime = secondsLeft !== null && secondsLeft <= 30;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [transcript]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendText(text);
    setText("");
  };

  let statusLabel: React.ReactNode = "Listening…";
  if (micMuted) statusLabel = "Mic muted";
  else if (speaker === "tutor") statusLabel = <>{tutorName} is speaking <SpeakingBars /></>;
  else if (speaker === "user") statusLabel = <>You&apos;re speaking <SpeakingBars /></>;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:h-[calc(100dvh-4rem)] lg:flex-row lg:overflow-hidden lg:py-6">
      {/* Video column */}
      <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-medium text-white/80">
            {lang.nativeName} · {lang.name}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/60">
            {getLevel(settings.level).label}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/60">
            {getScenario(settings.scenario).emoji} {getScenario(settings.scenario).label}
          </span>
          {secondsLeft !== null && (
            <span
              className={`ml-auto rounded-full px-3 py-1 font-mono font-semibold tabular-nums ${
                lowTime ? "bg-red-500/20 text-red-200" : "bg-white/10 text-white/80"
              }`}
              title="Time left in this demo session"
            >
              {formatTime(secondsLeft)}
            </span>
          )}
        </div>

        <div className="video-stage flex min-h-0 items-center justify-center lg:flex-1">
        <div
          className={`video-card relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-3xl bg-gradient-to-b from-[#1b1830] to-[#0f0d1c] ring-1 transition-shadow duration-500 ${
            speaker === "tutor"
              ? "shadow-[0_0_80px_-20px_rgba(167,139,250,0.7)] ring-violet-300/40"
              : "ring-white/10"
          }`}
        >
          <video
            id={VIDEO_ELEMENT_ID}
            autoPlay
            playsInline
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${isLive ? "opacity-100" : "opacity-0"}`}
          />

          {!isLive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tutor.image} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl" />
              <div className="relative h-24 w-24">
                <span className="absolute -inset-1 animate-ping rounded-full bg-violet-400/25" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tutor.image}
                  alt={tutorName}
                  className="relative h-24 w-24 rounded-full object-cover ring-2 ring-violet-300/60"
                />
              </div>
              <div className="relative">
                <p className="text-lg font-medium text-white">Calling {tutorName}…</p>
                <p className="mt-1 text-sm text-white/50">{step}</p>
              </div>
            </div>
          )}

          {isLive && (
            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-2 text-sm font-medium text-white backdrop-blur-md">
              <span className={`h-2 w-2 rounded-full ${micMuted ? "bg-amber-400" : "bg-emerald-400"}`} />
              <span className="flex items-center gap-2">{statusLabel}</span>
            </div>
          )}

          {isLive && (
            <div className="absolute right-4 top-4 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-red-500 align-middle" />
              LIVE
            </div>
          )}
        </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 pb-1">
          <button
            onClick={onToggleMic}
            disabled={!isLive}
            className={`flex h-14 w-14 items-center justify-center rounded-full transition disabled:opacity-40 ${
              micMuted ? "bg-amber-400 text-black hover:bg-amber-300" : "bg-white/10 text-white hover:bg-white/20"
            }`}
            aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
            title={micMuted ? "Unmute" : "Mute"}
          >
            {micMuted ? <MicOffIcon className="h-6 w-6" /> : <MicIcon className="h-6 w-6" />}
          </button>
          <button
            onClick={onEnd}
            className="flex h-14 items-center gap-2 rounded-full bg-red-500 px-7 font-semibold text-white shadow-[0_10px_30px_-10px_rgba(239,68,68,0.8)] transition hover:bg-red-400 active:scale-[0.98]"
          >
            <PhoneOffIcon className="h-5 w-5" />
            {isLive ? "End call" : "Cancel"}
          </button>
        </div>
      </section>

      {/* Transcript column */}
      <aside className="flex h-[420px] w-full shrink-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] lg:h-full lg:w-[380px]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold text-white">Live transcript</h2>
          <span className="text-xs text-white/40">Just talk, {tutorName} is listening</span>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {transcript.length === 0 && (
            <p className="mt-10 text-center text-sm text-white/35">
              The conversation will appear here as you talk.
            </p>
          )}
          {transcript.map((item) => {
            const mine = item.role === "user";
            return (
              <div key={item.id} className={`flex animate-fade-up ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                    mine
                      ? "rounded-br-md bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white"
                      : "rounded-bl-md bg-white/[0.08] text-white/90"
                  } ${item.final ? "" : "opacity-70"}`}
                >
                  <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-wider opacity-60">
                    {mine ? "You" : tutorName}
                  </span>
                  {item.content}
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 border-t border-white/10 p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!isLive}
            placeholder={isLive ? "Or type a message…" : "Connecting…"}
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-violet-300/50 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!isLive || !text.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500 text-white transition hover:bg-violet-400 disabled:opacity-30"
            aria-label="Send"
          >
            <SendIcon className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </main>
  );
}
