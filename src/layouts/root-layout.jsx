import { useEffect, useRef } from "react";
import Footer from "../app/sections/common/footer";
import Header1 from "../app/sections/common/header1";
import WhatsAppButton from "../app/elements/WhatsAppButton";
import ScrollToTopButton from "../app/elements/ScrollToTopButton";

import AppRoutes from "../routing/app-routes";

function RootLayout({ setLoading }) {
  const progressRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const updateProgress = () => {
      if (!progressRef.current) return;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
      progressRef.current.style.width = `${pct.toFixed(2)}%`;
      rafId = null;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="fa-scroll-progress" ref={progressRef} aria-hidden="true" />
      <div className="page-wraper">
        <Header1 />

        <div className="page-content">
          <AppRoutes setLoading={setLoading} />
        </div>

        <Footer />
        <ScrollToTopButton />
        <WhatsAppButton />
      </div>
    </>
  );
}

export default RootLayout;
