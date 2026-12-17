import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  companyDetails,
  loadScript,
  serviceCategories,
} from "../../../globals/constants";
import { getServiceTargetRoute } from "../../../globals/servicesCatalog";
import { useDesignMode } from "../../../context/DesignModeContext";
import { useServiceQuery } from "../../../context/ServiceQueryContext";
import {
  ArrowRightIcon,
  EmailIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

const CATEGORIZED_SERVICES_MENU = [
  {
    heading: "Core Digital & AI",
    items: [
      { label: "Web Development", to: "/web-development" },
      { label: "App Development", to: "/app-development" },
      {
        label: "AI-Powered Calling Solutions",
        to: "/services/ai-powered-calling-solutions",
      },
    ],
  },
  ...serviceCategories.map((cat) => ({
    heading: cat.heading,
    items: cat.services.map((srv) => ({
      label: srv.name,
      to: getServiceTargetRoute(srv.name),
    })),
  })),
];

function Header1() {
  const [isActive, setIsActive] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const location = useLocation();
  const { designMode } = useDesignMode();
  const { openServiceQuery } = useServiceQuery();

  function toggleNavClass() {
    setIsActive((prev) => !prev);
  }

  useEffect(() => {
    setIsActive(false);
    setServicesOpen(false);
    setMobileServicesOpen(false);
  }, [location.pathname, location.hash]);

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

  if (designMode === "original") {
    return (
      <header
        className={
          "header-style1 site-header  mobile-sider-drawer-menu " +
          (isActive ? "active" : "")
        }
      >
        <div className="sticky-header main-bar-wraper navbar-expand-lg">
          <div className="main-bar">
            <div className="container clearfix">
              <Link to="/" className="logo-header">
                <img
                  src="/logo-mark.png"
                  alt="Flamingoaura Private Limited"
                  className="header-logo-main"
                  style={{ height: "3.8rem", width: "auto" }}
                />
              </Link>
              <button
                id="mobile-side-drawer"
                className="navbar-toggler collapsed"
                onClick={toggleNavClass}
              >
                <span className="sr-only">Toggle navigation</span>
                <span className="icon-bar icon-bar-first" />
                <span className="icon-bar icon-bar-two" />
                <span className="icon-bar icon-bar-three" />
              </button>
              <div className="header-nav navbar-collapse collapse d-flex justify-content-end collapse ">
                <ul className=" nav navbar-nav ">
                  <li className={location.pathname === "/" ? "active" : ""}>
                    <NavLink to="/" onClick={() => setIsActive(false)}>
                      Home
                    </NavLink>
                  </li>
                  <li
                    className={
                      location.pathname === "/services" ? "active" : ""
                    }
                  >
                    <NavLink to="/services" onClick={() => setIsActive(false)}>
                      Services
                    </NavLink>
                  </li>
                  <li
                    className={
                      location.pathname === "/careers" ? "active" : ""
                    }
                  >
                    <NavLink to="/careers" onClick={() => setIsActive(false)}>
                      Careers
                    </NavLink>
                  </li>
                  <li
                    className={
                      location.pathname === "/about-us" ? "active" : ""
                    }
                  >
                    <NavLink to="/about-us" onClick={() => setIsActive(false)}>
                      About us
                    </NavLink>
                  </li>
                  <li
                    className={
                      location.pathname === "/contact-us" ? "active" : ""
                    }
                  >
                    <NavLink
                      to="/contact-us"
                      onClick={() => setIsActive(false)}
                    >
                      Contact Us
                    </NavLink>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  const isServicesRoute =
    location.pathname === "/services" ||
    location.pathname === "/web-development" ||
    location.pathname === "/app-development";

  const handleDirectMail = () => {
    setIsActive(false);
    openServiceQuery({
      category: "Direct Mail Inquiry",
      serviceName: "General Consultation",
    });
  };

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

        <nav className="fa-nav-desktop" aria-label="Main Navigation">
          <ul className="fa-nav-list">
            <li>
              <NavLink
                to="/"
                className={({ isActive: active }) =>
                  `fa-nav-link ${active ? "active" : ""}`
                }
              >
                Home
              </NavLink>
            </li>

            {/* Services Hover Mega-Dropdown (categorizes Web, App, AI, ERP, SAP, QA, Healthcare, BPO) */}
            <li
              className={`fa-nav-dropdown-wrap ${servicesOpen ? "is-open" : ""}`}
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <NavLink
                to="/services"
                className={() =>
                  `fa-nav-link fa-nav-link--dropdown ${
                    isServicesRoute ? "active" : ""
                  }`
                }
                aria-haspopup="true"
                aria-expanded={servicesOpen}
                onFocus={() => setServicesOpen(true)}
              >
                <span>All Services</span>
                <span className="fa-nav-caret" aria-hidden="true" />
              </NavLink>

              <div
                className={`fa-services-megamenu ${
                  servicesOpen ? "is-open" : ""
                }`}
                role="menu"
                aria-label="Categorized Services"
              >
                <div className="fa-megamenu-head">
                  <div>
                    <span className="fa-megamenu-kicker">
                      Categorized Capabilities
                    </span>
                    <strong className="fa-megamenu-title">
                      Explore All Flamingo Aura Services
                    </strong>
                  </div>
                  <Link
                    to="/services"
                    className="fa-btn-ghost fa-megamenu-all-btn"
                    onClick={() => setServicesOpen(false)}
                  >
                    <span>View All Services</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                </div>

                <div className="fa-megamenu-grid">
                  {CATEGORIZED_SERVICES_MENU.map((cat) => (
                    <div key={cat.heading} className="fa-megamenu-col">
                      <div className="fa-megamenu-cat">{cat.heading}</div>
                      <ul className="fa-megamenu-items">
                        {cat.items.map((item) => (
                          <li key={`${cat.heading}-${item.label}`}>
                            <Link
                              to={item.to}
                              className="fa-megamenu-link"
                              onClick={() => setServicesOpen(false)}
                            >
                              <span>{item.label}</span>
                              <ArrowRightIcon size={12} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </li>

            <li>
              <NavLink
                to="/careers"
                className={({ isActive: active }) =>
                  `fa-nav-link ${active ? "active" : ""}`
                }
              >
                Careers
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/about-us"
                className={({ isActive: active }) =>
                  `fa-nav-link ${active ? "active" : ""}`
                }
              >
                About Us
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/contact-us"
                className={({ isActive: active }) =>
                  `fa-nav-link ${active ? "active" : ""}`
                }
              >
                Contact
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="fa-header-actions">
          <a
            href={`tel:${companyDetails.number}`}
            aria-label={`Call ${companyDetails.number}`}
            title={`Call ${companyDetails.number}`}
            className="fa-header-icon-btn fa-header-icon-btn--phone"
          >
            <PhoneIcon size={16} />
          </a>

          <button
            type="button"
            onClick={handleDirectMail}
            aria-label={`Send Direct Mail to ${companyDetails.email}`}
            title={`Direct Mail (${companyDetails.email})`}
            className="fa-header-icon-btn fa-header-icon-btn--email"
          >
            <EmailIcon size={16} />
          </button>

          <a
            href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="WhatsApp"
            className="fa-header-icon-btn fa-header-icon-btn--whatsapp"
          >
            <WhatsAppIcon size={16} />
          </a>

          <button
            type="button"
            onClick={handleDirectMail}
            className="fa-nav-cta"
          >
            <span>Enquire Now</span>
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
          <li>
            <NavLink
              to="/"
              className={({ isActive: active }) => (active ? "active" : "")}
              onClick={() => setIsActive(false)}
            >
              Home
            </NavLink>
          </li>

          <li>
            <div className="fa-mobile-services-row">
              <NavLink
                to="/services"
                className={() => (isServicesRoute ? "active" : "")}
                onClick={() => setIsActive(false)}
                style={{ flex: 1, borderBottom: "none" }}
              >
                All Services
              </NavLink>
              <button
                type="button"
                className={`fa-mobile-expand-btn ${
                  mobileServicesOpen ? "is-open" : ""
                }`}
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                aria-expanded={mobileServicesOpen}
                aria-label="Toggle service categories"
              >
                {mobileServicesOpen ? "−" : "+"}
              </button>
            </div>

            {mobileServicesOpen && (
              <div className="fa-mobile-services-cats">
                {CATEGORIZED_SERVICES_MENU.map((cat) => (
                  <div key={cat.heading} className="fa-mobile-cat-group">
                    <div className="fa-mobile-cat-title">{cat.heading}</div>
                    {cat.items.map((item) => (
                      <Link
                        key={`${cat.heading}-${item.label}`}
                        to={item.to}
                        className="fa-mobile-cat-link"
                        onClick={() => setIsActive(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </li>

          <li>
            <NavLink
              to="/careers"
              className={({ isActive: active }) => (active ? "active" : "")}
              onClick={() => setIsActive(false)}
            >
              Career Portal
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/about-us"
              className={({ isActive: active }) => (active ? "active" : "")}
              onClick={() => setIsActive(false)}
            >
              About Us
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/contact-us"
              className={({ isActive: active }) => (active ? "active" : "")}
              onClick={() => setIsActive(false)}
            >
              Contact
            </NavLink>
          </li>
        </ul>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
          <button
            type="button"
            className="fa-btn-primary"
            style={{ flex: 1, justifyContent: "center" }}
            onClick={handleDirectMail}
          >
            <EmailIcon size={16} />
            <span>Direct Mail / Query</span>
          </button>
          <a
            href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="fa-btn-ghost"
            style={{ justifyContent: "center" }}
          >
            <WhatsAppIcon size={16} />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}

export default Header1;
