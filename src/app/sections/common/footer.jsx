import { NavLink } from "react-router-dom";
import { companyDetails } from "../../../globals/constants";
import { useDesignMode } from "../../../context/DesignModeContext";
import { useServiceQuery } from "../../../context/ServiceQueryContext";
import {
  ArrowRightIcon,
  EmailIcon,
  LocationIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

function Footer() {
  const { designMode } = useDesignMode();
  const { openServiceQuery } = useServiceQuery();

  if (designMode === "original") {
    return (
      <footer className="site-footer footer-dark" style={{ background: "gray" }}>
        <div className="footer-top">
          <div className="container">
            <div className="sx-f-copy">
              © {new Date().getFullYear()} by{" "}
              <NavLink to="/">Flamingoaura Private Limited.</NavLink> All rights
              reserved.
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="fa-footer">
      <div className="fa-container">
        <div className="fa-footer-grid">
          <div>
            <NavLink
              to="/"
              className="fa-brand-link"
              style={{ marginBottom: 20 }}
            >
              <img
                src="/logo-mark.png"
                alt="Flamingoaura Private Limited"
                style={{ height: 56, width: "auto" }}
              />
              <span className="fa-brand-text">
                <span className="fa-brand-name">
                  Flamingoaura Private Limited
                </span>
              </span>
            </NavLink>
            <p className="fa-lead" style={{ maxWidth: 420, fontSize: 15 }}>
              Empowering growth through innovation and commitment. At Flamingo,
              we deliver solutions that drive success and build lasting
              partnerships. Your journey, our expertise.
            </p>
            <div
              style={{
                marginTop: 24,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                <span className="fa-contact-info-icon" style={{ borderRadius: "50%" }}>
                  <PhoneIcon size={18} />
                </span>
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--fa-muted)",
                    }}
                  >
                    Contact us 24/7
                  </div>
                  <a
                    href={`tel:${companyDetails.number}`}
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: "var(--fa-white)",
                      textDecoration: "none",
                    }}
                  >
                    {companyDetails.number}
                  </a>
                </div>
              </div>

              <a
                href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="fa-btn-ghost"
                style={{ padding: "10px 16px", fontSize: 13 }}
              >
                <WhatsAppIcon size={17} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div>
            <h4
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: "var(--fa-white)",
                marginBottom: 18,
              }}
            >
              Explore
            </h4>
            <ul className="fa-footer-nav">
              <li>
                <NavLink to="/">Home</NavLink>
              </li>
              <li>
                <NavLink to="/services">All Services</NavLink>
              </li>
              <li>
                <NavLink to="/web-development">Web Development</NavLink>
              </li>
              <li>
                <NavLink to="/app-development">App Development</NavLink>
              </li>
              <li>
                <NavLink to="/careers">Career Portal</NavLink>
              </li>
              <li>
                <NavLink to="/about-us">About Us</NavLink>
              </li>
              <li>
                <NavLink to="/contact-us">Contact Us</NavLink>
              </li>
              <li>
                <NavLink to="/inquiries">Excel &amp; Leads Export</NavLink>
              </li>
            </ul>
          </div>

          <div>
            <h4
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: "var(--fa-white)",
                marginBottom: 18,
              }}
            >
              Direct Connect
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="fa-contact-info-card">
                <span className="fa-contact-info-icon">
                  <PhoneIcon size={18} />
                </span>
                <div>
                  <a
                    href={`tel:${companyDetails.number}`}
                    style={{
                      color: "var(--fa-white)",
                      textDecoration: "none",
                      fontWeight: 500,
                    }}
                  >
                    {companyDetails.number}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  openServiceQuery({
                    category: "Direct Mail Inquiry",
                    serviceName: "General Consultation",
                  })
                }
                className="fa-contact-info-card"
                style={{
                  width: "100%",
                  textAlign: "left",
                  cursor: "pointer",
                  alignItems: "center",
                }}
              >
                <span className="fa-contact-info-icon">
                  <EmailIcon size={18} />
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "var(--fa-white)", fontWeight: 500 }}>
                    {companyDetails.email}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--fa-cyan)" }}>
                    Click to send direct inquiry
                  </div>
                </div>
              </button>

              <div className="fa-contact-info-card">
                <span className="fa-contact-info-icon">
                  <LocationIcon size={18} />
                </span>
                <div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--fa-muted)" }}>
                    {companyDetails.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="fa-footer-bottom">
          <div style={{ fontSize: 14, color: "var(--fa-muted)" }}>
            © {new Date().getFullYear()} by{" "}
            <NavLink
              to="/"
              style={{ color: "var(--fa-cyan)", textDecoration: "none" }}
            >
              Flamingoaura Private Limited.
            </NavLink>{" "}
            All rights reserved.
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a
              href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="fa-btn-ghost"
              style={{ padding: "8px 14px", fontSize: 12 }}
            >
              <WhatsAppIcon size={15} />
              <span>WhatsApp</span>
            </a>
            <a
              href={`mailto:${companyDetails.email}`}
              className="fa-btn-ghost"
              style={{ padding: "8px 14px", fontSize: 12 }}
            >
              <EmailIcon size={15} />
              <span>Mail App</span>
            </a>
            <button
              type="button"
              onClick={() =>
                openServiceQuery({
                  category: "General Consultation",
                  serviceName: "Custom Digital Transformation",
                })
              }
              className="fa-btn-primary"
              style={{ padding: "8px 14px", fontSize: 12 }}
            >
              <span>Request Quote</span>
              <ArrowRightIcon size={14} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
