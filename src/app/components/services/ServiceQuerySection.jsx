import React, { useRef } from "react";
import { companyDetails } from "../../../globals/constants";
import { useGsapReveal } from "../../../hooks/useGsapReveal";
import ServiceQueryForm from "./ServiceQueryForm";
import {
  EmailIcon,
  PhoneIcon,
  SparklesIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

function ServiceQuerySection() {
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, true);

  return (
    <section
      id="service-query"
      ref={sectionRef}
      className="fa-section"
      aria-label="Service Query Form"
    >
      <div className="fa-container">
        <div className="fa-split-grid" style={{ alignItems: "start" }}>
          <div className="fa-reveal">
            <div className="fa-kicker">
              <SparklesIcon size={14} />
              <span>Service Inquiry</span>
            </div>
            <h2 className="fa-heading">
              Ready to Start?{" "}
              <span className="fa-hl" style={{ fontSize: "1.1em" }}>
                Enquire
              </span>{" "}
              Directly
            </h2>
            <p className="fa-lead" style={{ marginBottom: 28 }}>
              Choose the service you are interested in and share your project
              details. Your inquiry goes straight to{" "}
              <strong style={{ color: "var(--fa-white)" }}>
                {companyDetails.email}
              </strong>{" "}
              so our engineering and consulting leads can follow up quickly.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <a
                href={`https://wa.me/${companyDetails.number.replace(
                  /[^0-9]/g,
                  ""
                )}?text=${encodeURIComponent(
                  "Hello Flamingo Aura, I would like to discuss a service inquiry."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="fa-contact-info-card fa-spotlight-card"
                style={{ textDecoration: "none", alignItems: "center" }}
              >
                <span
                  className="fa-contact-info-icon"
                  style={{
                    background: "rgba(37, 211, 102, 0.14)",
                    color: "#25D366",
                  }}
                >
                  <WhatsAppIcon size={20} />
                </span>
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "#25D366",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    WhatsApp Instant Chat
                  </div>
                  <div style={{ color: "var(--fa-white)", fontWeight: 600 }}>
                    {companyDetails.number}
                  </div>
                </div>
              </a>

              <a
                href={`tel:${companyDetails.number}`}
                className="fa-contact-info-card fa-spotlight-card"
                style={{ textDecoration: "none", alignItems: "center" }}
              >
                <span className="fa-contact-info-icon">
                  <PhoneIcon size={20} />
                </span>
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--fa-cyan)",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Direct Phone
                  </div>
                  <div style={{ color: "var(--fa-white)", fontWeight: 600 }}>
                    {companyDetails.number}
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${companyDetails.email}`}
                className="fa-contact-info-card fa-spotlight-card"
                style={{ textDecoration: "none", alignItems: "center" }}
              >
                <span className="fa-contact-info-icon">
                  <EmailIcon size={20} />
                </span>
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--fa-cyan)",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Official Mail
                  </div>
                  <div style={{ color: "var(--fa-white)", fontWeight: 600 }}>
                    {companyDetails.email}
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div className="fa-form-card fa-spotlight-card fa-reveal">
            <h3 className="fa-card-title" style={{ fontSize: 22, marginBottom: 18 }}>
              Request a Service Quote
            </h3>
            <ServiceQueryForm />
          </div>
        </div>
      </div>
    </section>
  );
}

export default ServiceQuerySection;
