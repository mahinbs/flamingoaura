import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Applies scroll-controlled 3D perspective reveal animations to `.fa-reveal`
 * elements and continuous scroll-scrubbed 3D depth tilt to `.fa-media-frame` /
 * `.fa-3d-scrub` elements inside `containerRef`, respecting `prefers-reduced-motion`.
 */
export function useGsapReveal(containerRef, enabled = true, stagger = 0.08) {
  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const targets = containerRef.current.querySelectorAll(".fa-reveal");
      if (targets.length) {
        gsap.set(targets, { transformPerspective: 1000, transformOrigin: "center bottom" });
        gsap.fromTo(
          targets,
          {
            opacity: 0,
            y: 34,
            rotationX: 12,
            scale: 0.96,
          },
          {
            opacity: 1,
            y: 0,
            rotationX: 0,
            scale: 1,
            duration: 0.72,
            stagger,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 84%",
              once: true,
            },
          }
        );
      }

      const scrubFrames = containerRef.current.querySelectorAll(
        ".fa-media-frame, .fa-3d-scrub"
      );
      scrubFrames.forEach((el) => {
        gsap.set(el, { transformPerspective: 1100 });
        gsap.fromTo(
          el,
          { rotationX: 7, rotationY: -4, y: 18 },
          {
            rotationX: -4,
            rotationY: 4,
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef, enabled, stagger]);
}
