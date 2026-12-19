import { Navigate, Route, Routes } from "react-router-dom";
import { lazy } from "react";
import Thankyou from "../app/Thankyou";
const LandingPage = lazy(() => import("../app/landingPage/LandingPage"));
const ContactUsPage = lazy(() =>
  import("../app/components/contactus/contact-us")
);
const Home1Page = lazy(() => import("../app/components/home/index"));
const AboutUsPage = lazy(() => import("../app/components/company/about-us"));
const ServicesPage = lazy(() =>
  import("../app/components/IT solutions/services/services")
);
const ServiceSpecificPage = lazy(() =>
  import("../app/components/IT solutions/services/ServiceSpecificPage")
);
const PortfolioDetails = lazy(() =>
  import("../app/sections/portfolio/PortfolioDetails")
);
const InquiriesExcelPage = lazy(() =>
  import("../app/components/admin/InquiriesExcelPage")
);
const CareersListingPage = lazy(() =>
  import("../modules/careers/pages/public/CareersListingPage")
);
const JobDetailPage = lazy(() =>
  import("../modules/careers/pages/public/JobDetailPage")
);
const JobApplyPage = lazy(() =>
  import("../modules/careers/pages/public/JobApplyPage")
);

function AppRoutes({ setLoading }) {
  return (
    <Routes>
      <Route path="/" element={<Home1Page />} />
      <Route path="/about-us" element={<AboutUsPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/services/:serviceSlug" element={<ServiceSpecificPage />} />
      <Route path="/careers" element={<CareersListingPage />} />
      <Route path="/careers/:jobId" element={<JobDetailPage />} />
      <Route path="/careers/apply/:jobId" element={<JobApplyPage />} />
      <Route
        path="/contact-us"
        element={<ContactUsPage setLoading={setLoading} />}
      />
      <Route
        path="/web-development"
        element={<LandingPage page={"web-development"} />}
      />
      <Route
        path="/app-development"
        element={<LandingPage page={"app-development"} />}
      />
      <Route path="/portfolio/:id" element={<PortfolioDetails />} />
      <Route path="/inquiries" element={<InquiriesExcelPage />} />
      <Route path="/thank-you" element={<Thankyou />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
