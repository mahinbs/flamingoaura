import React, { useEffect, useRef, useState } from "react";
import {
  AiCallingIcon,
  QaShieldIcon,
  SapCubesIcon,
  WebDevIcon,
} from "../../elements/BrandIcons";

const ARCHITECTURE_LAYERS = [
  {
    id: "ai-core",
    code: "L-04",
    title: "AI & Neural Voice Core",
    subtitle: "24/7 Calling Agents · Automation",
    category: "Core Digital & AI",
    summary:
      "Intelligent inbound and outbound AI voice agents, lead qualification, and automated customer engagement.",
    services: [
      "AI-Powered Calling Solutions",
      "AI/ML-Based Calling Services",
      "24/7 Automated Customer Support",
      "Real-Time Conversation Analytics",
    ],
    accent: "pink",
    Icon: AiCallingIcon,
    baseZ: 78,
    explodeZ: 44,
  },
  {
    id: "web-mobile",
    code: "L-03",
    title: "Web & Mobile Engineering",
    subtitle: "React · Next.js · iOS · Android",
    category: "Digital Platforms",
    summary:
      "High-performance websites, custom e-commerce, and scalable iOS, Android, and cross-platform apps.",
    services: [
      "Custom Web & E-Commerce Solutions",
      "SEO & Performance Optimization",
      "iOS, Android & Flutter App Development",
      "UI/UX Design & Scalable Backends",
    ],
    accent: "cyan",
    Icon: WebDevIcon,
    baseZ: 26,
    explodeZ: 18,
  },
  {
    id: "sap-erp",
    code: "L-02",
    title: "SAP & Oracle ERP Suite",
    subtitle: "SD · MM · FICO · EWM · HCM",
    category: "Enterprise ERP",
    summary:
      "End-to-end ERP implementation, configuration, and support connecting finance, HR, and supply chain.",
    services: [
      "Oracle HCM Fusion (HR & Payroll)",
      "SAP SD (Sales & Distribution)",
      "SAP MM (Materials Management)",
      "SAP FICO & SAP EWM Logistics",
    ],
    accent: "teal",
    Icon: SapCubesIcon,
    baseZ: -26,
    explodeZ: -18,
  },
  {
    id: "qa-bpo",
    code: "L-01",
    title: "QA, Healthcare & BPO",
    subtitle: "Playwright · Tosca · Coding & Ops",
    category: "Quality & Operations",
    summary:
      "Enterprise test automation, compliant healthcare revenue cycle management, and 24/7 omnichannel BPO.",
    services: [
      "Playwright, Tosca & Worksoft Certify QA",
      "Panaya & REST/SOAP API Testing",
      "Medical Coding (ICD-10 / CPT) & Billing",
      "Voice & Chat BPO Support Operations",
    ],
    accent: "ice",
    Icon: QaShieldIcon,
    baseZ: -78,
    explodeZ: -44,
  },
];

/**
 * Responsive Blueprint-only 3D Spatial Architecture Stack.
 * Hovering or focusing a layer displays a service info popup until the cursor leaves.
 */
