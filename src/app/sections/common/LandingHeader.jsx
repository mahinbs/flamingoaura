import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { loadScript } from "../../../globals/constants";
import { useDesignMode } from "../../../context/DesignModeContext";
import { useServiceQuery } from "../../../context/ServiceQueryContext";
import { ArrowRightIcon, EmailIcon } from "../../elements/BrandIcons";

function LandingHeader({
  homeRef,
  aboutRef,
  servicesRef,
  contactRef,
  scrollToSection,
}) {
  const [isActive, setIsActive] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { designMode } = useDesignMode();
  const { openServiceQuery } = useServiceQuery();

  function toggleNavClass() {
    setIsActive((prev) => !prev);
  }

  useEffect(() => {
    if (designMode === "original") {
      loadScript("js/mobilenav.js");
    }
  }, [designMode]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Home", ref: homeRef },
    { label: "Services", ref: servicesRef },
    { label: "About us", ref: aboutRef },
    { label: "Contact Us", ref: contactRef },
  ];

  return (
    <header className={`fa-header ${isScrolled ? "is-scrolled" : ""}`}>
      <div className="fa-header-inner">
        <Link to="/" className="fa-brand-link" onClick={() => setIsActive(false)}>
          <img
            src="/logo-mark.png"
            alt="Flamingoaura Private Limited"
            className="fa-brand-mark"
          />
          <span className="fa-brand-text">
            <span className="fa-brand-name">Flamingoaura Private Limited</span>
          </span>
        </Link>

        <nav className="fa-nav-desktop" aria-label="Landing Navigation">
          <ul className="fa-nav-list">
            {navLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={`#${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className="fa-nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.ref);
                    setIsActive(false);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/services" className="fa-nav-link">
                All Services
              </Link>
            </li>
            <li>
              <Link to="/careers" className="fa-nav-link">
                Careers
              </Link>
            </li>
          </ul>
        </nav>

        <div className="fa-header-actions">
          <button
            type="button"
            className="fa-nav-cta"
            onClick={() => scrollToSection(contactRef)}
          >
            <span>Get Started</span>
            <ArrowRightIcon size={15} />
          </button>
        </div>

        <button
          type="button"
          className={`fa-mobile-toggle ${isActive ? "is-open" : ""}`}
          aria-label="Toggle navigation"
          aria-expanded={isActive}
          onClick={toggleNavClass}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div className={`fa-mobile-drawer ${isActive ? "is-open" : ""}`}>
        <ul>
          {navLinks.map((item) => (
            <li key={item.label}>
              <a
                href={`#${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.ref);
                  setIsActive(false);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <Link to="/services" onClick={() => setIsActive(false)}>
              All Services
            </Link>
          </li>
          <li>
            <Link to="/careers" onClick={() => setIsActive(false)}>
              Career Portal
            </Link>
          </li>
        </ul>
        <div style={{ marginTop: 16 }}>
          <button
            type="button"
            className="fa-btn-primary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => {
              setIsActive(false);
              openServiceQuery({
                category: "Direct Mail Inquiry",
                serviceName: "General Consultation",
              });
            }}
          >
            <EmailIcon size={16} />
            <span>Direct Mail / Enquire</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default LandingHeader;
