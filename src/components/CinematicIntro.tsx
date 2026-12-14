"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, SkipForward, Play, Sparkles } from "lucide-react";
import type { Scene } from "@/lib/types";
import { useLang } from "./Providers";
import { Logo } from "./Brand";

const STEP_MS = 7000;

/**
 * Cinematic prologue: the journey of Moroccan grains from the field to the table.
 * Auto-plays once per browser, can be replayed, muted or disabled.
 */
export function CinematicIntro({ scenes, enabled }: { scenes: Scene[]; enabled: boolean }) {
  const { t, pick } = useLang();
  const [show, setShow] = useState(false);
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode; stop: () => void } | null>(null);

  const active = scenes.filter((s) => s.active);

  /* first-visit autoplay + replay hook */
  useEffect(() => {
    if (!enabled || active.length === 0) return;
    const seen = window.localStorage.getItem("bs_intro_seen");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!seen && !reduced) {
      const timer = window.setTimeout(() => setShow(true), 600);
      return () => window.clearTimeout(timer);
    }
  }, [enabled, active.length]);

  useEffect(() => {
    const onReplay = () => {
      setIndex(0);
      setShow(true);
    };
    window.addEventListener("bs:replay-intro", onReplay);
    return () => window.removeEventListener("bs:replay-intro", onReplay);
  }, []);

  /* scene timing */
  useEffect(() => {
    if (!show || !autoPlay) return;
    const timer = window.setTimeout(() => {
      setIndex((i) => (i + 1 < active.length ? i + 1 : active.length - 1));
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [show, index, autoPlay, active.length]);

  /* lock scroll while playing */
  useEffect(() => {
    if (!show) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [show]);

  /* soft ambient pad (WebAudio, no external asset) */
  useEffect(() => {
    if (muted) {
      audioRef.current?.stop();
      audioRef.current = null;
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      gain.connect(ctx.destination);
      const oscs = [110, 164.81, 220].map((f, i) => {
        const o = ctx.createOscillator();
        o.type = i === 2 ? "triangle" : "sine";
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = i === 2 ? 0.05 : 0.12;
        o.connect(g);
        g.connect(gain);
        o.start();
        return o;
      });
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 2.5);
      audioRef.current = {
        ctx,
        gain,
        stop: () => {
          try {
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
            oscs.forEach((o) => o.stop(ctx.currentTime + 0.8));
            ctx.close();
          } catch {
            /* noop */
          }
        },
      };
    } catch {
      /* audio unavailable */
    }
    return () => audioRef.current?.stop();
  }, [muted]);

  const close = useCallback(() => {
    setShow(false);
    window.localStorage.setItem("bs_intro_seen", "1");
    audioRef.current?.stop();
    audioRef.current = null;
  }, []);

  const discover = useCallback(() => {
    close();
    window.setTimeout(() => {
      document.getElementById("produits")?.scrollIntoView({ behavior: "smooth" });
    }, 120);
  }, [close]);

  return (
    <>
      {/* replay / enable controls on the home page */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => {
            setIndex(0);
            setShow(true);
          }}
          className="btn btn-outline"
        >
          <Play size={17} />
          {t("intro.replay")}
        </button>
        <button
          onClick={() => {
            window.localStorage.setItem("bs_intro_seen", autoPlay ? "1" : "");
            setAutoPlay((v) => !v);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-[0.85rem] font-semibold text-muted transition-colors hover:border-gold hover:text-green"
        >
          <Sparkles size={16} />
          {autoPlay ? t("intro.disable") : t("intro.enable")}
        </button>
      </div>

      {show && active.length > 0 ? (
        <div className="fixed inset-0 z-[100] overflow-hidden bg-green">
          {active.map((s, i) => (
            <div
              key={s.id}
              className="absolute inset-0 transition-opacity duration-[1200ms] ease-in-out"
              style={{ opacity: i === index ? 1 : 0 }}
              aria-hidden={i !== index}
            >
              <div
                className="ken absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${s.image})`, backgroundPosition: s.imagePos }}
              />
              <div className="absolute inset-0 bg-green/35" />
              <div className="absolute inset-0 scrim-dark" />

              <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[900px] flex-col items-start px-6 pb-24 sm:px-10">
                <span className="eyebrow text-gold-2">
                  {t("intro.scene")} {String(i + 1).padStart(2, "0")} — {pick(s.title)}
                </span>
                <p
                  key={`${s.id}-${index}`}
                  className="mask-up display mt-5 text-[clamp(1.55rem,4.4vw,3.15rem)] leading-[1.45] text-cream"
                  style={{ textShadow: "0 8px 30px rgba(0,0,0,0.35)" }}
                >
                  {pick(s.text)}
                </p>
              </div>
            </div>
          ))}

          {/* progress */}
          <div className="absolute inset-x-0 top-0 flex gap-1.5 px-5 pt-5">
            {active.map((s, i) => (
              <div key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-cream/25">
                <div
                  className="h-full rounded-full bg-gold-2 transition-[width] duration-300"
                  style={{ width: i < index ? "100%" : i === index ? (autoPlay ? "100%" : "60%") : "0%" }}
                />
              </div>
            ))}
          </div>

          {/* brand mark */}
          <div className="absolute left-0 right-0 top-12 flex justify-center">
            <div className="fade-in flex items-center gap-3 text-cream/90">
              <Logo size={34} />
              <span className="latin-display text-[1.05rem] tracking-tight">Beldi Store</span>
            </div>
          </div>

          {/* controls */}
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 px-5 pb-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMuted((m) => !m)}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-cream/30 px-4 text-[0.84rem] font-semibold text-cream/90 transition-colors hover:bg-cream/10"
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                {muted ? t("intro.unmute") : t("intro.mute")}
              </button>
              <button
                onClick={() => setAutoPlay((v) => !v)}
                className="inline-flex h-11 items-center rounded-full border border-cream/30 px-4 text-[0.84rem] font-semibold text-cream/90 transition-colors hover:bg-cream/10"
              >
                {autoPlay ? "❙❙" : "▶"}
              </button>
              <button
                onClick={() => setIndex((i) => Math.min(i + 1, active.length - 1))}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-cream/30 px-4 text-[0.84rem] font-semibold text-cream/90 transition-colors hover:bg-cream/10"
              >
                <SkipForward size={17} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={close} className="btn btn-ghost-light">
                {t("intro.skip")}
              </button>
              <button onClick={discover} className="btn btn-gold">
                {t("common.discover")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
