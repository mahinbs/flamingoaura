import { useRef } from "react";
import { whyChooseUs } from "../../../../globals/constants";
import { useDesignMode } from "../../../../context/DesignModeContext";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";

function SectionBlogs1() {
  const { designMode } = useDesignMode();
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, designMode !== "original");

  if (designMode === "original") {
    return (
      <div
        className="section-full p-t110 p-b80 sx-bg-white sx-latest-blog-outer wow fadeInDown"
        data-wow-duration="1000ms"
      >
        <div className="container">
          <div className="section-head center">
            <div className="sx-head-l-title">
              <h2 className="sx-title">Why Choose Flamingo</h2>
              <p>{whyChooseUs.mainHeading}</p>
            </div>
          </div>
          <div className="section-content">
            <div className="owl-carousel sx-latest-blog-1-carousel m-b30">
              {whyChooseUs.details.map((obj) => (
                <div key={obj.heading} className="item">
                  <div className="whychoose sx-latest-post-st-1 ">
                    <div className="sx-post-media sx-img-effect img-reflection">
                      <img src={obj.image} className="chooseusimage" alt="" />
                    </div>
                    <div className="sx-post-info p-t30">
                      <div className="sx-post-title ">
                        <h4 className="post-title">{obj.heading}</h4>
                      </div>
                      <div className="sx-post-meta ">
                        <p>{obj.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section ref={sectionRef} className="fa-section">
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center fa-reveal">
          <div className="fa-kicker">Our Advantage</div>
          <h2 className="fa-heading">Why Choose Flamingo</h2>
          <p className="fa-lead">{whyChooseUs.mainHeading}</p>
        </div>

        <div className="fa-cards-grid-3">
          {whyChooseUs.details.map((obj) => (
            <article key={obj.heading} className="fa-why-card fa-spotlight-card fa-reveal">
              <div className="fa-why-media">
                <img
                  src={obj.image}
                  alt={obj.heading}
                  loading="lazy"
                />
              </div>
              <div className="fa-why-body">
                <h3 className="fa-card-title">{obj.heading}</h3>
                <p className="fa-card-text">{obj.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SectionBlogs1;
