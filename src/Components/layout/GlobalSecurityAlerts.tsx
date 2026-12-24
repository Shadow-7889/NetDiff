
"use client";

import {
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface SecurityEvent {
  eventId: string;
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  hostname?: string;
  detectedAt?: string;
}

const severityConfig = {
  low: {
    label: "LOW SECURITY ALERT",
    icon: "🔵",
    container: "border-blue-500 bg-blue-950/95",
    heading: "text-blue-300",
    badge: "bg-blue-500/20 text-blue-200",
    accent: "text-blue-400",
  },
  medium: {
    label: "MEDIUM SECURITY ALERT",
    icon: "🟡",
    container: "border-yellow-500 bg-yellow-950/95",
    heading: "text-yellow-300",
    badge: "bg-yellow-500/20 text-yellow-200",
    accent: "text-yellow-400",
  },
  high: {
    label: "HIGH SECURITY ALERT",
    icon: "⚠️",
    container: "border-orange-500 bg-orange-950/95",
    heading: "text-orange-300",
    badge: "bg-orange-500/20 text-orange-200",
    accent: "text-orange-400",
  },
  critical: {
    label: "CRITICAL SECURITY ALERT",
    icon: "🚨",
    container: "border-red-500 bg-red-950/95",
    heading: "text-red-300",
    badge: "bg-red-500/20 text-red-200",
    accent: "text-red-400",
  },
};

export default function GlobalSecurityAlerts() {
  const [notifications, setNotifications] = useState<SecurityEvent[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const seenEventIds = useRef<Set<string>>(new Set());
  const initialized = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(false);

  // Play a two-tone warning for critical events.
  const playCriticalAlertSound = () => {
    try {
      const audioContext = audioContextRef.current;

      if (!audioContext || audioContext.state !== "running") {
        return;
      }

      const playTone = (frequency: number, startTime: number) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(
          0.25,
          startTime + 0.05
        );
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          startTime + 0.35
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.4);
      };

      const now = audioContext.currentTime;

      playTone(880, now);
      playTone(660, now + 0.45);
    } catch (error) {
      console.error("Critical alert sound failed:", error);
    }
  };

  // Enable or disable alert sound.
  const toggleSound = async () => {
    if (soundEnabledRef.current) {
      soundEnabledRef.current = false;
      setSoundEnabled(false);
      return;
    }

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new window.AudioContext();
      }

      await audioContextRef.current.resume();

      soundEnabledRef.current = true;
      setSoundEnabled(true);
    } catch (error) {
      console.error("Could not enable alert sound:", error);
      soundEnabledRef.current = false;
      setSoundEnabled(false);
    }
  };

  // Poll the Security Events API every five seconds.
  useEffect(() => {
    let active = true;

    const checkForAlerts = async () => {
      try {
        const response = await fetch(
          "/api/security-events?labId=COMPUTER-LAB-1",
          {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        if (!Array.isArray(data.events) || !active) return;

        // First request establishes the baseline.
        if (!initialized.current) {
          data.events.forEach((event: SecurityEvent) => {
            if (event.eventId) {
              seenEventIds.current.add(event.eventId);
            }
          });

          initialized.current = true;
          return;
        }

        const newEvents = data.events.filter(
          (event: SecurityEvent) =>
            event.eventId &&
            !seenEventIds.current.has(event.eventId)
        );

        if (newEvents.length === 0) return;

        newEvents.forEach((event: SecurityEvent) => {
          seenEventIds.current.add(event.eventId);
        });

        setNotifications((current) =>
          [...newEvents, ...current].slice(0, 5)
        );

        // Sound only for new critical events.
        if (
          soundEnabledRef.current &&
          newEvents.some(
            (event: SecurityEvent) =>
              event.severity === "critical"
          )
        ) {
          playCriticalAlertSound();
        }

        // Automatically dismiss after 10 seconds.
        newEvents.forEach((event: SecurityEvent) => {
          window.setTimeout(() => {
            if (active) {
              setNotifications((current) =>
                current.filter(
                  (notification) =>
                    notification.eventId !== event.eventId
                )
              );
            }
          }, 10000);
        });
      } catch (error) {
        console.error("Global security alert check failed:", error);
      }
    };

    checkForAlerts();

    const interval = window.setInterval(checkForAlerts, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <>
      {/* Security notifications - bottom right */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[9999] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-3">
        {notifications.map((event) => {
          const config =
            severityConfig[event.severity] ?? severityConfig.low;

          return (
            <div
              key={event.eventId}
              role="alert"
              className={`pointer-events-auto rounded-xl border p-4 shadow-2xl backdrop-blur-xl ${config.container}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="text-2xl">{config.icon}</span>

                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${config.heading}`}
                    >
                      {config.label}
                    </p>

                    <h3 className="mt-1 font-semibold text-white">
                      {event.title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setNotifications((current) =>
                      current.filter(
                        (item) => item.eventId !== event.eventId
                      )
                    )
                  }
                  aria-label="Dismiss alert"
                  className="rounded-md px-2 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {event.description}
              </p>

              {event.hostname && (
                <p className="mt-2 text-xs text-slate-400">
                  Device: {event.hostname}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span
                  className={`rounded-md px-2 py-1 text-xs font-bold uppercase ${config.badge}`}
                >
                  {event.severity}
                </span>

                <a
                  href="/security-events"
                  className={`text-xs font-semibold hover:underline ${config.accent}`}
                >
                  View Security Events →
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sound control - bottom of left sidebar */}
      <div className="pointer-events-auto fixed bottom-5 left-4 z-[10000] flex w-56 items-center justify-between gap-3 rounded-xl border border-slate-700 bg-[#101a2b] px-3 py-3 shadow-xl">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-100">
            Alert Sound
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Critical alerts only
          </p>
        </div>

        <button
          type="button"
          onClick={toggleSound}
          title={
            soundEnabled
              ? "Mute security alerts"
              : "Enable security alert sound"
          }
          aria-label={
            soundEnabled
              ? "Mute security alerts"
              : "Enable security alert sound"
          }
          aria-pressed={soundEnabled}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
            soundEnabled
              ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400"
              : "border-slate-700 bg-slate-800 text-slate-300"
          }`}
        >
          {soundEnabled ? (
            <Volume2 size={17} />
          ) : (
            <VolumeX size={17} />
          )}
        </button>
      </div>
    </>
  );
}
