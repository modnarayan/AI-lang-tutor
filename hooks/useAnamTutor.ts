"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  AnamEvent,
  ConnectionClosedCode,
  createClient,
  type AnamClient,
  type Message,
  type MessageStreamEvent,
} from "@anam-ai/js-sdk";
import type { TutorSettings } from "@/lib/tutor-config";

export const VIDEO_ELEMENT_ID = "anam-tutor-video";

export type CallStatus = "idle" | "connecting" | "live" | "ended";
export type Speaker = "tutor" | "user" | null;

export interface TranscriptItem {
  id: string;
  role: "user" | "persona";
  content: string;
  final: boolean;
}

interface SessionResponse {
  sessionToken: string;
  greeting: string;
  tutorName: string;
  maxSessionSeconds: number;
  error?: string;
}

export function useAnamTutor() {
  const clientRef = useRef<AnamClient | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const greetingRef = useRef("");
  const finishedRef = useRef(false);
  const startedAtRef = useRef<number | null>(null);
  const attemptRef = useRef(0);

  const [status, setStatus] = useState<CallStatus>("idle");
  const [step, setStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [endNote, setEndNote] = useState<string | null>(null);
  const [tutorName, setTutorName] = useState("Mia");
  const [history, setHistory] = useState<TranscriptItem[]>([]);
  const [live, setLive] = useState<TranscriptItem[]>([]);
  const [speaker, setSpeaker] = useState<Speaker>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);

  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const teardown = useCallback(async () => {
    clearTimer();
    const client = clientRef.current;
    clientRef.current = null;
    if (startedAtRef.current) {
      setDurationSeconds(Math.round((Date.now() - startedAtRef.current) / 1000));
      startedAtRef.current = null;
    }
    if (client) {
      try {
        await client.stopStreaming();
      } catch {
        /* already closed */
      }
    }
  }, []);

  /** End the call. `note` is shown on the summary screen. */
  const endCall = useCallback(
    async (note?: string) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      await teardown();
      setSpeaker(null);
      setEndNote(note ?? null);
      setStatus("ended");
    },
    [teardown],
  );

  /** Abort during connection: back to the setup screen with an error. */
  const fail = useCallback(
    async (message: string) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      await teardown();
      setSpeaker(null);
      setError(message);
      setStatus("idle");
    },
    [teardown],
  );

  const startCall = useCallback(
    async (settings: TutorSettings) => {
      if (clientRef.current) return;
      const attempt = ++attemptRef.current;
      finishedRef.current = false;
      greetingRef.current = "";

      // Render the call screen (and its <video>) synchronously before streaming into it.
      flushSync(() => {
        setError(null);
        setEndNote(null);
        setHistory([]);
        setLive([]);
        setSpeaker(null);
        setMicMuted(false);
        setSecondsLeft(null);
        setDurationSeconds(0);
        setStep("Preparing your tutor…");
        setStatus("connecting");
      });

      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        });
        const data = (await res.json().catch(() => ({}))) as Partial<SessionResponse>;
        if (!res.ok || !data.sessionToken) {
          throw new Error(data.error || `Could not start the session (HTTP ${res.status}).`);
        }
        if (attempt !== attemptRef.current || finishedRef.current) return; // cancelled while fetching

        greetingRef.current = data.greeting ?? "";
        setTutorName(data.tutorName ?? "Mia");
        const maxSeconds = data.maxSessionSeconds ?? 180;

        const client = createClient(data.sessionToken);
        clientRef.current = client;
        const stale = () => attempt !== attemptRef.current;

        client.addListener(AnamEvent.MIC_PERMISSION_PENDING, () => setStep("Please allow microphone access…"));
        client.addListener(AnamEvent.MIC_PERMISSION_GRANTED, () => setStep("Connecting to your tutor…"));
        client.addListener(AnamEvent.MIC_PERMISSION_DENIED, () => {
          if (stale()) return;
          void fail("Microphone access was blocked. Allow the microphone in your browser's address bar and try again.");
        });
        client.addListener(AnamEvent.CONNECTION_ESTABLISHED, () => setStep("Starting video…"));

        client.addListener(AnamEvent.VIDEO_PLAY_STARTED, () => {
          if (stale() || finishedRef.current) return;
          setStatus("live");
          startedAtRef.current = Date.now();
          setSecondsLeft(maxSeconds);
          clearTimer();
          timerRef.current = setInterval(() => {
            setSecondsLeft((s) => (s === null ? s : Math.max(0, s - 1)));
          }, 1000);

          const greeting = greetingRef.current;
          if (greeting) {
            setHistory([{ id: "greeting", role: "persona", content: greeting, final: true }]);
            setTimeout(() => {
              clientRef.current?.talk(greeting).catch((e) => console.warn("[anam] greeting failed", e));
            }, 400);
          }
        });

        client.addListener(AnamEvent.MESSAGE_STREAM_EVENT_RECEIVED, (ev: MessageStreamEvent) => {
          const role = ev.role === "user" ? "user" : "persona";
          const done = ev.endOfSpeech || ev.interrupted;
          if (role === "persona") setSpeaker(done ? null : "tutor");
          setLive((prev) => {
            const idx = prev.findIndex((i) => i.id === ev.id);
            if (idx === -1) {
              return [...prev, { id: ev.id, role, content: ev.content, final: done }];
            }
            const next = [...prev];
            next[idx] = { ...next[idx], content: next[idx].content + ev.content, final: done };
            return next;
          });
        });

        client.addListener(AnamEvent.MESSAGE_HISTORY_UPDATED, (messages: Message[]) => {
          const items: TranscriptItem[] = messages
            .filter((m) => m.content?.trim())
            .map((m) => ({
              id: m.id,
              role: m.role === "user" ? "user" : "persona",
              content: m.content,
              final: true,
            }));
          const greeting = greetingRef.current;
          if (greeting && !items.some((i) => i.role === "persona" && i.content.trim() === greeting.trim())) {
            items.unshift({ id: "greeting", role: "persona", content: greeting, final: true });
          }
          const ids = new Set(items.map((i) => i.id));
          setHistory(items);
          setLive((prev) => prev.filter((i) => !i.final && !ids.has(i.id)));
        });

        client.addListener(AnamEvent.USER_SPEECH_STARTED, () => setSpeaker("user"));
        client.addListener(AnamEvent.USER_SPEECH_ENDED, () => setSpeaker((s) => (s === "user" ? null : s)));
        client.addListener(AnamEvent.TALK_STREAM_INTERRUPTED, () => setSpeaker(null));

        client.addListener(AnamEvent.CONNECTION_CLOSED, (reason: ConnectionClosedCode, details?: string) => {
          if (stale() || finishedRef.current) return;
          console.info("[anam] connection closed", reason, details);
          if (reason === ConnectionClosedCode.MICROPHONE_PERMISSION_DENIED) {
            void fail("Microphone access was blocked. Allow the microphone in your browser's address bar and try again.");
          } else if (!startedAtRef.current) {
            void fail(details || "The connection to the tutor could not be established. Please try again.");
          } else if (reason === ConnectionClosedCode.NORMAL || reason === ConnectionClosedCode.SERVER_CLOSED_CONNECTION) {
            void endCall("The session time limit was reached.");
          } else {
            void endCall("The connection was lost.");
          }
        });

        await client.streamToVideoElement(VIDEO_ELEMENT_ID);
      } catch (err) {
        if (attempt !== attemptRef.current) return;
        console.error("[anam] start failed", err);
        const message = err instanceof Error ? err.message : String(err);
        const micBlocked = /permission|notallowed|denied/i.test(message);
        await fail(
          micBlocked
            ? "Microphone access was blocked. Allow the microphone in your browser's address bar and try again."
            : message || "Something went wrong starting the call.",
        );
      }
    },
    [endCall, fail],
  );

  // End automatically when the countdown hits zero.
  useEffect(() => {
    if (status === "live" && secondsLeft === 0) {
      void endCall("Your demo session time is up.");
    }
  }, [status, secondsLeft, endCall]);

  // Free the (single) Anam session slot when the tab closes or the component unmounts.
  useEffect(() => {
    const onPageHide = () => {
      void clientRef.current?.stopStreaming();
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      clearTimer();
      void clientRef.current?.stopStreaming();
      clientRef.current = null;
    };
  }, []);

  const toggleMic = useCallback(() => {
    const client = clientRef.current;
    if (!client) return;
    const state = client.getInputAudioState().isMuted ? client.unmuteInputAudio() : client.muteInputAudio();
    setMicMuted(state.isMuted);
  }, []);

  const sendText = useCallback((text: string) => {
    const content = text.trim();
    const client = clientRef.current;
    if (!content || !client) return;
    client.sendUserMessage(content);
    setLive((prev) => [...prev, { id: `typed-${Date.now()}`, role: "user", content, final: true }]);
  }, []);

  /** Cancel while connecting: stop everything and go back to setup. */
  const cancelCall = useCallback(async () => {
    attemptRef.current++;
    finishedRef.current = true;
    await teardown();
    setSpeaker(null);
    setStatus("idle");
  }, [teardown]);

  const reset = useCallback(() => {
    setStatus("idle");
    setEndNote(null);
    setError(null);
  }, []);

  return {
    status,
    step,
    error,
    endNote,
    tutorName,
    transcript: [...history, ...live],
    speaker,
    micMuted,
    secondsLeft,
    durationSeconds,
    startCall,
    endCall,
    cancelCall,
    toggleMic,
    sendText,
    reset,
    clearError: () => setError(null),
  };
}
