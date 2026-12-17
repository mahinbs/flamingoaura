import React from "react";
import { Link } from "react-router-dom";
import landingImg from "../../../../assets/images/welcome-flamingo-hero.jpg";
import { ArrowRightIcon, SparklesIcon } from "../../../elements/BrandIcons";

const ABOUT_FLAMINGO_HIGHLIGHTS = [
  {
    num: "01",
    title: "AI, Web & Mobile Engineering",
    text: "Custom full-stack web platforms, iOS/Android mobile apps, and 24/7 AI voice calling built for enterprise scale.",
  },
  {
    num: "02",
    title: "SAP, Oracle HCM & QA Automation",
    text: "Certified consulting across SAP SD, MM, FICO, EWM, ABAP & HANA alongside Playwright, Tosca & API QA.",
  },
  {
    num: "03",
    title: "Healthcare RCM & BPO Operations",
    text: "Accurate ICD-10/CPT medical coding, claims billing, and round-the-clock voice, chat, and AI-enabled support.",
  },
  {
    num: "04",
    title: "Global Delivery Commitment",
    text: "Founded by passionate engineers delivering measurable ROI across India, USA, UK, UAE, Qatar, Canada & Australia.",
  },
];

function SectionWelcomeLanding() {
  const scrollTo3DHero = () => {
    const el = document.getElementById("hero-3d-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="welcome-flamingo"
      className="fa-welcome-landing"
      aria-label="Welcome to Flamingo"
    >
      <div className="fa-hero-ambient" aria-hidden="true">
        <div className="fa-hero-grid-lines" />
        <div className="fa-hero-glow-pink" />
        <div className="fa-hero-glow-cyan" />
      </div>

      <div className="fa-hero-container">
        <div className="fa-welcome-grid">
          <div className="fa-welcome-content">
            <div className="fa-hero-eyebrow">
              <span className="fa-hero-eyebrow-dot" />
              <span>Flamingoaura Private Limited</span>
            </div>

            <h1 className="fa-welcome-title">
              Welcome to{" "}
              <span className="fa-hl" style={{ fontSize: "1.08em" }}>
                Flamingo
              </span>
            </h1>

            <p className="fa-welcome-desc">
              At Flamingo, we are dedicated to revolutionizing technology through
              innovative and intelligent digital solutions. Founded by a team of
              passionate professionals, we combine AI-driven voice automation,
              custom web &amp; mobile engineering, SAP &amp; Oracle ERP, QA
              automation, and enterprise BPO operations to empower ambitious
              businesses worldwide.
            </p>

            <div className="fa-hero-actions">
              <button
                type="button"
                onClick={scrollTo3DHero}
                className="fa-btn-primary"
              >
                <SparklesIcon size={16} />
                <span>Experience 3D Architecture</span>
              </button>

              <Link to="/about-us" className="fa-btn-ghost">
                <span>About Flamingo</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>

          <div className="fa-welcome-visual">
            <img
              src={landingImg}
              alt="Flamingoaura 3D Isometric Digital Architecture"
              className="fa-welcome-visual-img"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>

        {/* About Flamingo Highlights */}
        <div
          className="fa-welcome-highlights-wrap"
          aria-label="About Flamingoaura Highlights"
        >
          <div className="fa-welcome-highlights-bar">
            <div className="fa-kicker" style={{ marginBottom: 0 }}>
              <SparklesIcon size={14} />
              <span>About Flamingoaura</span>
            </div>
            <Link to="/about-us" className="fa-welcome-highlights-link">
              <span>Explore Company Story</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="fa-welcome-highlights">
            {ABOUT_FLAMINGO_HIGHLIGHTS.map((item) => (
              <div
                key={item.num}
                className="fa-welcome-highlight-card fa-spotlight-card"
              >
                <div className="fa-welcome-highlight-head">
                  <span className="fa-pillar-num">{item.num}</span>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SectionWelcomeLanding;
