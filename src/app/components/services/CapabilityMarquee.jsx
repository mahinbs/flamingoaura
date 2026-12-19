import React from "react";

const MARQUEE_ITEMS = [
  { label: "Web Engineering", accent: "Next.js & React" },
  { label: "Mobile Apps", accent: "iOS & Android" },
  { label: "AI Voice Agents", accent: "24/7 Calling" },
  { label: "SAP Consulting", accent: "SD · MM · FICO · EWM" },
  { label: "Oracle HCM", accent: "Fusion Cloud" },
  { label: "QA Automation", accent: "Playwright & Tosca" },
  { label: "Healthcare RCM", accent: "Coding & Billing" },
  { label: "BPO Operations", accent: "Voice & Chat" },
];

function CapabilityMarquee() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="fa-marquee-band" aria-hidden="true">
      <div className="fa-marquee-track">
        {repeated.map((item, idx) => (
          <div key={`${item.label}-${idx}`} className="fa-marquee-item">
            <span>{item.label}</span>
            <em>{item.accent}</em>
            <span className="fa-marquee-dot" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default CapabilityMarquee;
