import { Suspense, lazy } from "react";
import { useDesignMode } from "../../../../context/DesignModeContext";
import HeroStoryboardSection from "../../../components/hero/HeroStoryboardSection";

const OriginalHomeSlider = lazy(() => import("./OriginalHomeSlider"));

function SectionSlider1({ forcedAnimationMode = null, forcedPaused = false }) {
  const { designMode } = useDesignMode();

  if (designMode !== "original") {
    return (
      <HeroStoryboardSection
        forcedAnimationMode={forcedAnimationMode}
        forcedPaused={forcedPaused}
      />
    );
  }

  return (
    <Suspense fallback={null}>
      <OriginalHomeSlider />
    </Suspense>
  );
}

export default SectionSlider1;
