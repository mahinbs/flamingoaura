import { useRef } from "react";
import ItodoImage from "../../../elements/itodo-img";
import ourresult from "../../../../assets/images/ourresult.webp";
import { useDesignMode } from "../../../../context/DesignModeContext";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";

function Sectionourresult() {
  const { designMode } = useDesignMode();
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, designMode !== "original");

  if (designMode === "original") {
    return (
      <div className="section-full  p-t110 sx-bg-white sx-about-bx1-outer">
        <div className="container">
          <div className="section-content">
            <div className="sx-about-bx1-content-wrap">
              <div className="row">
                <div
                  className="col-lg-6 col-md-12 wow fadeInDown"
                  data-wow-duration="1000ms"
                >
                  <div className="sx-about-bx1-content">
                    <h2 className="sx-title">Focus on Results</h2>
                    <p>
                      At Flamingo, our commitment is to drive measurable success
                      for your business. We take a results-driven approach,
                      ensuring that every project is delivered on time, within
                      budget, and aligned with your strategic goals. Our success
                      is defined by the value our solutions bring—enhancing
                      efficiency, optimizing workflows, and fueling business
                      growth.
                    </p>
                  </div>
                </div>
                <div
                  className="col-lg-6 col-md-12 wow fadeInDown"
                  data-wow-duration="1000ms"
                >
                  <div className="sx-about-bx1-media">
                    <div className="sx-dot-bx">
                      <ItodoImage src="images/about/dotted-pic.png" alt="" />
                    </div>
                    <div className="sx-ab-img-outer">
                      <div className="sx-ab-img-section-2">
                        <img src={ourresult} alt="our solution" />
                      </div>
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
    <section ref={sectionRef} className="fa-section fa-section--navy">
      <div className="fa-container">
        <div className="fa-split-grid">
          <div className="fa-reveal">
            <div className="fa-kicker">Outcomes</div>
            <h2 className="fa-heading">Focus on Results</h2>
            <p className="fa-lead">
              At Flamingo, our commitment is to drive measurable success for
              your business. We take a results-driven approach, ensuring that
              every project is delivered on time, within budget, and aligned
              with your strategic goals. Our success is defined by the value our
              solutions bring—enhancing efficiency, optimizing workflows, and
              fueling business growth.
            </p>
          </div>

          <div className="fa-media-frame fa-reveal">
            <img
              src={ourresult}
              alt="Focus on Results"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Sectionourresult;
