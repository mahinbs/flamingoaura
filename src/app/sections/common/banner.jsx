import { NavLink } from "react-router-dom";
import { useDesignMode } from "../../../context/DesignModeContext";

function Banner({ _data }) {
  const { designMode } = useDesignMode();

  if (designMode === "original") {
    return (
      <div
        className="full-landing-image sx-bnr-inr overlay-wraper bg-top-center"
        style={{ backgroundColor: "#090e1a" }}
      >
        <div className="container">
          <div className="sx-bnr-inr-entry">
            <div className="banner-title-outer">
              <div className="banner-title-name">
                <span className="sx-bnr-sm-title">we are Dedicated</span>
                <h2 className="sx-title">{_data.title}</h2>
              </div>
              <div>
                <ul className="sx-breadcrumb breadcrumb-style-2">
                  <li>
                    <NavLink to="/">Home</NavLink>
                  </li>
                  <li>{_data.title}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="fa-page-banner">
      <div
        className="fa-bg-type-wrap"
        style={{ justifyContent: "center", padding: 0 }}
        aria-hidden="true"
      >
        <div className="fa-bg-type-track">
          <span>{_data.title?.toUpperCase()}</span>
          <span className="fa-bg-type-accent">Flamingoaura</span>
          <span>{_data.title?.toUpperCase()}</span>
          <span className="fa-bg-type-accent">Flamingoaura</span>
        </div>
      </div>

      <div className="fa-page-banner-inner">
        <div className="fa-kicker">Flamingoaura Private Limited</div>
        <h1
          className="fa-heading"
          style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)" }}
        >
          {_data.title}
        </h1>
        <ul className="fa-breadcrumb">
          <li>
            <NavLink to="/">Home</NavLink>
          </li>
          <li aria-hidden="true">/</li>
          <li>{_data.title}</li>
        </ul>
      </div>
    </section>
  );
}

export default Banner;
