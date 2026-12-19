import React from "react";
import { useParams, Link } from "react-router-dom";
import { portfolioDetails } from "../../../globals/constants";
import ItodoImage from "../../elements/itodo-img";

const PortfolioDetails = () => {
  const { id } = useParams();
  const project = portfolioDetails[id];

  if (!project) {
    return (
      <section className="fa-section" style={{ paddingTop: 160 }}>
        <div className="fa-container" style={{ textAlign: "center" }}>
          <h2 className="fa-heading">Project Not Found</h2>
          <p className="fa-lead" style={{ marginBottom: 28 }}>
            The project you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link to="/web-development" className="fa-btn-primary">
            Back to Portfolio
          </Link>
        </div>
      </section>
    );
  }

  const backRoute =
    project.category === "App Development"
      ? "/app-development"
      : "/web-development";

  return (
    <div style={{ backgroundColor: "var(--fa-black)", color: "var(--fa-white)" }}>
      {/* Hero Section */}
      <section
        className="fa-section fa-section--navy"
        style={{ paddingTop: 150, paddingBottom: 80 }}
      >
        <div className="fa-container">
          <div className="fa-split-grid">
            <div>
              <div className="fa-kicker">{project.category}</div>
              <h1 className="fa-heading" style={{ fontSize: "clamp(2rem, 3.8vw, 3.2rem)" }}>
                {project.title}
              </h1>
              <p className="fa-lead" style={{ marginBottom: 24 }}>
                {project.overview}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 28 }}>
                <span
                  style={{
                    background: "var(--fa-surface)",
                    border: "1px solid var(--fa-border)",
                    padding: "8px 14px",
                    borderRadius: 999,
                    fontSize: 13,
                    color: "var(--fa-cyan)",
                  }}
                >
                  Duration: {project.duration}
                </span>
                <span
                  style={{
                    background: "var(--fa-surface)",
                    border: "1px solid var(--fa-border)",
                    padding: "8px 14px",
                    borderRadius: 999,
                    fontSize: 13,
                    color: "var(--fa-cyan)",
                  }}
                >
                  Team: {project.team}
                </span>
              </div>
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fa-btn-primary"
                >
                  <span>View Live Project</span>
                  <i className="fa fa-external-link" aria-hidden="true" />
                </a>
              )}
            </div>
            <div className="fa-media-frame">
              <ItodoImage
                src={project.img}
                alt={project.title}
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="fa-section">
        <div className="fa-container">
          <div className="fa-section-head fa-section-head--center">
            <div className="fa-kicker">Tools &amp; Technologies Used</div>
            <h2 className="fa-heading">Technology Stack</h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: 16,
            }}
          >
            {project.techStack.map((tech) => (
              <div
                key={tech}
                className="fa-card"
                style={{ padding: "20px 22px", textAlign: "center" }}
              >
                <span style={{ fontWeight: 600, color: "var(--fa-white)" }}>
                  {tech}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="fa-section fa-section--navy">
        <div className="fa-container">
          <div className="fa-section-head fa-section-head--center">
            <div className="fa-kicker">What Makes It Special</div>
            <h2 className="fa-heading">Key Features</h2>
          </div>
          <div className="fa-cards-grid-3">
            {project.features.map((feature) => (
              <div key={feature} className="fa-card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <i
                    className="fa fa-check-circle"
                    style={{ color: "var(--fa-cyan)" }}
                    aria-hidden="true"
                  />
                  <span style={{ fontWeight: 600, color: "var(--fa-white)" }}>
                    {feature}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Challenge / Process / Solution */}
      <section className="fa-section">
        <div className="fa-container">
          <div className="fa-cards-grid-3">
            <article className="fa-card">
              <div className="fa-kicker">What We Had to Solve</div>
              <h3 className="fa-card-title">The Challenge</h3>
              <p className="fa-card-text">{project.challenge}</p>
            </article>
            <article className="fa-card">
              <div className="fa-kicker">How We Approached It</div>
              <h3 className="fa-card-title">Our Process</h3>
              <p className="fa-card-text">{project.process}</p>
            </article>
            <article className="fa-card">
              <div className="fa-kicker">What We Delivered</div>
              <h3 className="fa-card-title">The Solution</h3>
              <p className="fa-card-text">{project.solution}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="fa-section fa-section--navy">
        <div className="fa-container" style={{ textAlign: "center" }}>
          <h2 className="fa-heading">Ready to Start Your Project?</h2>
          <p className="fa-lead" style={{ marginBottom: 28 }}>
            Let&apos;s discuss how we can help bring your vision to life.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
            <Link to="/contact-us" className="fa-btn-primary">
              Get In Touch
            </Link>
            <Link to={backRoute} className="fa-btn-ghost">
              View More Projects
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PortfolioDetails;
