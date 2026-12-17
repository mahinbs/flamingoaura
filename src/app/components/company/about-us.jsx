import { useEffect } from "react";
import Banner from "../../sections/common/banner";
import SectionAboutCompany1 from "../../sections/home/index/section-about-company1";
import SectionWhyChooseGlobal from "../../sections/home/index/section-why-choose-global";
import SectionVideo2 from "../../sections/home/index2/section-video2";
import SectionWhyChooseUs4 from "../../sections/company/about/section-why-choose-us4";
import SectionBlogs1 from "../../sections/home/index/section-blogs1";
import Sectionourresult from "../../sections/home/index/section-our-result";
import Sectionoursolutiion from "../../sections/home/index/section-our-solution";
import SectionTestimonials3 from "../../sections/common/section-testimonials3";
import { loadScript } from "../../../globals/constants";
import banner from "../../../assets/images/aboutusbanner.webp";
import { useDesignMode } from "../../../context/DesignModeContext";

function AboutUsPage() {
  const { designMode } = useDesignMode();

  useEffect(() => {
    if (designMode === "original") {
      loadScript("js/custom.js");
    }
  }, [designMode]);

  return (
    <>
      <Banner _data={{ img: banner, title: "About Us" }} />
      <SectionAboutCompany1 />
      <SectionWhyChooseGlobal />
      <SectionVideo2 />
      <SectionWhyChooseUs4 />
      <SectionBlogs1 />
      <Sectionourresult />
      <Sectionoursolutiion />
      <SectionTestimonials3 />
    </>
  );
}

export default AboutUsPage;
