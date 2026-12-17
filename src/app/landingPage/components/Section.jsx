import bannerone from "../../../assets/images/webdevelopmentbanner.webp";
import appbannerone from "../../../assets/images/appdevelopmentbanner.webp";
import { ArrowRightIcon } from "../../elements/BrandIcons";
import { useServiceQuery } from "../../../context/ServiceQueryContext";

function Section({ page }) {
  const isWebDevelopment = Boolean(page === "web-development");
  const { openServiceQuery } = useServiceQuery();

  return (
    <section
      className="fa-hero"
      style={{ minHeight: "82vh" }}
    >
      <div className="fa-hero-ambient" aria-hidden="true">
        <div className="fa-hero-grid-lines" />
        <div className="fa-hero-glow-pink" />
        <div className="fa-hero-glow-cyan" />
      </div>

      <div className="fa-hero-container">
        <div className="fa-split-grid">
          <div>
            <div className="fa-hero-eyebrow">
              <span className="fa-hero-eyebrow-dot" />
              <span>We are Focused</span>
            </div>
            <h1 className="fa-hero-title">
              {isWebDevelopment
                ? "Crafting Visually Stunning and User-Friendly Websites"
                : "Innovative Apps That Elevate Your Business"}
            </h1>
            <p className="fa-hero-desc">
              {isWebDevelopment
                ? "Transforming your vision into an engaging online presence that captivates and converts"
                : "Transforming your ideas into high-performance mobile and web applications"}
            </p>
            <div className="fa-hero-actions">
              <a href="#contact" className="fa-btn-primary">
                <span>Get Started</span>
                <ArrowRightIcon size={16} />
              </a>
              <button
                type="button"
                className="fa-btn-ghost"
                onClick={() =>
                  openServiceQuery({
                    category: "Core Digital & AI",
                    serviceName: isWebDevelopment
                      ? "Web Development Services"
                      : "App Development Services",
                  })
                }
              >
                <span>Enquire Now</span>
              </button>
            </div>
          </div>

          <div className="fa-media-frame">
            <img
              src={isWebDevelopment ? bannerone : appbannerone}
              alt={isWebDevelopment ? "Web Development" : "App Development"}
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Section;
