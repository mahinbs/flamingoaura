import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { appPortfolio, webPortfolio } from "../../../globals/constants";
import { useGsapReveal } from "../../../hooks/useGsapReveal";
import { useServiceQuery } from "../../../context/ServiceQueryContext";
import {
  ArrowRightIcon,
  MobileAppIcon,
  SparklesIcon,
  WebDevIcon,
} from "../../elements/BrandIcons";

const ALL_PROJECTS = [
  ...webPortfolio.slice(0, 3).map((item) => ({
    ...item,
    type: "Web Platform",
    filterKey: "web",
    serviceName: "Web Development Services",
  })),
  ...appPortfolio.slice(0, 3).map((item) => ({
    ...item,
    type: "Mobile App",
    filterKey: "app",
    serviceName: "App Development Services",
  })),
];

function SectionFeaturedWork() {
  const [filter, setFilter] = useState("all");
  const sectionRef = useRef(null);
  const { openServiceQuery } = useServiceQuery();
  useGsapReveal(sectionRef, true);

  const visibleItems =
    filter === "all"
      ? ALL_PROJECTS
      : ALL_PROJECTS.filter((item) => item.filterKey === filter);

  return (
    <section
      id="featured-work"
      ref={sectionRef}
      className="fa-section"
      aria-label="Featured Web and Mobile Applications"
    >
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center fa-reveal">
          <div className="fa-kicker">
            <SparklesIcon size={14} />
            <span>Delivered Solutions</span>
          </div>
          <h2 className="fa-heading">
            Featured{" "}
            <span className="fa-hl" style={{ fontSize: "1.1em" }}>
              Web &amp; App
            </span>{" "}
            Creations
          </h2>
          <p className="fa-lead">
            Explore real digital products and mobile applications engineered for
            performance, clarity, and scale.
          </p>
        </div>

        <div className="fa-filter-bar fa-reveal" role="tablist" aria-label="Portfolio Filter">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={`fa-filter-pill ${filter === "all" ? "is-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All Showcase
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "web"}
            className={`fa-filter-pill ${filter === "web" ? "is-active" : ""}`}
            onClick={() => setFilter("web")}
          >
            <WebDevIcon size={15} />
            <span>Web Platforms</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "app"}
            className={`fa-filter-pill ${filter === "app" ? "is-active" : ""}`}
            onClick={() => setFilter("app")}
          >
            <MobileAppIcon size={15} />
            <span>Mobile Apps</span>
          </button>
        </div>

        <div className="fa-cards-grid-3">
          {visibleItems.map((project) => (
            <article
              key={`${project.filterKey}-${project.id}`}
              className="fa-work-card fa-spotlight-card fa-reveal"
            >
              <div className="fa-work-media">
                <img
                  src={project.img}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                />
                <span className="fa-work-badge">{project.type}</span>
              </div>

              <div className="fa-work-body">
                <h3 className="fa-card-title" style={{ margin: 0, fontSize: 19 }}>
                  {project.title}
                </h3>

                <div className="fa-work-actions">
                  <Link
                    to={`/portfolio/${project.projectId}`}
                    className="fa-btn-ghost"
                    style={{ padding: "8px 14px", fontSize: 12 }}
                  >
                    <span>Case Study</span>
                  </Link>
                  <button
                    type="button"
                    className="fa-btn-primary"
                    style={{ padding: "8px 14px", fontSize: 12 }}
                    onClick={() =>
                      openServiceQuery({
                        category: "Core Digital & AI",
                        serviceName: project.serviceName,
                      })
                    }
                  >
                    <span>Build Similar</span>
                    <ArrowRightIcon size={13} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div
          className="fa-reveal"
          style={{
            marginTop: 34,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <Link to="/web-development" className="fa-btn-ghost">
            <WebDevIcon size={16} />
            <span>View All Web Projects</span>
          </Link>
          <Link to="/app-development" className="fa-btn-ghost">
            <MobileAppIcon size={16} />
            <span>View All Mobile Apps</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default SectionFeaturedWork;
