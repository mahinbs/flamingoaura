import React, { createContext, useContext, useEffect, useState } from "react";

const IntroContext = createContext(true);

export function useIntroDone() {
  return useContext(IntroContext);
}

const WORDMARK_CHARS = Array.from("Flamingoaura");

export function IntroProvider({ children, disabled = false }) {
  const [introDone, setIntroDone] = useState(disabled);

  return (
    <IntroContext.Provider value={introDone}>
      {!disabled && (
        <FlamingoauraIntro onComplete={() => setIntroDone(true)} />
      )}
      {children}
    </IntroContext.Provider>
  );
}

function FlamingoauraIntro({ onComplete }) {
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [statusText, setStatusText] = useState("INITIALIZING AURA CORE");

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      setExiting(true);
      onComplete?.();
      const t = setTimeout(() => setMounted(false), 120);
      return () => clearTimeout(t);
    }

    const calibrateTimer = setTimeout(() => {
      setStatusText("CALIBRATING SYSTEMS · 72%");
    }, 1350);

    const statusTimer = setTimeout(() => {
      setStatusText("SYSTEM ONLINE · READY");
    }, 2650);

    const exitTimer = setTimeout(() => {
      setExiting(true);
      onComplete?.();
    }, 3650);

    const unmountTimer = setTimeout(() => {
      setMounted(false);
    }, 4200);

    return () => {
      clearTimeout(calibrateTimer);
      clearTimeout(statusTimer);
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setExiting(true);
    onComplete?.();
    setTimeout(() => setMounted(false), 450);
  };

  if (!mounted) return null;

  return (
    <div
      className={`fa-intro-overlay ${exiting ? "is-exiting" : ""}`}
      role="status"
      aria-label="Flamingoaura loading animation"
    >
      {/* Top Neon Progress Rail */}
      <div className="fa-intro-top-rail" aria-hidden="true">
        <div className="fa-intro-top-fill" />
      </div>

      {/* Perspective Grid + Scanline */}
      <div className="fa-intro-grid" aria-hidden="true" />
      <div className="fa-intro-scanline" aria-hidden="true" />

      {/* HUD Corner Reticles */}
      <span className="fa-hud-corner fa-hud-corner--tl" aria-hidden="true" />
      <span className="fa-hud-corner fa-hud-corner--tr" aria-hidden="true" />
      <span className="fa-hud-corner fa-hud-corner--bl" aria-hidden="true" />
      <span className="fa-hud-corner fa-hud-corner--br" aria-hidden="true" />

      <div className="fa-intro-center">
        {/* Emblem + Gamer HUD Orbital Rings */}
        <div className="fa-intro-emblem-stage">
          <div className="fa-intro-aura" aria-hidden="true" />
          <div className="fa-intro-shockwave" aria-hidden="true" />
          <div
            className="fa-intro-shockwave fa-intro-shockwave--pink"
            aria-hidden="true"
          />

          <svg
            className="fa-intro-hud-svg"
            viewBox="0 0 180 180"
            fill="none"
            aria-hidden="true"
          >
            <g className="fa-intro-ring-outer">
              <circle
                cx="90"
                cy="90"
                r="82"
                stroke="#63BCCB"
                strokeWidth="1.5"
                strokeDasharray="34 14 10 14"
                strokeLinecap="round"
                opacity="0.75"
              />
              <circle cx="172" cy="90" r="3" fill="#63BCCB" />
            </g>
            <g className="fa-intro-ring-inner">
              <circle
                cx="90"
                cy="90"
                r="66"
                stroke="#E91E72"
                strokeWidth="1.5"
                strokeDasharray="24 18 6 12"
                strokeLinecap="round"
                opacity="0.82"
              />
              <circle cx="24" cy="90" r="2.8" fill="#E91E72" />
            </g>
          </svg>

          <img
            src="/logo-mark.png"
            alt="Flamingoaura Logo"
            className="fa-intro-logo"
          />
        </div>

        {/* Gamer-Kinetic Wordmark */}
        <div className="fa-intro-wordmark" aria-label="Flamingoaura">
          {WORDMARK_CHARS.map((ch, idx) => (
            <span
              key={`intro-${idx}-${ch}`}
              className={`fa-intro-ch ${idx >= 8 ? "fa-intro-ch--accent" : ""}`}
              style={{ "--ci": idx }}
            >
              {ch}
            </span>
          ))}
        </div>

        {/* Tagline */}
        <div className="fa-intro-subwrap">
          <div className="fa-intro-tagline">
            <span>Private Limited</span>
            <span style={{ color: "var(--fa-pink)" }}>·</span>
            <span>Future Engineered</span>
          </div>
        </div>

        {/* Live Telemetry Pill */}
        <div className="fa-intro-status">
          <span className="fa-intro-status-dot" />
          <span>{statusText}</span>
        </div>
      </div>

      <button
        type="button"
        className="fa-intro-skip"
        onClick={handleSkip}
        aria-label="Skip intro animation"
      >
        Skip Intro →
      </button>
    </div>
  );
}

export default FlamingoauraIntro;
