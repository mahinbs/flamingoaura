import ItodoImage from "../../elements/itodo-img";
import { Link } from "react-router-dom";
import { appPortfolio, webPortfolio } from "../../../globals/constants";

function Portfolio({ page }) {
  const isWebDevelopment = Boolean(page === "web-development");
  const portfolio = isWebDevelopment ? webPortfolio : appPortfolio;

  return (
    <section className="fa-section fa-section--navy">
      <div className="fa-container">
        <div className="fa-section-head">
          <div className="fa-kicker">Portfolio</div>
          <h2 className="fa-heading">
            {isWebDevelopment
              ? "Showcasing My Work"
              : "Apps That Make a Difference"}
          </h2>
        </div>

        <div className="fa-cards-grid-3">
          {portfolio.map(({ title, img, link, projectId }) => (
            <article key={title} className="fa-why-card">
              <div className="fa-why-media">
                <ItodoImage src={img} alt={title} loading="lazy" />
              </div>
              <div className="fa-why-body" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                <h3 className="fa-card-title" style={{ margin: 0 }}>{title}</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <Link
                    to={`/portfolio/${projectId}`}
                    className="fa-btn-ghost"
                    style={{ padding: "9px 16px", fontSize: 12 }}
                  >
                    View Details
                  </Link>
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fa-btn-primary"
                      style={{ padding: "9px 16px", fontSize: 12 }}
                    >
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Portfolio;
