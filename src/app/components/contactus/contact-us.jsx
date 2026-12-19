import Banner from "../../sections/common/banner";
import banner from "../../../assets/images/contuctbanner.webp";
import { companyDetails } from "../../../globals/constants";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { submitContactInquiry } from "../../../services/contactService";
import { useDesignMode } from "../../../context/DesignModeContext";
import {
  EmailIcon,
  LocationIcon,
  PhoneIcon,
  SendIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

function ContactUsPage({ setLoading }) {
  const navigate = useNavigate();
  const { designMode } = useDesignMode();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "all",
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
      toast.success("Email sent successfully");
      navigate("/thank-you");
      reset();
    } catch (error) {
      toast.error(error.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  if (designMode === "original") {
    return (
      <>
        <Banner _data={{ img: banner, title: "Contact Us" }} />
        <div className="section-full p-t110 p-b80 sx-bg-white sx-ourteam-outer ">
          <div className="container">
            <div className="section-content">
              <div className="row justify-content-center">
                <div className="col-lg-8 col-md-12  m-b30">
                  <div className="contact-info">
                    <div className="section-head left">
                      <div className="sx-head-s-title">Contact Us</div>
                      <div className="sx-head-l-title">
                        <h2 className="sx-title">Connect with us</h2>
                        <p>
                          Ready to elevate your business with innovative software
                          solutions? At Flamingo, we are committed to
                          transforming your vision into reality. Whether you
                          need AI development, custom software, or immersive
                          VR/AR experiences, our team is here to help. Contact
                          us today to schedule a consultation and let’s explore
                          how we can assist you in achieving your goals!
                        </p>
                      </div>
                    </div>
                    <div className="row sx-contact-form-icon-bx">
                      <div className="col-lg-6 col-md-6 m-b30">
                        <div className="sx-icon-bx-5">
                          <div className="sx-media">
                            <i className="flaticon-telephone" />
                          </div>
                          <div className="sx-icon-bx-info">
                            <p className="sx-icon-bx-title-info">Contact Phone</p>
                            <a
                              href={`tel:${companyDetails.number}`}
                              className="sx-icon-bx-title"
                            >
                              {companyDetails.number}
                            </a>
                          </div>
                        </div>
                      </div>
                      <div className="col-lg-6 col-md-6 m-b30">
                        <div className="sx-icon-bx-5">
                          <div className="sx-media">
                            <i className="flaticon-email-2" />
                          </div>
                          <div className="sx-icon-bx-info">
                            <p className="sx-icon-bx-title-info">Contact Mail</p>
                            <a
                              href={`mailto:${companyDetails.email}`}
                              className="sx-icon-bx-title"
                            >
                              {companyDetails.email}
                            </a>
                          </div>
                        </div>
                      </div>
                      <div className="col-lg-6 col-md-6 m-b30">
                        <div className="sx-icon-bx-5">
                          <div className="sx-media">
                            <i className="flaticon-map-location" />
                          </div>
                          <div className="sx-icon-bx-info">
                            <span className="sx-icon-bx-title-info">
                              Contact Location
                            </span>
                            <span className="sx-icon-bx-title">
                              {companyDetails.address}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4 col-md-12 m-b30">
                  <div className="contact-home1-right">
                    <div className="contact-home-1-form sx-bg-light">
                      <h4 className="sx-title">Get In Touch</h4>
                      <form
                        className="cons-contact-form2 form-transparent"
                        onSubmit={handleSubmit(handleFormSubmit)}
                      >
                        <div className="input input-animate">
                          <input
                            type="text"
                            name="username"
                            id="name"
                            placeholder="Your Name"
                            {...register("name", {
                              required: "Full name is required",
                              validate: (val) =>
                                val.trim() !== "" || "Full name is required",
                            })}
                          />
                          <span className="spin" />
                          <small className="text-danger">
                            {errors.name?.message}
                          </small>
                        </div>
                        <div className="input input-animate">
                          <input
                            type="email"
                            name="email"
                            id="email"
                            placeholder="Your Email"
                            {...register("email", {
                              required: "Email is required",
                              pattern: {
                                value:
                                  /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                                message: "Entered email is invalid",
                              },
                            })}
                          />
                          <span className="spin" />
                          <small className="text-danger">
                            {errors.email?.message}
                          </small>
                        </div>
                        <div className="input input-animate">
                          <input
                            type="text"
                            name="phone"
                            id="Phone"
                            placeholder="Phone Number"
                            {...register("phone", {
                              required: "Phone number is required",
                              pattern: {
                                value: /^[6-9]\d{9}$/i,
                                message: "Entered phone number is invalid",
                              },
                            })}
                          />
                          <span className="spin" />
                          <small className="text-danger">
                            {errors.phone?.message}
                          </small>
                        </div>
                        <div className="input textarea input-animate">
                          <textarea
                            name="message"
                            id="message"
                            placeholder="Your Message"
                            {...register("message", {
                              required: "Message is required",
                              validate: (val) =>
                                val.trim() !== "" || "Message is required",
                            })}
                          />
                          <span className="spin" />
                          <small className="text-danger">
                            {errors.message?.message}
                          </small>
                        </div>
                        <div className="sx-btn-center text-center p-t10">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="site-button sx-btn-primary icon sx-btn-lg"
                          >
                            <i className="fa fa-long-arrow-right" />
                            Send Message
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="gmap-outline map-grayscale">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3824.6668040301267!2d83.414380!3d18.099210!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a3bcc9b3b93953d%3A0xf27c4f9b64d498c3!2sPlot%2026%2C%20Siva%20Sai%20Nagar%2C%20Vizianagaram%2C%20Andhra%20Pradesh%2C%20India!5e0!3m2!1sen!2sin!4v1699986958445!5m2!1sen!2sin&q=18.099210,83.414380"
            style={{ border: 0 }}
            allowFullScreen
            title="location-map"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Banner _data={{ img: banner, title: "Contact Us" }} />

      <section className="fa-section fa-section--navy">
        <div className="fa-container">
          <div className="fa-split-grid" style={{ alignItems: "start" }}>
            <div>
              <div className="fa-kicker">Contact Us</div>
              <h2 className="fa-heading">Connect with us</h2>
              <p className="fa-lead" style={{ marginBottom: 32 }}>
                Ready to elevate your business with innovative software
                solutions? At Flamingo, we are committed to transforming your
                vision into reality. Whether you need AI development, custom
                software, or immersive VR/AR experiences, our team is here to
                help. Contact us today to schedule a consultation and let’s
                explore how we can assist you in achieving your goals!
              </p>

              <div className="fa-cards-grid-2">
                <div className="fa-contact-info-card">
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

                <div className="fa-contact-info-card">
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

                <div className="fa-contact-info-card">
                  <span className="fa-contact-info-icon" style={{ background: "rgba(37, 211, 102, 0.14)", color: "#25D366" }}>
                    <WhatsAppIcon size={20} />
                  </span>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--fa-cyan)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                      WhatsApp Direct
                    </div>
                    <a
                      href={`https://wa.me/${companyDetails.number.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--fa-white)", fontWeight: 600, textDecoration: "none" }}
                    >
                      Chat Instantly
                    </a>
                  </div>
                </div>

                <div className="fa-contact-info-card">
                  <span className="fa-contact-info-icon">
                    <LocationIcon size={20} />
                  </span>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--fa-cyan)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                      Contact Location
                    </div>
                    <div style={{ color: "var(--fa-white)", fontSize: 14, lineHeight: 1.55 }}>
                      {companyDetails.address}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="fa-form-card">
              <h3 className="fa-card-title" style={{ fontSize: 24, marginBottom: 22 }}>
                Get In Touch
              </h3>
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <div className="fa-input-group">
                  <input
                    type="text"
                    id="name"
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
                    id="email"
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
                    id="Phone"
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
                    id="message"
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
                  type="submit"
                  disabled={isSubmitting}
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

      <div
        className="gmap-outline map-grayscale"
        style={{ borderTop: "1px solid var(--fa-border)" }}
      >
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3824.6668040301267!2d83.414380!3d18.099210!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a3bcc9b3b93953d%3A0xf27c4f9b64d498c3!2sPlot%2026%2C%20Siva%20Sai%20Nagar%2C%20Vizianagaram%2C%20Andhra%20Pradesh%2C%20India!5e0!3m2!1sen!2sin!4v1699986958445!5m2!1sen!2sin&q=18.099210,83.414380"
          style={{ border: 0, width: "100%", height: 380, display: "block" }}
          allowFullScreen
          loading="lazy"
          title="location-map"
        />
      </div>
    </>
  );
}

export default ContactUsPage;
