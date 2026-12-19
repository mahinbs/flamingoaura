import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { companyDetails } from "../../../globals/constants";
import { submitContactInquiry } from "../../../services/contactService";
import { SendIcon } from "../../elements/BrandIcons";

function SectionFour({ setLoading }) {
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
    <section id="contact" className="fa-section fa-section--navy">
      <div className="fa-container">
        <div className="fa-section-head fa-section-head--center">
          <div className="fa-kicker">Contact Us</div>
          <h2 className="fa-heading">Let&apos;s Bring Your Ideas to Life</h2>
          <p className="fa-lead">
            Share your requirements and our team will respond directly via{" "}
            {companyDetails.email}.
          </p>
        </div>

        <div className="fa-form-card fa-spotlight-card" style={{ maxWidth: 680, margin: "0 auto" }}>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="fa-input-group">
              <input
                type="text"
                id="footer-contact-name"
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
                id="footer-contact-email"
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
                id="footer-contact-phone"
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
                id="footer-contact-message"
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
    </section>
  );
}

export default SectionFour;
