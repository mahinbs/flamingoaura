import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FlamingoRobotStage from "./FlamingoRobotStage";
import { useServiceQuery } from "../../../context/ServiceQueryContext";
import { useIntroDone } from "../intro/FlamingoauraIntro";
import { companyDetails } from "../../../globals/constants";
import heroBgPrimary from "../../../assets/images/homepage-banner3.webp";
import heroBgSecondary from "../../../assets/images/homepage-banner1.webp";
import {
  ArrowRightIcon,
  EmailIcon,
  PhoneIcon,
  SparklesIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

gsap.registerPlugin(ScrollTrigger);

const HERO_SLIDES = [
  {
    id: "01",
    eyebrow: "Empowering Digital Transformation",
    titleBefore: "Innovate, Transform, ",
    titleAccent: "Succeed",
    titleSecondaryBefore: "Flamingo, shaping the ",
    titleSecondaryAccent: "future",
    titleSecondaryAfter: " of technology",
    description:
      "We engineer cutting-edge digital solutions that redefine the way businesses operate. Our expertise in web engineering, AI calling, enterprise ERP, and mobile applications drives measurable growth.",
    bgImage: heroBgPrimary,
  },
  {
    id: "02",
    eyebrow: "Driving Innovation Forward",
    titleBefore: "Elevate Every ",
    titleAccent: "Enterprise",
    titleSecondaryBefore: "Flamingo, your trusted ",
    titleSecondaryAccent: "digital",
    titleSecondaryAfter: " partner",
    description:
      "Our commitment to precision and innovation delivers seamless platforms—from SAP & Oracle HCM to Playwright automation and 24/7 AI/BPO operations.",
    bgImage: heroBgSecondary,
  },
];

const ROTATING_CAPABILITIES = [
  "AI Voice & Calling Agents",
  "Enterprise Web Platforms",
  "iOS & Android Mobile Apps",
  "SAP & Oracle HCM Fusion",
  "QA & Playwright Automation",
];

function CapabilityRotator({ active }) {
  const [capIdx, setCapIdx] = useState(0);

  useEffect(() => {
    if (!active) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setCapIdx((prev) => (prev + 1) % ROTATING_CAPABILITIES.length);
    }, 2400);

    return () => clearInterval(timer);
  }, [active]);

  const currentCap = ROTATING_CAPABILITIES[capIdx];

  return (
    <div className="fa-rotator-row fa-hero-anim">
      <span className="fa-rotator-prefix">
        <span className="fa-hud-pulse" />
        <span>Architecting</span>
      </span>
      <span className="fa-rotator-sep" aria-hidden="true" />
      <span key={currentCap} className="fa-rotator-active" aria-live="polite">
        {currentCap}
      </span>
    </div>
  );
}

function KineticChars({ text, startIndex = 0 }) {
  const words = useMemo(() => {
    const parts = text.split(" ");
    let runningIdx = startIndex;
    return parts.map((word, wIdx) => {
      const chars = Array.from(word).map((char) => {
        const idx = runningIdx;
        runningIdx += 1;
        return { char, idx };
      });
      if (wIdx < parts.length - 1) {
        runningIdx += 1;
      }
      return { word, chars, hasTrailingSpace: wIdx < parts.length - 1 };
    });
  }, [text, startIndex]);

  return (
    <>
      {words.map((w, wIdx) => (
        <span key={`w-${wIdx}-${w.word}`}>
          {w.chars.length > 0 && (
            <span className="fa-word">
              {w.chars.map((item) => (
                <span
                  key={`ch-${item.idx}-${item.char}`}
                  className="fa-ch"
                  style={{ "--i": item.idx }}
                >
                  {item.char}
                </span>
              ))}
            </span>
          )}
          {w.hasTrailingSpace && (
            <span className="fa-ch-space" aria-hidden="true">
              {" "}
            </span>
          )}
        </span>
      ))}
    </>
  );
}

function CountUpNumber({ target, suffix = "", active = true }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    let step = 0;
    const totalSteps = 22;
    const timer = setInterval(() => {
      step += 1;
      const progress = 1 - Math.pow(1 - step / totalSteps, 3);
      setValue(Math.round(target * progress));
      if (step >= totalSteps) {
        clearInterval(timer);
      }
    }, 20);

    return () => clearInterval(timer);
  }, [target, active]);

  return (
    <>
      {value}
      <span>{suffix}</span>
    </>
  );
}

