import React, { useEffect } from "react";
import { useServiceQuery } from "../../../context/ServiceQueryContext";
import { CloseIcon, SparklesIcon } from "../../elements/BrandIcons";
import ServiceQueryForm from "./ServiceQueryForm";
import { companyDetails } from "../../../globals/constants";

function ServiceQueryModal() {
  const { isOpen, selectedCategory, selectedService, closeServiceQuery } =
    useServiceQuery();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeServiceQuery();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeServiceQuery]);

  if (!isOpen) return null;

  return (
    <div
      className="fa-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fa-service-query-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeServiceQuery();
      }}
    >
      <div className="fa-modal-dialog">
        <button
          type="button"
          className="fa-modal-close"
          onClick={closeServiceQuery}
          aria-label="Close service inquiry dialog"
        >
          <CloseIcon size={18} />
        </button>

        <div className="fa-kicker" style={{ marginBottom: 8 }}>
          <SparklesIcon size={14} />
          <span>Direct Service Inquiry</span>
        </div>

        <h3
          id="fa-service-query-title"
          className="fa-heading"
          style={{ fontSize: "clamp(1.45rem, 2.5vw, 1.95rem)", marginBottom: 8 }}
        >
          Enquire About{" "}
          <span className="fa-hl" style={{ fontSize: "1.08em" }}>
            {selectedService || "Our Services"}
          </span>
        </h3>

        <p
          className="fa-lead"
          style={{ fontSize: 14.5, marginBottom: 22, lineHeight: 1.6 }}
        >
          Share your details below—your inquiry is delivered straight to{" "}
          <strong style={{ color: "var(--fa-white)" }}>
            {companyDetails.email}
          </strong>{" "}
          so our specialist team can respond promptly.
        </p>

        <ServiceQueryForm
          initialCategory={selectedCategory}
          initialService={selectedService}
        />
      </div>
    </div>
  );
}

export default ServiceQueryModal;
