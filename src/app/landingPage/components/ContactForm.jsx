import React from "react";
import { companyDetails } from "../../../globals/constants";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { submitContactInquiry } from "../../../services/contactService";
import {
  EmailIcon,
  LocationIcon,
  PhoneIcon,
  SendIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

const ContactForm = ({ setLoading }) => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const handleFormSubmit = async (values) => {
    setLoading(true);
    try {
      await submitContactInquiry(values);
      toast.success(`Email sent directly to ${companyDetails.email}`);
      navigate("/thank-you");
      reset();
    } catch (error) {
      toast.error(error.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="fa-section">
      <div className="fa-container">
        <div className="fa-split-grid" style={{ alignItems: "start" }}>
          <div>
            <div className="fa-kicker">For Inquiries</div>
            <h2 className="fa-heading">Connect with us</h2>
            <p className="fa-lead" style={{ marginBottom: 28 }}>
              Ready to elevate your business with innovative software solutions?
              At Flamingo, we are committed to transforming your vision into
              reality. Contact us today to schedule a consultation and let’s
              explore how we can assist you in achieving your goals!
            </p>

            <div className="fa-cards-grid-2">
              <div className="fa-contact-info-card fa-spotlight-card">
                <span className="fa-contact-info-icon">
                  <PhoneIcon size={20} />
                </span>
                <div>
                  <div style={{ fontSize: 12, color: "var(--fa-cyan)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                    Contact Phone
                  </div>
                  <a
                    href={`tel:${companyDetails.number}`}
                    style={{ color: "var(--fa-white)", fontWeight: 600, textDecoration: "none" }}
                  >
                    {companyDetails.number}
                  </a>
                </div>
              </div>

              <div className="fa-contact-info-card fa-spotlight-card">
                <span className="fa-contact-info-icon">
                  <EmailIcon size={20} />
                </span>
                <div>
                  <div style={{ fontSize: 12, color: "var(--fa-cyan)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                    Contact Mail
                  </div>
                  <a
                    href={`mailto:${companyDetails.email}`}
                    style={{ color: "var(--fa-white)", fontWeight: 600, textDecoration: "none", wordBreak: "break-word" }}
                  >
                    {companyDetails.email}
                  </a>
                </div>
              </div>

              <div className="fa-contact-info-card fa-spotlight-card">
                <span className="fa-contact-info-icon" style={{ background: "rgba(37, 211, 102, 0.14)", color: "#25D366" }}>
                  <WhatsAppIcon size={20} />
                </span>
                <div>
                  <div style={{ fontSize: 12, color: "#25D366", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                    WhatsApp
                  </div>
                  <a
                    href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--fa-white)", fontWeight: 600, textDecoration: "none" }}
                  >
                    Chat Now
                  </a>
                </div>
              </div>

              <div className="fa-contact-info-card fa-spotlight-card">
                <span className="fa-contact-info-icon">
                  <LocationIcon size={20} />
                </span>
                <div>
                  <div style={{ fontSize: 12, color: "var(--fa-cyan)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                    Location
                  </div>
                  <div style={{ color: "var(--fa-white)", fontSize: 13.5, lineHeight: 1.55 }}>
                    {companyDetails.address}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="fa-form-card fa-spotlight-card">
            <h3 className="fa-card-title" style={{ fontSize: 22, marginBottom: 20 }}>
              Get In Touch
            </h3>
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="fa-input-group">
                <input
                  type="text"
                  id="inquiry-name"
                  className="fa-input"
                  placeholder="Your Name"
                  {...register("name", {
                    required: "Full name is required",
                    validate: (val) =>
                      val.trim() !== "" || "Full name is required",
                  })}
                />
                {errors.name?.message && (
                  <small className="text-danger d-block mt-1">
                    {errors.name.message}
                  </small>
                )}
              </div>

              <div className="fa-input-group">
                <input
                  type="email"
                  id="inquiry-email"
                  className="fa-input"
                  placeholder="Your Email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                      message: "Entered email is invalid",
                    },
                  })}
                />
                {errors.email?.message && (
                  <small className="text-danger d-block mt-1">
                    {errors.email.message}
                  </small>
                )}
              </div>

              <div className="fa-input-group">
                <input
                  type="text"
                  id="inquiry-phone"
                  className="fa-input"
                  placeholder="Phone Number"
                  {...register("phone", {
                    required: "Phone number is required",
                    pattern: {
                      value: /^[+]?[\d\s()-]{7,18}$/,
                      message: "Entered phone number is invalid",
                    },
                  })}
                />
                {errors.phone?.message && (
                  <small className="text-danger d-block mt-1">
                    {errors.phone.message}
                  </small>
                )}
              </div>

              <div className="fa-input-group">
                <textarea
                  id="inquiry-message"
                  className="fa-textarea"
                  placeholder="Your Message"
                  {...register("message", {
                    required: "Message is required",
                    validate: (val) =>
                      val.trim() !== "" || "Message is required",
                  })}
                />
                {errors.message?.message && (
                  <small className="text-danger d-block mt-1">
                    {errors.message.message}
                  </small>
                )}
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="fa-btn-primary"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <SendIcon size={16} />
                <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
