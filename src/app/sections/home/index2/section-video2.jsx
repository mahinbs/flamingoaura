import { useRef } from "react";
import { useDesignMode } from "../../../../context/DesignModeContext";
import { useGsapReveal } from "../../../../hooks/useGsapReveal";

const ASSURANCE_ITEMS = [
  { label: "Enterprise SLA", value: "99.9%", note: "Uptime & delivery reliability" },
  { label: "AI & BPO Coverage", value: "24/7", note: "Continuous intelligent operations" },
  { label: "SAP & Oracle Modules", value: "6+", note: "Certified enterprise practices" },
  { label: "QA Automation", value: "5x", note: "Faster regression cycles" },
];

function SectionVideo2() {
  const { designMode } = useDesignMode();
  const sectionRef = useRef(null);
  useGsapReveal(sectionRef, designMode !== "original");

  if (designMode === "original") {
    return (
      <div className="section-full sx-bg-navy p-t60 p-b60">
        <div className="container" />
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="fa-section"
      style={{ padding: "52px 0", background: "#060913" }}
      aria-label="Engineering Assurance Metrics"
    >
      <div className="fa-container">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 18,
          }}
        >
          {ASSURANCE_ITEMS.map((item) => (
            <div
              key={item.label}
              className="fa-card fa-spotlight-card fa-reveal"
              style={{ padding: "24px 22px", textAlign: "left" }}
            >
              <div
                style={{
                  fontFamily: "var(--fa-font-display)",
                  fontSize: 30,
                  fontWeight: 800,
                  color: "var(--fa-cyan)",
                  lineHeight: 1.1,
                }}
              >
                {item.value}
              </div>
              <div
                style={{
                  fontFamily: "var(--fa-font-display)",
                  fontSize: 15,
                  fontWeight: 600,
                  color: "var(--fa-white)",
                  marginTop: 8,
                }}
              >
                {item.label}
              </div>
              <div style={{ fontSize: 13.5, color: "var(--fa-muted)", marginTop: 4 }}>
                {item.note}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SectionVideo2;
