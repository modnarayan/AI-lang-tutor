"use client";

import { useState } from "react";
import { useAnamTutor } from "@/hooks/useAnamTutor";
import { DEFAULT_SETTINGS, getTutor, type TutorSettings } from "@/lib/tutor-config";
import CallScreen from "./CallScreen";
import EndedScreen from "./EndedScreen";
import SetupScreen from "./SetupScreen";

export default function TutorApp() {
  const [settings, setSettings] = useState<TutorSettings>(DEFAULT_SETTINGS);
  const tutor = useAnamTutor();
  const inCall = tutor.status === "connecting" || tutor.status === "live";
  const tutorName = getTutor(settings.tutor).name;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-[400px] w-[600px] rounded-full bg-fuchsia-600/10 blur-[120px]" />
      </div>

      <header className="sticky top-0 z-30 flex h-16 items-center border-b border-white/5 bg-[#0b0a14]/60 px-5 backdrop-blur-xl sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white">
            L
          </span>
          <span className="font-semibold tracking-tight text-white">LinguaLive</span>
        </div>
        {inCall && (
          <span className="ml-auto text-xs text-white/40">
            Tip: speak naturally. You can interrupt anytime.
          </span>
        )}
      </header>

      {tutor.status === "idle" && (
        <SetupScreen
          settings={settings}
          onChange={setSettings}
          onStart={() => tutor.startCall(settings)}
          error={tutor.error}
          onDismissError={tutor.clearError}
        />
      )}

      {inCall && (
        <CallScreen
          status={tutor.status}
          step={tutor.step}
          settings={settings}
          tutorName={tutorName}
          transcript={tutor.transcript}
          speaker={tutor.speaker}
          micMuted={tutor.micMuted}
          secondsLeft={tutor.secondsLeft}
          onToggleMic={tutor.toggleMic}
          onEnd={() => (tutor.status === "live" ? tutor.endCall() : tutor.cancelCall())}
          onSendText={tutor.sendText}
        />
      )}

      {tutor.status === "ended" && (
        <EndedScreen
          settings={settings}
          tutorName={tutorName}
          transcript={tutor.transcript}
          durationSeconds={tutor.durationSeconds}
          note={tutor.endNote}
          onRestart={() => tutor.startCall(settings)}
          onBack={tutor.reset}
        />
      )}
    </div>
  );
}