function FlamingoRobotStage({
  pointerRef,
  isPaused = false,
  scrollProgressRef,
}) {
  const stageContainerRef = useRef(null);
  const stackRef = useRef(null);
  const frameRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);

  const activeLayer =
    ARCHITECTURE_LAYERS.find((layer) => layer.id === hoveredId) || null;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);

    let observer;
    if (
      typeof IntersectionObserver !== "undefined" &&
      stageContainerRef.current
    ) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setInView(Boolean(entry?.isIntersecting));
        },
        { threshold: 0.04 }
      );
      observer.observe(stageContainerRef.current);
    }

    return () => {
      mq.removeEventListener?.("change", update);
      if (observer) observer.disconnect();
    };
  }, []);

  // Close popup when clicking/tapping outside the stage on touch devices
  useEffect(() => {
    if (!hoveredId) return;
    const handleOutside = (e) => {
      if (
        stageContainerRef.current &&
        !stageContainerRef.current.contains(e.target)
      ) {
        setHoveredId(null);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [hoveredId]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || !inView) return;

    let curRx = 62;
    let curRz = -36;
    let curY = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const t = (now - startTime) * 0.001;

      const pointer = pointerRef?.current || { x: 0, y: 0, active: false };
      const scrollP = scrollProgressRef?.current || 0;

      // Blueprint isometric telemetry angles with fast, responsive pointer & scroll tracking
      const baseRx = 62;
      const baseRz = -36;
      const scrollTiltX = scrollP * -14;
      const scrollRotZ = scrollP * 32;

      const targetRx =
        baseRx +
        scrollTiltX +
        (pointer.active ? pointer.y * 10 : Math.sin(t * 1.15) * 2.5);
      const targetRz =
        baseRz +
        scrollRotZ +
        (pointer.active ? pointer.x * 14 : Math.cos(t * 0.9) * 3.5);
      const targetY = Math.sin(t * 1.45) * 5 - scrollP * 10;

      // Frame-rate-independent snappy smoothing
      const smooth = 1 - Math.exp(-dt * 12);
      curRx += (targetRx - curRx) * smooth;
      curRz += (targetRz - curRz) * smooth;
      curY += (targetY - curY) * smooth;

      if (stackRef.current) {
        stackRef.current.style.setProperty("--rx", `${curRx.toFixed(2)}deg`);
        stackRef.current.style.setProperty("--rz", `${curRz.toFixed(2)}deg`);
        stackRef.current.style.setProperty("--ty", `${curY.toFixed(2)}px`);
        stackRef.current.style.setProperty("--scroll-p", scrollP.toFixed(3));
      }

      frameRef.current = window.requestAnimationFrame(animate);
    };

    frameRef.current = window.requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, [pointerRef, scrollProgressRef, isPaused, prefersReducedMotion, inView]);

  return (
    <div
      ref={stageContainerRef}
      className="fa-3d-stage is-mode-blueprint"
      aria-label="Interactive 3D Blueprint Architecture Stack"
    >
      {/* Blueprint Telemetry Backdrop Reticles */}
      <div className="fa-3d-blueprint-grid" aria-hidden="true" />
      <div
        className="fa-3d-gyro-ring fa-3d-gyro-ring--outer"
        aria-hidden="true"
      />
      <div
        className="fa-3d-gyro-ring fa-3d-gyro-ring--inner"
        aria-hidden="true"
      />

      {/* Hover Service Info Popup (shown while cursor stays on a respected layer) */}
      {activeLayer && (
        <div
          className={`fa-3d-layer-popup fa-3d-layer-popup--${activeLayer.accent}`}
          role="status"
          aria-live="polite"
        >
          <div className="fa-3d-popup-head">
            <span className="fa-3d-popup-badge">
              {activeLayer.code} · {activeLayer.category}
            </span>
            <span className="fa-3d-popup-dot" aria-hidden="true" />
          </div>
          <h4 className="fa-3d-popup-title">{activeLayer.title}</h4>
          <p className="fa-3d-popup-summary">{activeLayer.summary}</p>
          <ul className="fa-3d-popup-list">
            {activeLayer.services.map((srv) => (
              <li key={srv}>{srv}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Scroll & Pointer Driven 3D Isometric Blueprint Stack */}
      <div
        ref={stackRef}
        className="fa-3d-stack"
        style={{
          "--mode-factor": 1.15,
        }}
      >
        <div className="fa-3d-crest" aria-hidden="true">
          <img src="/logo-mark.png" alt="" className="fa-3d-crest-logo" />
          <span>FLAMINGOAURA BLUEPRINT</span>
        </div>

        {ARCHITECTURE_LAYERS.map((layer) => {
          const IconComp = layer.Icon;
          const isHovered = hoveredId === layer.id;

          return (
            <button
              key={layer.id}
              type="button"
              className={`fa-3d-layer fa-3d-layer--${layer.accent} ${
                isHovered ? "is-hovered" : ""
              }`}
              style={{
                "--base-z": `${layer.baseZ}px`,
                "--explode-z": `${layer.explodeZ}px`,
              }}
              onMouseEnter={() => setHoveredId(layer.id)}
              onMouseLeave={() =>
                setHoveredId((prev) => (prev === layer.id ? null : prev))
              }
              onFocus={() => setHoveredId(layer.id)}
              onBlur={() =>
                setHoveredId((prev) => (prev === layer.id ? null : prev))
              }
              onClick={() =>
                setHoveredId((prev) => (prev === layer.id ? null : layer.id))
              }
              aria-expanded={isHovered}
            >
              <span className="fa-3d-layer-icon">
                <IconComp size={19} />
              </span>
              <span className="fa-3d-layer-text">
                <strong>{layer.title}</strong>
                <small>{layer.subtitle}</small>
              </span>
              <span className="fa-3d-layer-code">{layer.code}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default FlamingoRobotStage;
