import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { serviceCategories } from "../../../../globals/constants";
import { getServiceTargetRoute } from "../../../../globals/servicesCatalog";
import { useDesignMode } from "../../../../context/DesignModeContext";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";
import {
  ArrowRightIcon,
  BpoHeadsetIcon,
  ErpFinanceIcon,
  HealthcarePulseIcon,
  QaShieldIcon,
  SapCubesIcon,
} from "../../../elements/BrandIcons";

const CATEGORY_ICON_MAP = {
  "Finance and ERP Services": ErpFinanceIcon,
  "SAP Services": SapCubesIcon,
  "Software Testing and Automation": QaShieldIcon,
  "Healthcare Services": HealthcarePulseIcon,
  "BPO Services": BpoHeadsetIcon,
};

function SectionServiceCategories() {
  const { designMode } = useDesignMode();
  const [selectedFilter, setSelectedFilter] = useState("All");
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, designMode !== "original");

  if (designMode === "original") {
    return (
      <div className="section-full p-t110 p-b80 sx-bg-white">
        <div className="container">
          <div className="section-head center">
            <div className="sx-head-s-title">What We Offer</div>
            <div className="sx-head-l-title">
              <h2 className="sx-title">Enterprise &amp; Business Services</h2>
            </div>
          </div>
          <div className="section-content">
            <div className="row justify-content-center">
              {serviceCategories.map((category) => (
                <div
                  key={category.heading}
                  className="col-lg-6 col-md-6 m-b30 wow fadeInDown"
                  data-wow-duration="1000ms"
                >
                  <div className="service-category-card">
                    <div className="service-category-head">
                      <span className="service-category-icon">
                        <i className={category.icon} />
                      </span>
                      <h4 className="sx-tilte">{category.heading}</h4>
                    </div>
                    <p>{category.description}</p>
                    <ul className="service-category-list">
                      {category.services.map((service) => (
                        <li key={service.name}>
                          <strong>{service.name}</strong>
                          <span>{service.description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const visibleCategories =
    selectedFilter === "All"
      ? serviceCategories
      : serviceCategories.filter((c) => c.heading === selectedFilter);

  return (
    <section
      id="enterprise-services"
      ref={sectionRef}
      className="fa-section fa-section--navy"
      aria-label="Enterprise and Business Services"
    >
      <div className="fa-container">
        <div
          className="fa-section-head fa-section-head--center fa-reveal"
          style={{ marginBottom: 26 }}
        >
          <h2 className="fa-heading" style={{ marginBottom: 0 }}>
            Enterprise &amp;{" "}
            <span className="fa-hl" style={{ fontSize: "1.1em" }}>
              Business
            </span>{" "}
            Services
          </h2>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          className="fa-filter-bar fa-reveal"
          role="tablist"
          aria-label="Service Categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedFilter === "All"}
            className={`fa-filter-pill ${
              selectedFilter === "All" ? "is-active" : ""
            }`}
            onClick={() => setSelectedFilter("All")}
          >
            All Practices
          </button>
          {serviceCategories.map((category) => {
            const CatIcon = CATEGORY_ICON_MAP[category.heading] || SapCubesIcon;
            return (
              <button
                key={category.heading}
                type="button"
                role="tab"
                aria-selected={selectedFilter === category.heading}
                className={`fa-filter-pill ${
                  selectedFilter === category.heading ? "is-active" : ""
                }`}
                onClick={() => setSelectedFilter(category.heading)}
              >
                <CatIcon size={15} />
                <span>{category.heading}</span>
              </button>
            );
          })}
        </div>

        <div className="fa-cards-grid-2">
          {visibleCategories.map((category) => {
            const CatIcon = CATEGORY_ICON_MAP[category.heading] || SapCubesIcon;
            const primaryServiceRoute = getServiceTargetRoute(
              category.services[0]?.name
            );

            return (
              <article
                key={category.heading}
                className="fa-enterprise-card fa-spotlight-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div className="fa-enterprise-head">
                    <span className="fa-enterprise-icon">
                      <CatIcon size={22} />
                    </span>
                    <h3 className="fa-card-title" style={{ margin: 0 }}>
                      {category.heading}
                    </h3>
                  </div>
                  <p className="fa-card-text">{category.description}</p>
                  <ul className="fa-enterprise-list">
                    {category.services.map((service) => {
                      const serviceRoute = getServiceTargetRoute(service.name);
                      return (
                        <li key={service.name}>
                          <Link
                            to={serviceRoute}
                            className="fa-subservice-item fa-subservice-link"
                          >
                            <div>
                              <strong>{service.name}</strong>
                              <span>{service.description}</span>
                            </div>
                            <span className="fa-subservice-query">
                              <span>View Service</span>
                              <ArrowRightIcon size={12} />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div style={{ marginTop: 22 }}>
                  <Link
                    to={primaryServiceRoute}
                    className="fa-query-link-btn"
                    style={{ textDecoration: "none" }}
                  >
                    <span>Explore {category.heading}</span>
                    <ArrowRightIcon size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SectionServiceCategories;
