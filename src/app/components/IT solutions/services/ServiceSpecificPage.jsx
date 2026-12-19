import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Banner from "../../../sections/common/banner";
import banner from "../../../../assets/images/servicesbanner.webp";
import {
  findServiceByNameOrSlug,
  SERVICES_CATALOG,
  TARGET_REGIONS,
} from "../../../../globals/servicesCatalog";
import { useServiceQuery } from "../../../../context/ServiceQueryContext";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  SparklesIcon,
} from "../../../elements/BrandIcons";

function ServiceSpecificPage() {
  const { serviceSlug } = useParams();
  const { openServiceQuery } = useServiceQuery();

  const service = findServiceByNameOrSlug(serviceSlug);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  // If user visits /services/web-development-services or /services/app-development-services,
  // redirect cleanly to their dedicated landing pages
  if (service.route !== `/services/${service.slug}`) {
    return <Navigate to={service.route} replace />;
  }

  const relatedServices = SERVICES_CATALOG.filter(
    (item) => item.category === service.category && item.slug !== service.slug
  );

  return (
    <>
      <Banner _data={{ img: banner, title: service.title }} />

      <section className="fa-section fa-section--navy" aria-label={service.title}>
        <div className="fa-container">
          <div style={{ marginBottom: 24 }}>
            <Link
              to="/services"
              className="fa-btn-ghost"
              style={{ padding: "8px 14px", fontSize: 12.5 }}
            >
              ← Back to All Services
            </Link>
          </div>

          <div className="fa-split-grid" style={{ alignItems: "start" }}>
            <div>
              <div className="fa-kicker">
                <SparklesIcon size={14} />
                <span>{service.category}</span>
              </div>
              <h2 className="fa-heading">{service.title}</h2>
              <p
                className="fa-lead"
                style={{ color: "var(--fa-white)", marginBottom: 18 }}
              >
                {service.tagline}
              </p>
              <p className="fa-lead" style={{ marginBottom: 28 }}>
                {service.overview}
              </p>

              <div className="fa-pillar-tags" style={{ marginBottom: 28 }}>
                {service.highlights.map((tag) => (
                  <span key={tag} className="fa-chip" style={{ color: "var(--fa-cyan)" }}>
                    {tag}
                  </span>
                ))}
              </div>

              <div className="fa-hero-actions">
                <button
                  type="button"
                  className="fa-btn-primary"
                  onClick={() =>
                    openServiceQuery({
                      category: service.category,
                      serviceName: service.title,
                    })
                  }
                >
                  <span>Request Consultation</span>
                  <ArrowRightIcon size={15} />
                </button>

                <Link to="/contact-us" className="fa-btn-ghost">
                  <span>Contact Our Team</span>
                </Link>
              </div>
            </div>

            <div className="fa-form-card fa-spotlight-card">
              <div className="fa-kicker">Scope &amp; Deliverables</div>
              <h3 className="fa-card-title" style={{ fontSize: 22, marginBottom: 18 }}>
                What We Deliver
              </h3>

              <ul
                style={{
                  listStyle: "none",
                  margin: "0 0 24px",
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      color: "rgba(245, 247, 250, 0.9)",
                      fontSize: 15,
                      lineHeight: 1.55,
                    }}
                  >
                    <span style={{ color: "var(--fa-cyan)", marginTop: 2, flexShrink: 0 }}>
                      <CheckCircleIcon size={17} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  paddingTop: 18,
                  borderTop: "1px solid var(--fa-border)",
                }}
              >
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--fa-pink)",
                    marginBottom: 10,
                  }}
                >
                  Global Delivery Coverage
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {TARGET_REGIONS.map((r) => (
                    <span key={r.code} className="fa-chip">
                      {r.code}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {relatedServices.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <div className="fa-kicker">More in {service.category}</div>
              <h3 className="fa-heading" style={{ fontSize: "1.65rem", marginBottom: 22 }}>
                Related Capabilities
              </h3>
              <div className="fa-cards-grid-3">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={rel.route}
                    className="fa-card fa-spotlight-card"
                    style={{ textDecoration: "none", justifyContent: "space-between" }}
                  >
                    <div>
                      <h4 className="fa-card-title">{rel.title}</h4>
                      <p className="fa-card-text">{rel.tagline}</p>
                    </div>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 16,
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--fa-cyan)",
                      }}
                    >
                      <span>View Service</span>
                      <ArrowRightIcon size={14} />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default ServiceSpecificPage;
