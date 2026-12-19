import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "../../../elements/BrandIcons";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_MILESTONES = [
  { step: "01", label: "About Flamingo", to: "/about-us" },
  { step: "02", label: "3D Blueprint Core", scrollTo: "hero-3d-section" },
  { step: "03", label: "Global Services", to: "/services" },
  { step: "04", label: "Career Portal", to: "/careers" },
  { step: "05", label: "Contact Us", to: "/contact-us" },
];

function SectionLandingScrollBridge() {
  const bridgeRef = useRef(null);
  const beamRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !bridgeRef.current) return;

    const ctx = gsap.context(() => {
      if (beamRef.current) {
        gsap.fromTo(
          beamRef.current,
          { scaleX: 0.12 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: bridgeRef.current,
              start: "top 90%",
              end: "bottom 20%",
              scrub: 0.4,
            },
          }
        );
      }

      if (trackRef.current) {
        gsap.fromTo(
          trackRef.current,
          { xPercent: -4 },
          {
            xPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: bridgeRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );
      }
    }, bridgeRef);

    return () => ctx.revert();
  }, []);

  const handleScrollDown = () => {
    const el = document.getElementById("hero-3d-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      ref={bridgeRef}
      className="fa-scroll-bridge"
      aria-label="Scroll Transition to 3D Architecture"
    >
      {/* Scroll-Scrubbed Glowing Energy Beam */}
      <div className="fa-scroll-bridge-rail" aria-hidden="true">
        <div ref={beamRef} className="fa-scroll-bridge-beam" />
      </div>

      <div className="fa-container">
        <div className="fa-scroll-bridge-inner">
          <button
            type="button"
            onClick={handleScrollDown}
            className="fa-scroll-cue-btn"
          >
            <span className="fa-scroll-mouse" aria-hidden="true">
              <span className="fa-scroll-wheel" />
            </span>
            <span>Scroll to 3D Blueprint</span>
          </button>

          <div ref={trackRef} className="fa-scroll-milestones">
            {SCROLL_MILESTONES.map((item) =>
              item.scrollTo ? (
                <button
                  key={item.step}
                  type="button"
                  onClick={handleScrollDown}
                  className="fa-milestone-chip"
                >
                  <span className="fa-milestone-num">{item.step}</span>
                  <span>{item.label}</span>
                  <ArrowRightIcon size={12} />
                </button>
              ) : (
                <Link
                  key={item.step}
                  to={item.to}
                  className="fa-milestone-chip"
                >
                  <span className="fa-milestone-num">{item.step}</span>
                  <span>{item.label}</span>
                  <ArrowRightIcon size={12} />
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SectionLandingScrollBridge;
