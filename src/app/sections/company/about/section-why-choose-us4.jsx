import { SectionWhyChooseUs2Inner } from "../../home/index2/section-why-choose-us2";
import { useDesignMode } from "../../../../context/DesignModeContext";

function SectionWhyChooseUs4() {
  const { designMode } = useDesignMode();

  if (designMode === "original") {
    return (
      <div className="section-full  p-t100 p-b0 sx-bg-light sx-about-bx4-outer">
        <div className="container">
          <div className="section-content">
            <div className="sx-about-bx4-content-wrap p-b70">
              <SectionWhyChooseUs2Inner />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="fa-section">
      <div className="fa-container">
        <SectionWhyChooseUs2Inner />
      </div>
    </section>
  );
}

export default SectionWhyChooseUs4;
