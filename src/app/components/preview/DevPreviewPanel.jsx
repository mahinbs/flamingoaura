import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Home1Page from "../home/index";
import Header1 from "../../sections/common/header1";
import Footer from "../../sections/common/footer";
import { useDesignMode } from "../../../context/DesignModeContext";

const DEVICES = [
  { id: "desktop", label: "Desktop", width: "100%", note: "1440px+ Wide" },
  { id: "laptop", label: "Laptop", width: "1280px", note: "1280px" },
  { id: "tablet", label: "Tablet", width: "768px", note: "768px" },
  { id: "mobile", label: "Mobile", width: "390px", note: "390px" },
];

const ANIMATIONS = [
  { id: "idle", label: "Robot idle" },
  { id: "wave", label: "Waving animation" },
  { id: "tracking", label: "Eye tracking" },
  { id: "scroll", label: "Scroll animation" },
  { id: "xray", label: "Storyboard X-Ray" },
];

export const isDevPreviewEnabled = () =>
  process.env.NODE_ENV === "development" ||
  process.env.REACT_APP_ENABLE_PREVIEW === "true";

function DevPreviewPanel() {
  const { designMode, setDesignMode } = useDesignMode();
  const [device, setDevice] = useState("desktop");
  const [animation, setAnimation] = useState("idle");
  const [isPaused, setIsPaused] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setDesignMode("redesigned");
    return () => setDesignMode("redesigned");
  }, [setDesignMode]);

  if (!isDevPreviewEnabled()) {
    return <Navigate to="/" replace />;
  }

  const activeDevice = DEVICES.find((d) => d.id === device) || DEVICES[0];

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#04060c",
        color: "#f5f7fa",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Dev Preview Toolbar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1100,
          background: "rgba(9, 13, 24, 0.96)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(99, 188, 203, 0.22)",
          padding: "12px 20px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#e91e72",
              padding: "4px 9px",
              borderRadius: 999,
              background: "rgba(233, 30, 114, 0.14)",
              border: "1px solid rgba(233, 30, 114, 0.35)",
            }}
          >
            Dev Preview
          </span>
          <strong style={{ fontSize: 14, fontFamily: "var(--fa-font-display)" }}>
            Flamingo Aura Studio
          </strong>
        </div>

        {/* Device Selection */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: "#9aa6b8", marginRight: 4 }}>Device:</span>
          {DEVICES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDevice(d.id)}
              style={{
                padding: "5px 11px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                border:
                  device === d.id
                    ? "1px solid #63bccb"
                    : "1px solid rgba(245,247,250,0.12)",
                background:
                  device === d.id ? "rgba(99,188,203,0.16)" : "transparent",
                color: device === d.id ? "#f5f7fa" : "#9aa6b8",
              }}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Design Comparison */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 11, color: "#9aa6b8", marginRight: 4 }}>Design:</span>
          {["redesigned", "original"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDesignMode(mode)}
              style={{
                padding: "5px 11px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                textTransform: "capitalize",
                cursor: "pointer",
                border:
                  designMode === mode
                    ? "1px solid #e91e72"
                    : "1px solid rgba(245,247,250,0.12)",
                background:
                  designMode === mode ? "rgba(233,30,114,0.18)" : "transparent",
                color: designMode === mode ? "#f5f7fa" : "#9aa6b8",
              }}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Animation Mode */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: "#9aa6b8", marginRight: 4 }}>Animation:</span>
          {ANIMATIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              disabled={designMode === "original"}
              onClick={() => setAnimation(a.id)}
              style={{
                padding: "5px 10px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: designMode === "original" ? "not-allowed" : "pointer",
                opacity: designMode === "original" ? 0.45 : 1,
                border:
                  animation === a.id
                    ? "1px solid #63bccb"
                    : "1px solid rgba(245,247,250,0.12)",
                background:
                  animation === a.id ? "rgba(99,188,203,0.16)" : "transparent",
                color: animation === a.id ? "#f5f7fa" : "#9aa6b8",
              }}
            >
              {a.label}
            </button>
          ))}
        </div>

        {/* Play/Pause & Refresh */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              border: "1px solid rgba(245,247,250,0.18)",
              background: isPaused ? "rgba(233,30,114,0.2)" : "rgba(245,247,250,0.06)",
              color: "#f5f7fa",
            }}
          >
            {isPaused ? "Play" : "Pause"}
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              border: "1px solid rgba(99,188,203,0.35)",
              background: "rgba(36,152,167,0.15)",
              color: "#63bccb",
            }}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Viewport Frame */}
      <div
        style={{
          flex: 1,
          padding: device === "desktop" ? 0 : "24px 16px",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          overflowX: "auto",
        }}
      >
        <div
          key={refreshKey}
          style={{
            width: activeDevice.width,
            maxWidth: "100%",
            background: "#050505",
            border:
              device === "desktop"
                ? "none"
                : "1px solid rgba(99, 188, 203, 0.28)",
            borderRadius: device === "desktop" ? 0 : 16,
            overflow: "hidden",
            boxShadow:
              device === "desktop"
                ? "none"
                : "0 24px 70px rgba(0, 0, 0, 0.65)",
            transform: "translateZ(0)",
          }}
        >
          <Header1 />
          <main>
            <Home1Page
              forcedAnimationMode={animation}
              forcedPaused={isPaused}
            />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default DevPreviewPanel;
