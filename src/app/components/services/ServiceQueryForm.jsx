import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  companyDetails,
  ourServices,
  serviceCategories,
} from "../../../globals/constants";
import { buildMailtoHref, submitServiceQuery } from "../../../services/contactService";
import { exportInquiriesToExcel } from "../../../utils/excelExport";
import {
  CheckCircleIcon,
  EmailIcon,
  SendIcon,
  WhatsAppIcon,
} from "../../elements/BrandIcons";

export function buildServiceOptions() {
  const options = [
    {
      category: "Core Digital & AI",
      items: ourServices.map((s) => s.heading),
    },
    ...serviceCategories.map((cat) => ({
      category: cat.heading,
      items: [cat.heading, ...cat.services.map((s) => s.name)],
    })),
    {
      category: "Other",
      items: ["Custom Digital Transformation", "General Consultation"],
    },
  ];
  return options;
}

function ServiceQueryForm({
  initialCategory = "",
  initialService = "",
  onSuccess,
}) {
  const serviceGroups = useMemo(() => buildServiceOptions(), []);
  const [submittedData, setSubmittedData] = useState(null);
  const [sendErrorData, setSendErrorData] = useState(null);

  const defaultService =
    initialService || ourServices[0]?.heading || "Web Development Services";

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      serviceName: defaultService,
      serviceCategory: initialCategory || "Core Digital & AI",
      name: "",
      email: "",
      phone: "",
      company: "",
      message: "",
    },
  });

  useEffect(() => {
    if (initialService) {
      setValue("serviceName", initialService);
    }
    if (initialCategory) {
      setValue("serviceCategory", initialCategory);
    }
  }, [initialCategory, initialService, setValue]);

  const handleServiceSelect = (e) => {
    const val = e.target.value;
    setValue("serviceName", val);
    const foundGroup = serviceGroups.find((g) => g.items.includes(val));
    if (foundGroup) {
      setValue("serviceCategory", foundGroup.category);
    }
  };

  const onSubmit = async (values) => {
    setSendErrorData(null);
    try {
      await submitServiceQuery(values);
      toast.success(`Inquiry sent directly to ${companyDetails.email}`);
      setSubmittedData(values);
      reset({
        serviceName: values.serviceName,
        serviceCategory: values.serviceCategory,
        name: "",
        email: "",
        phone: "",
        company: "",
        message: "",
      });
      if (onSuccess) onSuccess(values);
    } catch (error) {
      setSendErrorData(values);
      toast.error(
        error.message || "Direct relay failed. Use the direct mail button below."
      );
    }
  };

  if (submittedData) {
    const mailtoFallback = `mailto:${companyDetails.email}?subject=${encodeURIComponent(
      `Service Query: ${submittedData.serviceName} - Flamingo`
    )}&body=${encodeURIComponent(
      `Service: ${submittedData.serviceName}\nName: ${submittedData.name}\nEmail: ${submittedData.email}\nPhone: ${submittedData.phone}\nCompany: ${submittedData.company || "-"}\n\nDetails:\n${submittedData.message}`
    )}`;

    return (
      <div style={{ textAlign: "center", padding: "24px 10px" }}>
        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto 16px",
            borderRadius: "50%",
            background: "rgba(99, 188, 203, 0.14)",
            border: "1px solid rgba(99, 188, 203, 0.35)",
            color: "var(--fa-cyan)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CheckCircleIcon size={28} />
        </div>
        <h4 className="fa-card-title" style={{ fontSize: 22, marginBottom: 8 }}>
          Service Query Delivered
        </h4>
        <p className="fa-card-text" style={{ marginBottom: 20 }}>
          Thank you, <strong style={{ color: "var(--fa-white)" }}>{submittedData.name}</strong>.
          Your inquiry for{" "}
          <strong style={{ color: "var(--fa-cyan)" }}>
            {submittedData.serviceName}
          </strong>{" "}
          has been mailed directly to{" "}
          <strong style={{ color: "var(--fa-white)" }}>{companyDetails.email}</strong>.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <button
            type="button"
            className="fa-btn-ghost"
            onClick={() => setSubmittedData(null)}
          >
            Send Another Query
          </button>
          <button
            type="button"
            className="fa-btn-ghost"
            onClick={() => {
              exportInquiriesToExcel([
                {
                  id: `FA-${Date.now().toString(36).toUpperCase()}`,
                  submittedAt: new Date().toISOString(),
                  type: "Service Query",
                  serviceCategory: submittedData.serviceCategory || "Service",
                  serviceName: submittedData.serviceName,
                  name: submittedData.name,
                  email: submittedData.email,
                  phone: submittedData.phone,
                  company: submittedData.company || "",
                  message: submittedData.message,
                  status: "Delivered",
                },
              ]);
              toast.success("Downloaded Excel copy (.xls)");
            }}
          >
            <span>Download Excel (.xls)</span>
          </button>
          <a
            href={mailtoFallback}
            className="fa-btn-ghost"
            style={{ borderColor: "rgba(233, 30, 114, 0.45)" }}
          >
            <EmailIcon size={15} />
            <span>Open in Mail App</span>
          </a>
          <a
            href={`https://wa.me/${companyDetails.number.replace(
              /[^0-9]/g,
              ""
            )}?text=${encodeURIComponent(
              `Hello Flamingo, I just submitted a query for ${submittedData.serviceName}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="fa-btn-primary"
          >
            <WhatsAppIcon size={16} />
            <span>Follow up on WhatsApp</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="fa-input-group">
        <label className="fa-label" htmlFor="query-service-select">
          Select Service
        </label>
        <select
          id="query-service-select"
          className="fa-select"
          {...register("serviceName", {
            required: "Please select a service",
            onChange: handleServiceSelect,
          })}
        >
          {serviceGroups.map((group) => (
            <optgroup key={group.category} label={group.category}>
              {group.items.map((item) => (
                <option key={`${group.category}-${item}`} value={item}>
                  {item}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="fa-form-row-2">
        <div className="fa-input-group">
          <label className="fa-label" htmlFor="query-name">
            Full Name *
          </label>
          <input
            id="query-name"
            type="text"
            className="fa-input"
            placeholder="Your full name"
            {...register("name", {
              required: "Full name is required",
              validate: (v) => v.trim() !== "" || "Full name is required",
            })}
          />
          {errors.name?.message && (
            <small className="text-danger d-block mt-1">
              {errors.name.message}
            </small>
          )}
        </div>

        <div className="fa-input-group">
          <label className="fa-label" htmlFor="query-email">
            Work Email *
          </label>
          <input
            id="query-email"
            type="email"
            className="fa-input"
            placeholder="you@company.com"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                message: "Enter a valid email address",
              },
            })}
          />
          {errors.email?.message && (
            <small className="text-danger d-block mt-1">
              {errors.email.message}
            </small>
          )}
        </div>
      </div>

      <div className="fa-form-row-2">
        <div className="fa-input-group">
          <label className="fa-label" htmlFor="query-phone">
            Phone / WhatsApp *
          </label>
          <input
            id="query-phone"
            type="text"
            className="fa-input"
            placeholder="+91 98765 43210"
            {...register("phone", {
              required: "Phone number is required",
              pattern: {
                value: /^[+]?[\d\s()-]{7,18}$/,
                message: "Enter a valid phone number",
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
          <label className="fa-label" htmlFor="query-company">
            Company (Optional)
          </label>
          <input
            id="query-company"
            type="text"
            className="fa-input"
            placeholder="Organization name"
            {...register("company")}
          />
        </div>
      </div>

      <div className="fa-input-group">
        <label className="fa-label" htmlFor="query-message">
          Project Requirements *
        </label>
        <textarea
          id="query-message"
          className="fa-textarea"
          style={{ minHeight: 108 }}
          placeholder="Tell us about your scope, timeline, or goals..."
          {...register("message", {
            required: "Please share your requirements",
            validate: (v) =>
              v.trim() !== "" || "Please share your requirements",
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
        <span>
          {isSubmitting
            ? "Sending Directly to Mail..."
            : `Send Query to ${companyDetails.email}`}
        </span>
      </button>

      {sendErrorData && (
        <div
          style={{
            marginTop: 12,
            padding: "12px 14px",
            borderRadius: 8,
            background: "rgba(233, 30, 114, 0.12)",
            border: "1px solid rgba(233, 30, 114, 0.35)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            fontSize: 13,
          }}
        >
          <span style={{ color: "var(--fa-white)" }}>
            Network blocked relay? Open pre-filled email directly:
          </span>
          <a
            href={buildMailtoHref({
              subject: `Service Query: ${sendErrorData.serviceName} - ${companyDetails.name}`,
              body: `Service: ${sendErrorData.serviceName}\nName: ${sendErrorData.name}\nEmail: ${sendErrorData.email}\nPhone: ${sendErrorData.phone}\nCompany: ${sendErrorData.company || "-"}\n\nDetails:\n${sendErrorData.message}`,
            })}
            className="fa-btn-ghost"
            style={{ padding: "7px 12px", fontSize: 12 }}
          >
            <EmailIcon size={14} />
            <span>Open Mail App</span>
          </a>
        </div>
      )}
    </form>
  );
}

export default ServiceQueryForm;
