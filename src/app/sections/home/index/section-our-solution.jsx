import { useRef } from "react";
import { ourServices } from "../../../../globals/constants";
import { useDesignMode } from "../../../../context/DesignModeContext";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";
import { useServiceQuery } from "../../../../context/ServiceQueryContext";
import { ArrowRightIcon } from "../../../elements/BrandIcons";

function Sectionoursolutiion() {
  const { designMode } = useDesignMode();
  const { openServiceQuery } = useServiceQuery();
  const ref = useRef(null);
  useGsapReveal(ref, designMode !== "original");

  if (designMode === "original") {
    return (
      <div className="section-full  p-t110 p-b80 sx-bg-white sx-about-bx1-outer">
        <div className="container">
          <div className="section-content">
            <div className="sx-about-bx1-content-wrap">
              <div className="row">
                <div className="wow fadeInDown" data-wow-duration="1000ms">
                  <div className="sx-about-bx1-content">
                    <h2 className="sx-title">Offerings</h2>
                    <p className="mb-5">
                      At Flamingo, we offer a comprehensive range of services
                      designed to meet the needs of various industries. Our
                      offerings include:
                    </p>
                    <div className="row g-3">
                      {ourServices.map((item) => (
                        <div key={item.heading} className="col-12 col-md-6 col-lg-4 p-2">
                          <div className="service-item p-3 h-100 rounded d-flex flex-column gap-1">
                            <h6 className="fw-semibold">{item.heading}</h6>
                            <p className="">{item.shortDescription}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section ref={ref} className="fa-section fa-section--navy">
      <div className="fa-container">
        <div className="fa-section-head fa-reveal">
          <div className="fa-kicker">Solutions</div>
          <h2 className="fa-heading">Offerings</h2>
          <p className="fa-lead" style={{ maxWidth: 680 }}>
            At Flamingo, we offer a comprehensive range of services designed to
            meet the needs of various industries. Our offerings include:
          </p>
        </div>

        <div className="fa-cards-grid-3">
          {ourServices.map((item) => (
            <article
              key={item.heading}
              className="fa-card fa-spotlight-card fa-reveal"
              style={{ justifyContent: "space-between" }}
            >
              <div>
                <h3 className="fa-card-title">{item.heading}</h3>
                <p className="fa-card-text">{item.shortDescription}</p>
              </div>
              <button
                type="button"
                className="fa-query-link-btn"
                style={{ marginTop: 20 }}
                onClick={() =>
                  openServiceQuery({
                    category: "Core Digital & AI",
                    serviceName: item.heading,
                  })
                }
              >
                <span>Enquire Now</span>
                <ArrowRightIcon size={14} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Sectionoursolutiion;
