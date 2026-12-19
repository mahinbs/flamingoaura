import { useRef } from "react";
import { Link } from "react-router-dom";
import { ourServices } from "../../../../globals/constants";
import { getServiceTargetRoute } from "../../../../globals/servicesCatalog";
import backgroundimage from "../../../../assets/images/whychooseusbackground.webp";
import { useDesignMode } from "../../../../context/DesignModeContext";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";
import {
  AiCallingIcon,
  ArrowRightIcon,
  MobileAppIcon,
  WebDevIcon,
} from "../../../elements/BrandIcons";

const SERVICE_META = {
  "Web Development Services": {
    num: "01",
    Icon: WebDevIcon,
    tags: ["Next.js & React", "E-Commerce", "SEO & Performance"],
  },
  "App Development Services": {
    num: "02",
    Icon: MobileAppIcon,
    tags: ["iOS & Android", "Flutter / React Native", "Cloud Sync"],
  },
  "AI-Powered Calling Solutions": {
    num: "03",
    Icon: AiCallingIcon,
    tags: ["24/7 Voice Agents", "Lead Qualification", "Real-Time Analytics"],
  },
};

function SectionWhyChooseUs1() {
  const { designMode } = useDesignMode();
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, designMode !== "original");

  if (designMode === "original") {
    let styleForCard = {
      display: "flex",
      flexDirection: "column",
      minHeight: "300px",
      justifyContent: "space-between",
    };
    return (
      <div
        className="section-full bg-top-left p-t110 p-b80 sx-why-chooseus-outer sx-bg-light bg-contain bg-no-repet"
        style={{
          backgroundImage: `url(${backgroundimage})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "right",
        }}
      >
        <div className="container">
          <div className="section-head center">
            <div className="sx-head-s-title">Why Choose Us</div>
            <div className="sx-head-l-title">
              <h2 className="sx-title">Our Services</h2>
            </div>
          </div>
          <div className="section-content">
            <div className="sx-icon-bx-wrap">
              <div className="row justify-content-center g-col-6">
                {ourServices.map((obj) => (
                  <div
                    key={obj.heading}
                    className="col-lg-6 col-md-6 wow fadeInDown"
                    data-wow-duration="1000ms"
                  >
                    <div className="sx-icon-bx-1">
                      <div
                        className="sx-icon-box-wraper mi"
                        style={{ ...styleForCard }}
                      >
                        <div className="sx-icon-bx-icon ">
                          <span className="sx-text-primary">
                            <img src={obj.image} alt="icon" width={50} />
                          </span>
                          <h4 className="sx-tilte">{obj.heading}</h4>
                        </div>
                        <div className="icon-content">
                          <p className=" truncate-text">{obj.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      id="services-showcase"
      ref={sectionRef}
      className="fa-section"
      aria-label="Services Built for Impact"
    >
      <div className="fa-container">
        <div
          className="fa-section-head fa-section-head--center fa-reveal"
          style={{ marginBottom: 28 }}
        >
          <h2 className="fa-heading" style={{ marginBottom: 0 }}>
            Services Built for{" "}
            <span className="fa-hl" style={{ fontSize: "1.1em" }}>
              Impact
            </span>
          </h2>
        </div>

        <div className="fa-services-hero-strip">
          {ourServices.map((obj, index) => {
            const meta = SERVICE_META[obj.heading] || {
              num: `0${index + 1}`,
              Icon: WebDevIcon,
              tags: [],
            };
            const IconComponent = meta.Icon;
            const targetRoute = getServiceTargetRoute(obj.heading);

            return (
              <article
                key={obj.heading}
                className="fa-pillar-card fa-spotlight-card fa-reveal"
              >
                <div>
                  <div className="fa-pillar-top">
                    <div className="fa-card-icon" style={{ marginBottom: 0 }}>
                      <IconComponent size={24} />
                    </div>
                    <span className="fa-pillar-num">{meta.num}</span>
                  </div>

                  <h3 className="fa-card-title" style={{ fontSize: 22 }}>
                    <Link
                      to={targetRoute}
                      style={{ color: "inherit", textDecoration: "none" }}
                    >
                      {obj.heading}
                    </Link>
                  </h3>
                  <p className="fa-card-text">{obj.description}</p>

                  {meta.tags.length > 0 && (
                    <div className="fa-pillar-tags">
                      {meta.tags.map((tag) => (
                        <span key={tag} className="fa-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  to={targetRoute}
                  className="fa-query-link-btn"
                  style={{ textDecoration: "none" }}
                >
                  <span>Explore {obj.heading.replace(" Services", "")}</span>
                  <ArrowRightIcon size={15} />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SectionWhyChooseUs1;
