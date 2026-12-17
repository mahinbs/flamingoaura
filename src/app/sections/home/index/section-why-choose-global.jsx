import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";
import { TARGET_REGIONS } from "../../../../globals/servicesCatalog";
import { useServiceQuery } from "../../../../context/ServiceQueryContext";
import { CountryFlag } from "../../../elements/CountryFlags";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CloseIcon,
  SparklesIcon,
} from "../../../elements/BrandIcons";

const WHY_CHOOSE_PILLARS = [
  {
    num: "01",
    title: "Global Delivery Across USA, UK, UAE, Qatar, Canada & Australia",
    description:
      "Time-zone aligned engineering, SAP/Oracle consulting, and 24/7 operations teams dedicated to enterprises across North America, Europe, the Gulf, and APAC.",
  },
  {
    num: "02",
    title: "Unified Technology & Business Stack",
    description:
      "From AI voice agents and custom web/mobile apps to SAP FICO, Oracle HCM Fusion, Playwright QA, Healthcare RCM, and BPO—delivered under one accountable partner.",
  },
];

function SectionWhyChooseGlobal() {
  const sectionRef = useRef(null);
  const closeBtnRef = useRef(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const { openServiceQuery } = useServiceQuery();

  useGsapReveal(sectionRef, true);

  useEffect(() => {
    if (!selectedRegion) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedRegion(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    const timer = window.setTimeout(() => {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      }
    }, 30);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedRegion]);

  const handleEnquireRegion = (region) => {
    setSelectedRegion(null);
    openServiceQuery({
      category: "Global Enterprise Delivery",
      serviceName: `Enterprise Solutions — ${region.headline}`,
    });
  };

  return (
    <section
      id="why-choose-us"
      ref={sectionRef}
      className="fa-section fa-why-global-section"
      aria-label="Why Choose Us"
    >
      <div className="fa-why-cosmic-bg" aria-hidden="true">
        <div className="fa-why-cosmic-aura fa-why-cosmic-aura--tl" />
        <div className="fa-why-cosmic-aura fa-why-cosmic-aura--br" />
        <div className="fa-why-horizon-glow" />
      </div>

      <div className="fa-container" style={{ position: "relative", zIndex: 2 }}>
        <div className="fa-section-head fa-section-head--center fa-reveal">
          <div className="fa-kicker">
            <SparklesIcon size={14} />
            <span>Why Choose Us</span>
          </div>
          <h2 className="fa-heading">
            Engineered for{" "}
            <span className="fa-hl" style={{ fontSize: "1.08em" }}>
              Global
            </span>{" "}
            Enterprises
          </h2>
          <p className="fa-lead">
            Organizations across the{" "}
            <strong style={{ color: "var(--fa-white)" }}>
              USA, UK, UAE, Qatar, Canada, and Australia
            </strong>{" "}
            partner with Flamingoaura for reliable software engineering, AI
            automation, ERP consulting, and 24/7 managed operations.
          </p>
        </div>

        {/* 6 Cinematic Clickable Country Cards (4:5 Ratio) */}
        <div className="fa-regions-grid fa-reveal">
          {TARGET_REGIONS.map((region) => (
            <button
              key={region.code}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className="fa-region-card"
              aria-haspopup="dialog"
              aria-label={`View ${region.headline} enterprise services`}
            >
              <img
                src={region.image}
                alt={region.alt}
                className={`fa-region-card-bg${
                  region.twilightTint ? " fa-region-card-bg--twilight" : ""
                }`}
                style={{ objectPosition: region.objectPosition || "center" }}
                loading="lazy"
                decoding="async"
              />
              <div className="fa-region-card-scrim" aria-hidden="true" />
              <div className="fa-region-card-wave" aria-hidden="true" />

              <div className="fa-region-card-top">
                <span className="fa-region-badge">{region.code}</span>
                <span className="fa-region-flag-wrap">
                  <CountryFlag code={region.code} size={26} />
                </span>
              </div>

              <div className="fa-region-card-body">
                <h3 className="fa-region-title">{region.label}</h3>
                <span className="fa-region-accent-bar" aria-hidden="true" />
                <p className="fa-region-desc">{region.note}</p>
                <span className="fa-region-cta-hint">
                  <span>Explore Region</span>
                  <ArrowRightIcon size={13} />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* 2 Feature Sections Below the Country Cards */}
        <div className="fa-why-global-grid">
          {WHY_CHOOSE_PILLARS.map((item) => (
            <article
              key={item.num}
              className="fa-global-feature-card fa-spotlight-card fa-reveal"
            >
              <div className="fa-global-feature-top">
                <span className="fa-pillar-num">{item.num}</span>
                <span style={{ color: "var(--fa-cyan)" }}>
                  <CheckCircleIcon size={20} />
                </span>
              </div>
              <h3 className="fa-card-title">{item.title}</h3>
              <p className="fa-card-text">{item.description}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Country Detail Modal Popup (16:9 Photographic Header Backdrop) */}
      {selectedRegion && (
        <div
          className="fa-modal-backdrop fa-region-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedRegion(null);
            }
          }}
        >
          <div
            className="fa-region-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fa-region-modal-title"
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="fa-modal-close fa-region-modal-close"
              onClick={() => setSelectedRegion(null)}
              aria-label="Close country details popup"
            >
              <CloseIcon size={18} />
            </button>

            <div className="fa-region-modal-hero">
              <img
                src={selectedRegion.image}
                alt={selectedRegion.alt}
                className={`fa-region-modal-hero-img${
                  selectedRegion.twilightTint
                    ? " fa-region-modal-hero-img--twilight"
                    : ""
                }`}
                style={{
                  objectPosition: selectedRegion.modalObjectPosition || "center",
                }}
                decoding="async"
              />
              <div className="fa-region-modal-hero-overlay" aria-hidden="true" />

              <div className="fa-region-modal-hero-content">
                <div className="fa-region-modal-meta">
                  <span className="fa-region-badge">{selectedRegion.code}</span>
                  <span className="fa-region-flag-wrap fa-region-flag-wrap--lg">
                    <CountryFlag code={selectedRegion.code} size={32} />
                  </span>
                </div>

                <h3
                  id="fa-region-modal-title"
                  className="fa-region-modal-title"
                >
                  {selectedRegion.headline}
                </h3>

                <p className="fa-region-modal-lead">{selectedRegion.note}</p>
              </div>
            </div>

            <div className="fa-region-modal-body">
              <p className="fa-region-modal-sub">
                {selectedRegion.deliveryNote}
              </p>

              <div className="fa-region-modal-services-head">
                Relevant Enterprise Services
              </div>

              <div className="fa-region-modal-services">
                {selectedRegion.services.map((srv) => (
                  <Link
                    key={srv.title}
                    to={srv.to}
                    className="fa-region-modal-service-link"
                    onClick={() => setSelectedRegion(null)}
                  >
                    <span>{srv.title}</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                ))}
              </div>

              <div className="fa-region-modal-actions">
                <button
                  type="button"
                  onClick={() => handleEnquireRegion(selectedRegion)}
                  className="fa-btn-primary"
                >
                  <SparklesIcon size={15} />
                  <span>Enquire for {selectedRegion.label}</span>
                </button>
                <Link
                  to="/services"
                  className="fa-btn-ghost"
                  onClick={() => setSelectedRegion(null)}
                >
                  <span>Explore All Services</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default SectionWhyChooseGlobal;
