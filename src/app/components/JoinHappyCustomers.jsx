import React from "react";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";

const images = [
  "/assets/images/client-logos/1.png",
  "/assets/images/client-logos/2.png",
  "/assets/images/client-logos/3.png",
  "/assets/images/client-logos/4.png",
  "/assets/images/client-logos/5.png",
  "/assets/images/client-logos/6.png",
  "/assets/images/client-logos/7.png",
  "/assets/images/client-logos/8.png",
  "/assets/images/client-logos/9.png",
  "/assets/images/client-logos/10.png",
];

const animation = { duration: 10000, easing: (t) => t };

const JoinHappyCustomers = () => {
  const [sliderRef] = useKeenSlider({
    loop: true,
    renderMode: "performance",
    drag: false,
    slides: {
      perView: 4,
      spacing: 24,
    },
    breakpoints: {
      "(max-width: 450px)": {
        slides: { perView: 2, spacing: 14 },
      },
      "(min-width: 1024px)": {
        slides: { perView: 5, spacing: 24 },
      },
      "(min-width: 1280px)": {
        slides: { perView: 6, spacing: 24 },
      },
    },
    created(s) {
      s.moveToIdx(5, true, animation);
    },
    updated(s) {
      s.moveToIdx(s.track.details.abs + 5, true, animation);
    },
    animationEnded(s) {
      s.moveToIdx(s.track.details.abs + 5, true, animation);
    },
  });

  return (
    <section className="fa-section" style={{ padding: "64px 0" }}>
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center" style={{ marginBottom: 34 }}>
          <div className="fa-kicker">Trusted Partners</div>
          <h2 className="fa-heading">
            Join Our <span className="fa-hl">100+</span> Happy Clients
          </h2>
        </div>

        <div ref={sliderRef} className="keen-slider">
          {images.map((img, index) => (
            <div key={index} className="keen-slider__slide">
              <div
                style={{
                  background: "rgba(245, 247, 250, 0.94)",
                  borderRadius: 12,
                  padding: "16px 20px",
                  height: 82,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid rgba(99, 188, 203, 0.25)",
                }}
              >
                <img
                  width="180"
                  height="64"
                  loading="lazy"
                  src={img}
                  alt={`Client ${index + 1}`}
                  style={{ objectFit: "contain", maxHeight: 50, width: "auto" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JoinHappyCustomers;
