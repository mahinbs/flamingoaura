import { useRef, useState } from "react";
import { useDesignMode } from "../../../context/DesignModeContext";
import { useGsapReveal } from "../../../hooks/useGsapReveal";
import { SparklesIcon } from "../../elements/BrandIcons";

const testimonials = [
  {
    id: 1,
    name: "John Peterson",
    designation: "CEO of TechNext Solutions",
    tag: "AI & Data Analytics",
    review:
      "Flamingo revolutionized our approach to data analytics. Their AI-driven solutions have significantly enhanced our operational efficiency and provided us with invaluable insights. Their team is highly professional, responsive, and dedicated to innovation.",
  },
  {
    id: 2,
    name: "Mark Davis",
    designation: "COO of E-Commerce Hub",
    tag: "Web & Mobile Apps",
    review:
      "Partnering with Flamingo for custom web and mobile app development was a game-changer. Their creativity, technical expertise, and commitment to delivering high-quality solutions on time were exceptional. The app has boosted our customer engagement remarkably.",
  },
  {
    id: 3,
    name: "David Thompson",
    designation: "HR Director at HealthCare Innovators",
    tag: "Enterprise Systems",
    review:
      "Working with Flamingo on immersive enterprise solutions has transformed our training programs. Their precision engineering helped us deliver more engaging and effective learning experiences, improving workforce skill development.",
  },
  {
    id: 4,
    name: "Elena Rostova",
    designation: "VP Engineering, FinCore Global",
    tag: "SAP & Oracle HCM",
    review:
      "Their SAP FICO and Oracle HCM Fusion specialists streamlined our multi-region financial workflows ahead of schedule. Every milestone was transparent, documented, and production-ready.",
  },
  {
    id: 5,
    name: "Rajesh Nair",
    designation: "Operations Head, MedVantage RCM",
    tag: "Healthcare & QA",
    review:
      "From ICD-10 medical billing accuracy to Playwright automated test suites, Flamingo Aura cut our release regression cycles in half while maintaining strict compliance.",
  },
  {
    id: 6,
    name: "Sophia Alvarez",
    designation: "Founder, NovaVoice Commerce",
    tag: "AI Voice Calling",
    review:
      "Deploying Flamingo's 24/7 AI-powered calling agents transformed our inbound lead response times. Customers get instant, natural assistance around the clock.",
  },
];

function SectionTestimonials3() {
  const { designMode } = useDesignMode();
  const sectionRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  useGsapReveal(sectionRef, designMode !== "original");

  if (designMode === "original") {
    return (
      <div className="section-full p-t30 p-b80 sx-bg-white sx-about-bx4-outer">
        <div className="container">
          <div className="section-content">
            <div className="sx-testimonial-bx-2  m-b30">
              <div className="section-head center">
                <div className="sx-head-s-title">Our Testimonials</div>
                <div className="sx-head-l-title">
                  <h2 className="sx-title">What Clients Say?</h2>
                </div>
              </div>
              <div className="owl-carousel testimonial-section-3 owl-btn-vertical-center">
                {testimonials.slice(0, 3).map((item) => (
                  <div key={item.id} className="item">
                    <div className="testimonial-3  hover-animation-1 sx-bg-light">
                      <div className="testimonial-detail">
                        <div className="testimonial-user-info">
                          <span className="testimonial-position">
                            {item.designation}
                          </span>
                          <h4 className="testimonial-name">{item.name}</h4>
                        </div>
                      </div>
                      <div className="testimonial-text">
                        <p>{item.review}</p>
                      </div>
                      <div className="testimonial-footer">
                        <div className="testimonial-quote sx-text-primary">
                          <i className="flaticon-quote" />
                        </div>
                        <ul className="sx-rating-st1">
                          {[0, 1, 2, 3, 4].map((star) => (
                            <li key={star}>
                              <span>
                                <i className="fa fa-star" />
                              </span>
                            </li>
                          ))}
                        </ul>
                        <span className="sx-review-count">(5 Reviews)</span>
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

  const marqueeReviews = [...testimonials, ...testimonials];

  return (
    <section
      ref={sectionRef}
      className="fa-section"
      aria-label="Client Testimonials"
    >
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center fa-reveal">
          <div className="fa-kicker">
            <SparklesIcon size={14} />
            <span>Our Testimonials</span>
          </div>
          <h2 className="fa-heading">
            What Clients{" "}
            <span className="fa-hl" style={{ fontSize: "1.1em" }}>
              Say
            </span>
          </h2>
          <p className="fa-lead">
            Continuous side-by-side feedback from teams running on Flamingo Aura
            engineering, AI voice, and enterprise platforms. Hover any review to
            pause.
          </p>
        </div>
      </div>

      {/* Side-by-Side Infinite Scrolling Reviews Marquee */}
      <div
        className={`fa-reviews-marquee ${isPaused ? "is-paused" : ""}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="fa-reviews-track">
          {marqueeReviews.map((item, idx) => (
            <article
              key={`${item.id}-${idx}`}
              className="fa-testimonial-card fa-spotlight-card fa-review-slide"
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    marginBottom: 14,
                  }}
                >
                  <span className="fa-chip" style={{ color: "var(--fa-cyan)" }}>
                    {item.tag}
                  </span>
                  <div className="fa-stars" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <i key={star} className="fa fa-star" aria-hidden="true" />
                    ))}
                  </div>
                </div>
                <p className="fa-testimonial-quote">“{item.review}”</p>
              </div>

              <div className="fa-testimonial-meta">
                <div>
                  <h3 className="fa-testimonial-name">{item.name}</h3>
                  <div className="fa-testimonial-role">{item.designation}</div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--fa-muted)",
                  }}
                >
                  Verified
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="fa-container">
        <div className="fa-reviews-controls">
          <button
            type="button"
            className="fa-storyboard-btn"
            onClick={() => setIsPaused((p) => !p)}
          >
            {isPaused ? "Resume Reviews Scroll" : "Pause Reviews Scroll"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default SectionTestimonials3;
