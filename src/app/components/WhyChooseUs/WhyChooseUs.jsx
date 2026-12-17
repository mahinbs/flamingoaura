import React from "react";
import "./WhyChooseUs.css";

const webContent = [
  {
    img: require("../../../assets/images/png/Personalized Service.png"),
    title: "Personalized Service",
  },
  {
    img: require("../../../assets/images/png/Transparent Communication.png"),
    title: "Transparent Communication",
  },
  {
    img: require("../../../assets/images/png/Quick Turnaround Times.png"),
    title: "Quick Turnaround Times",
  },
  {
    img: require("../../../assets/images/png/Competitive Pricing.png"),
    title: "Competitive Pricing",
  },
];

const mobileContent = [
  {
    img: require("../../../assets/images/png/Custom Solutions.png"),
    title: "Custom Solutions",
  },
  {
    img: require("../../../assets/images/png/Agile Methodologies.png"),
    title: "Agile Methodologies",
  },
  {
    img: require("../../../assets/images/png/Transparent Communication.png"),
    title: "Transparent Communication",
  },
  {
    img: require("../../../assets/images/png/Rapid Development Cycles.png"),
    title: "Rapid Development Cycles",
  },
  {
    img: require("../../../assets/images/png/Proven Track Record with Satisfied Clients.png"),
    title: "Proven Track Record with Satisfied Clients",
  },
];

const WhyChooseUs = ({ page }) => {
  const content = page === "web-development" ? webContent : mobileContent;
  return (
    <section className="fa-section fa-section--navy">
      <div className="fa-container">
        <div className="fa-section-head">
          <div className="fa-kicker">Why Choose Me</div>
          <h2 className="fa-heading">
            {page === "web-development"
              ? "Why Clients Love Working With Me"
              : "Why Clients Choose My App Development Services"}
          </h2>
        </div>

        <div className="wcu_cards">
          {content.map((item) => (
            <div className="card_item" key={item.title}>
              <div className="card_item_inner">
                <div className="card_item_icon">
                  <img
                    loading="lazy"
                    src={item.img}
                    alt={item.title}
                    width="64"
                    height="64"
                    style={{ width: "2.5rem", height: "2.5rem", objectFit: "contain", filter: "brightness(0) invert(1)" }}
                  />
                </div>
                <div className="mt-3 text-center">
                  <h6 style={{ color: "var(--fa-white)", margin: 0 }}>{item.title}</h6>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
