import { NavLink } from "react-router-dom";
import { useDesignMode } from "../context/DesignModeContext";

function Thankyou() {
  const { designMode } = useDesignMode();

  if (designMode === "original") {
    return (
      <div className="section-full p-t110 p-b80 sx-bg-white sx-ourteam-outer ">
        <div className="container">
          <div className="section-content">
            <div className="row justify-content-center">
              <div className="col-lg-8 col-md-12 text-center m-b30">
                <div className="contact-info">
                  <div className="section-head left">
                    <div className="sx-head-l-title">
                      <h2 className="sx-title mb-2">Thank You!</h2>
                      <p>
                        Thank you for contacting us, one of our associates will
                        get in touch with you soon!
                      </p>
                      <NavLink
                        to="/"
                        className="site-button sx-btn-primary icon"
                      >
                        Home Page
                      </NavLink>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      className="fa-section fa-section--navy"
      style={{ paddingTop: 180, paddingBottom: 140 }}
    >
      <div className="fa-container">
        <div
          className="fa-form-card"
          style={{
            maxWidth: 640,
            margin: "0 auto",
            textAlign: "center",
            padding: "56px 36px",
          }}
        >
          <div className="fa-kicker" style={{ justifyContent: "center" }}>
            Submission Confirmed
          </div>
          <h1 className="fa-heading">Thank You!</h1>
          <p className="fa-lead" style={{ marginBottom: 32 }}>
            Thank you for contacting us, one of our associates will get in touch
            with you soon!
          </p>
          <NavLink to="/" className="fa-btn-primary">
            <i className="fa fa-long-arrow-right" aria-hidden="true" />
            <span>Home Page</span>
          </NavLink>
        </div>
      </div>
    </section>
  );
}

export default Thankyou;
