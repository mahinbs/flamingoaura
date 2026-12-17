import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";
import { ArrowRightIcon, SparklesIcon } from "../../../elements/BrandIcons";

const CAREER_HIGHLIGHTS = [
  {
    title: "AI & Full-Stack Engineering",
    desc: "Build real-time AI calling agents, React platforms, and scalable cloud APIs.",
  },
  {
    title: "SAP & Oracle ERP Consulting",
    desc: "Deliver enterprise SAP SD, MM, FICO, EWM, and Oracle HCM Fusion programs.",
  },
  {
    title: "QA Automation & Operations",
    desc: "Lead Playwright, Tosca, Healthcare RCM, and 24/7 customer operations.",
  },
];

function SectionHomeCareers() {
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, true);

  return (
    <section
      id="careers-overview"
      ref={sectionRef}
      className="fa-section"
      aria-label="Careers at Flamingo"
    >
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center fa-reveal">
          <div className="fa-kicker">
            <SparklesIcon size={14} />
            <span>Careers at Flamingoaura</span>
          </div>
          <h2 className="fa-heading">
            Build Your{" "}
            <span className="fa-hl" style={{ fontSize: "1.08em" }}>
              Career
            </span>{" "}
            With Us
          </h2>
          <p className="fa-lead">
            Explore open vacancies, review complete job descriptions, and submit
            your application directly through our live Career Portal.
          </p>
        </div>

        <div className="fa-cards-grid-3" style={{ marginBottom: 32 }}>
          {CAREER_HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="fa-card fa-spotlight-card fa-reveal"
            >
              <h3 className="fa-card-title">{item.title}</h3>
              <p className="fa-card-text">{item.desc}</p>
            </article>
          ))}
        </div>

        <div
          className="fa-reveal"
          style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}
        >
          <Link to="/careers" className="fa-btn-primary">
            <SparklesIcon size={16} />
            <span>Open Career Portal</span>
            <ArrowRightIcon size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default SectionHomeCareers;