function HeroStoryboardSection({ forcedPaused = false }) {
  const heroRef = useRef(null);
  const heroRectRef = useRef(null);
  const copyRef = useRef(null);
  const stageRef = useRef(null);
  const glowPinkRef = useRef(null);
  const glowCyanRef = useRef(null);

  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const scrollProgressRef = useRef(0);

  const [slideIdx, setSlideIdx] = useState(0);
  const { openServiceQuery } = useServiceQuery();
  const introDone = useIntroDone();
  const navigate = useNavigate();

  const currentSlide = HERO_SLIDES[slideIdx];

  // Cache hero bounding rect on mount/resize so pointermove never forces layout reflow
  useEffect(() => {
    const updateRect = () => {
      if (heroRef.current) {
        heroRectRef.current = heroRef.current.getBoundingClientRect();
      }
    };
    updateRect();
    window.addEventListener("resize", updateRect, { passive: true });
    return () => window.removeEventListener("resize", updateRect);
  }, []);

  useEffect(() => {
    if (!introDone) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        [glowPinkRef.current, glowCyanRef.current],
        { opacity: 0, scale: 0.94 },
        { opacity: 0.9, scale: 1, duration: 0.45, stagger: 0.06 }
      )
        .fromTo(
          stageRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.42 },
          "-=0.35"
        )
        .fromTo(
          copyRef.current?.querySelectorAll(".fa-hero-anim") || [],
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.36, stagger: 0.04 },
          "-=0.35"
        );

      if (heroRef.current) {
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [introDone]);

  const handlePointerEnter = () => {
    if (heroRef.current) {
      heroRectRef.current = heroRef.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = (e) => {
    const rect = heroRectRef.current;
    if (!rect || !rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleTouchMove = (e) => {
    const rect = heroRectRef.current;
    if (!rect || !e.touches?.[0]) return;
    const touch = e.touches[0];
    const nx = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((touch.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    pointerRef.current.active = true;
  };

  const scrollToServices = () => {
    const el = document.getElementById("services-showcase");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    navigate("/services");
  };

  return (
    <section
      id="hero-3d-section"
      ref={heroRef}
      className="fa-hero"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handlePointerLeave}
      aria-label="Flamingo Aura Hero"
    >
      {/* Background Photography + Ambient Overlay */}
      <div className="fa-hero-bg-media" aria-hidden="true">
        <img
          src={currentSlide.bgImage}
          alt=""
          className="fa-hero-bg-img"
          loading="eager"
          decoding="async"
        />
        <div className="fa-hero-bg-scrim" />
      </div>

      {/* Ambient Backdrop + Minimal Kinetic Font Watermark + Orbital Motion SVG */}
      <div className="fa-hero-ambient" aria-hidden="true">
        <div className="fa-hero-grid-lines" />
        <div ref={glowPinkRef} className="fa-hero-glow-pink" />
        <div ref={glowCyanRef} className="fa-hero-glow-cyan" />

        <div className="fa-bg-type-wrap">
          <div className="fa-bg-type-track">
            <span>FLAMINGOAURA</span>
            <span className="fa-bg-type-accent">Future Engineered</span>
            <span>INNOVATE · TRANSFORM</span>
            <span>FLAMINGOAURA</span>
            <span className="fa-bg-type-accent">Future Engineered</span>
            <span>INNOVATE · TRANSFORM</span>
          </div>
          <div className="fa-bg-type-track fa-bg-type-track--reverse">
            <span>AI · WEB · MOBILE · SAP</span>
            <span className="fa-bg-type-accent">Precision Craft</span>
            <span>ENTERPRISE SCALE</span>
            <span>AI · WEB · MOBILE · SAP</span>
            <span className="fa-bg-type-accent">Precision Craft</span>
            <span>ENTERPRISE SCALE</span>
          </div>
        </div>

        <svg
          className="fa-hero-orbit-svg"
          viewBox="0 0 600 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="faOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#63BCCB" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#E91E72" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#2498A7" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <g>
            <circle
              cx="300"
              cy="300"
              r="250"
              stroke="url(#faOrbitGrad)"
              strokeWidth="1"
              strokeDasharray="8 14"
            />
            <circle cx="550" cy="300" r="4" fill="#63BCCB" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 300 300"
              to="360 300 300"
              dur="32s"
              repeatCount="indefinite"
            />
          </g>
          <g>
            <circle
              cx="300"
              cy="300"
              r="188"
              stroke="rgba(233, 30, 114, 0.35)"
              strokeWidth="1"
              strokeDasharray="4 10"
            />
            <circle cx="112" cy="300" r="3.5" fill="#E91E72" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="360 300 300"
              to="0 300 300"
              dur="22s"
              repeatCount="indefinite"
            />
          </g>
        </svg>
      </div>

      <div className="fa-hero-container">
        <div className="fa-hero-grid">
          {/* LEFT SIDE: Motioned Typography, Description, Architecting Rotator & CTAs */}
          <div ref={copyRef} className="fa-hero-copy">
            <div className="fa-hero-eyebrow fa-hero-anim">
              <span className="fa-hero-eyebrow-dot" />
              <span>{currentSlide.eyebrow}</span>
            </div>

            <h2
              key={`${currentSlide.id}-${introDone ? "ready" : "wait"}`}
              className="fa-hero-title"
            >
              <KineticChars text={currentSlide.titleBefore} startIndex={0} />
              <span className="fa-hl">
                <KineticChars
                  text={currentSlide.titleAccent}
                  startIndex={currentSlide.titleBefore.length}
                />
              </span>
              <span className="fa-hero-subtitle-line">
                {currentSlide.titleSecondaryBefore}
                <span className="fa-hl" style={{ fontSize: "1.08em" }}>
                  {currentSlide.titleSecondaryAccent}
                </span>
                {currentSlide.titleSecondaryAfter}
              </span>
            </h2>

            <p className="fa-hero-desc fa-hero-anim">
              {currentSlide.description}
            </p>

            {/* Architectural written part placed neatly below the body text in both 01 & 02 */}
            <div className="fa-hero-rotator-slot">
              <CapabilityRotator active={introDone} />
            </div>

            <div className="fa-hero-actions fa-hero-anim">
              <button
                type="button"
                onClick={scrollToServices}
                className="fa-btn-primary"
              >
                <SparklesIcon size={16} />
                <span>Explore Services</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  openServiceQuery({
                    category: "General Consultation",
                    serviceName: "Custom Digital Transformation",
                  })
                }
                className="fa-btn-ghost"
              >
                <span>Query a Service</span>
                <ArrowRightIcon size={15} />
              </button>
            </div>

            {/* Direct Application Channel Shortcuts */}
            <div className="fa-hero-channels fa-hero-anim">
              <a
                href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="fa-channel-link fa-channel-link--whatsapp"
              >
                <WhatsAppIcon size={16} />
                <span>WhatsApp</span>
              </a>
              <span className="fa-channel-sep" aria-hidden="true">|</span>
              <a
                href={`tel:${companyDetails.number}`}
                className="fa-channel-link fa-channel-link--phone"
              >
                <PhoneIcon size={15} />
                <span>{companyDetails.number}</span>
              </a>
              <span className="fa-channel-sep" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() =>
                  openServiceQuery({
                    category: "Direct Mail Inquiry",
                    serviceName: "General Consultation",
                  })
                }
                className="fa-channel-link fa-channel-link--email"
              >
                <EmailIcon size={15} />
                <span>{companyDetails.email}</span>
              </button>
            </div>

            {/* Animated Capability Stats */}
            <div className="fa-hero-metrics fa-hero-anim">
              <div className="fa-metric-pill">
                <div className="fa-metric-num">
                  <CountUpNumber target={15} suffix="+" active={introDone} />
                </div>
                <div className="fa-metric-label">Enterprise Solutions</div>
              </div>
              <div className="fa-metric-pill">
                <div className="fa-metric-num">
                  24<span>/7</span>
                </div>
                <div className="fa-metric-label">AI &amp; BPO Ops</div>
              </div>
              <div className="fa-metric-pill">
                <div className="fa-metric-num">
                  <CountUpNumber target={99} suffix="%" active={introDone} />
                </div>
                <div className="fa-metric-label">Delivery Precision</div>
              </div>
            </div>

            {/* Slide Switcher (01 / 02) */}
            <div className="fa-hero-slide-controls fa-hero-anim">
              <div
                className="fa-slide-tabs"
                role="tablist"
                aria-label="Hero Highlights"
              >
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={slideIdx === idx}
                    className={`fa-slide-tab ${
                      slideIdx === idx ? "is-active" : ""
                    }`}
                    onClick={() => setSlideIdx(idx)}
                  >
                    {s.id}
                  </button>
                ))}
              </div>
              <span className="fa-slide-caption">
                Blueprint Telemetry · Slide {currentSlide.id}
              </span>
            </div>
          </div>

          {/* RIGHT SIDE: Blueprint-Only 3D Spatial Architecture Stack */}
          <div ref={stageRef} className="fa-hero-stage">
            <div className="fa-hero-stage-canvas">
              <FlamingoRobotStage
                pointerRef={pointerRef}
                isPaused={forcedPaused}
                scrollProgressRef={scrollProgressRef}
              />
            </div>

            <div className="fa-storyboard-hud" aria-hidden="true">
              <span className="fa-hud-status">
                <span className="fa-hud-pulse" />
                <span>Experience the 3D Layer</span>
              </span>
              <span className="fa-hud-phase">
                HOVER ANY LAYER FOR SERVICES
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroStoryboardSection;
