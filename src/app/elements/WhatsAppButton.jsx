import React from "react";
import { companyDetails } from "../../globals/constants";
import { useServiceQuery } from "../../context/ServiceQueryContext";
import { EmailIcon, PhoneIcon, WhatsAppIcon } from "./BrandIcons";

const WhatsAppButton = () => {
  const { openServiceQuery } = useServiceQuery();

  const handleWhatsAppClick = () => {
    const phoneNumber = companyDetails.number.replace(/[^0-9]/g, "");
    const message = encodeURIComponent(
      "Hello Flamingo Aura, I am visiting your website and would like to enquire about your services."
    );
    window.open(
      `https://wa.me/${phoneNumber}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="fa-quick-dock" aria-label="Quick contact options">
      <button
        type="button"
        onClick={() =>
          openServiceQuery({
            category: "Direct Mail Inquiry",
            serviceName: "General Consultation",
          })
        }
        className="fa-dock-item fa-dock-item--email"
        title={`Send Mail to ${companyDetails.email}`}
        aria-label={`Send Mail to ${companyDetails.email}`}
      >
        <span className="fa-dock-tooltip">Direct Mail ({companyDetails.email})</span>
        <EmailIcon size={19} />
      </button>

      <a
        href={`tel:${companyDetails.number}`}
        className="fa-dock-item fa-dock-item--phone"
        title={`Call ${companyDetails.number}`}
        aria-label={`Call ${companyDetails.number}`}
      >
        <span className="fa-dock-tooltip">Call {companyDetails.number}</span>
        <PhoneIcon size={19} />
      </a>

      <button
        type="button"
        onClick={handleWhatsAppClick}
        className="fa-dock-item fa-dock-item--whatsapp"
        title="Chat with us on WhatsApp"
        aria-label="Chat with us on WhatsApp"
      >
        <span className="fa-dock-tooltip">Chat on WhatsApp</span>
        <WhatsAppIcon size={24} />
      </button>
    </div>
  );
};

export default WhatsAppButton;
