import { useRef } from "react";
import web from "../../../assets/images/landingaboutweb.webp";
import app from "../../../assets/images/landingaboutapp.webp";
import { useGsapReveal } from "../../../hooks/useGsapReveal";

function SectionTwo({ page }) {
  const isWebDevelopment = Boolean(page === "web-development");
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, true);

  return (
    <section ref={sectionRef} className="fa-section fa-section--navy">
      <div className="fa-container">
        <div className="fa-split-grid">
          <div className="fa-reveal">
            <div className="fa-kicker">
              {isWebDevelopment ? "Web Expertise" : "App Expertise"}
            </div>
            <h2 className="fa-heading">
              {isWebDevelopment
                ? "Your Trusted Partner for Exceptional Web Design"
                : "Your Expert Partner for App Development"}
            </h2>
            <p className="fa-lead">
              {isWebDevelopment
                ? "With a passion for clean, modern, and functional design, I specialize in creating customized websites that align with your brand's identity and goals. Whether you're a startup or an established business, I turn your ideas into reality."
                : 'A concise introduction highlighting your expertise in app development. Example: "With extensive experience in creating custom mobile and web applications, I help businesses turn their innovative concepts into user-friendly, high-quality digital solutions. From startups to established companies, I bring your vision to life with robust and scalable technology.'}
            </p>
          </div>

          <div className="fa-media-frame fa-reveal">
            <img
              loading="lazy"
              src={isWebDevelopment ? web : app}
              alt="our solution"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default SectionTwo;
