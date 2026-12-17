import { useRef } from "react";
import { ourlandingServices } from "../../../globals/constants";
import { useGsapReveal } from "../../../hooks/useGsapReveal";

function SectionThree({ page }) {
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, true);
  const services =
    page === "web-development"
      ? ourlandingServices.webServices
      : ourlandingServices.appServices;

  return (
    <section ref={sectionRef} className="fa-section">
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center fa-reveal">
          <div className="fa-kicker">Services</div>
          <h2 className="fa-heading">What I Bring to the Table</h2>
        </div>

        <div className="fa-cards-grid-3">
          {services.map((obj) => (
            <article key={obj.heading} className="fa-card fa-spotlight-card fa-reveal">
              <div className="fa-card-icon">
                <img src={obj.image} alt={obj.heading} loading="lazy" />
              </div>
              <h3 className="fa-card-title">{obj.heading}</h3>
              <p className="fa-card-text">{obj.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SectionThree;
