import { useEffect } from "react";
import Banner from "../../../sections/common/banner";
import SectionWhyChooseGlobal from "../../../sections/home/index/section-why-choose-global";
import SectionWhyChooseUs1 from "../../../sections/home/index/section-why-choose-us1";
import SectionServiceCategories from "../../../sections/home/index/section-service-categories";
import CapabilityMarquee from "../../services/CapabilityMarquee";
import SectionFeaturedWork from "../../services/SectionFeaturedWork";
import ServiceQuerySection from "../../services/ServiceQuerySection";
import { loadScript } from "../../../../globals/constants";
import banner from "../../../../assets/images/servicesbanner.webp";
import { useDesignMode } from "../../../../context/DesignModeContext";

function ServicesPage() {
  const { designMode } = useDesignMode();

  useEffect(() => {
    if (designMode === "original") {
      loadScript("js/custom.js");
    }
  }, [designMode]);

  return (
    <>
      <Banner _data={{ img: banner, title: "All Services" }} />
      <CapabilityMarquee />
      <SectionWhyChooseGlobal />
      <SectionWhyChooseUs1 />
      <SectionServiceCategories />
      <SectionFeaturedWork />
      <ServiceQuerySection />
    </>
  );
}

export default ServicesPage;
