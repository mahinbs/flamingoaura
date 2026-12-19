import { useEffect } from "react";
import SectionWelcomeLanding from "../../sections/home/index/section-welcome-landing";
import SectionSlider1 from "../../sections/home/index/section-slider1";
import SectionWhyChooseGlobal from "../../sections/home/index/section-why-choose-global";
import CapabilityMarquee from "../services/CapabilityMarquee";
import { loadScript } from "../../../globals/constants";
import { useDesignMode } from "../../../context/DesignModeContext";

function Home1Page({ forcedAnimationMode = null, forcedPaused = false }) {
  const { designMode } = useDesignMode();

  useEffect(() => {
    if (designMode === "original") {
      loadScript("js/custom.js");
    }
  }, [designMode]);

  return (
    <>
      {/* 1. Landing Page: Welcome to Flamingo + About Flamingo Highlights */}
      <SectionWelcomeLanding />

      {/* 2. Why Choose Us (USA, UK, UAE, Qatar & Canada) */}
      <SectionWhyChooseGlobal />

      {/* 3. Complete 3D Blueprint Animation & Hero Section */}
      <SectionSlider1
        forcedAnimationMode={forcedAnimationMode}
        forcedPaused={forcedPaused}
      />

      <CapabilityMarquee />
    </>
  );
}

export default Home1Page;
