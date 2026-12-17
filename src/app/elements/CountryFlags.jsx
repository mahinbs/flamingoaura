import React from "react";

export function CountryFlag({ code, size = 28, className = "" }) {
  const height = Math.round((size * 2) / 3);

  switch (code) {
    case "USA":
      return (
        <svg
          width={size}
          height={height}
          viewBox="0 0 36 24"
          className={className}
          aria-hidden="true"
        >
          <rect width="36" height="24" rx="3" fill="#B22234" />
          <g fill="#FFFFFF">
            <rect y="3.7" width="36" height="1.85" />
            <rect y="7.4" width="36" height="1.85" />
            <rect y="11.1" width="36" height="1.85" />
            <rect y="14.8" width="36" height="1.85" />
            <rect y="18.5" width="36" height="1.85" />
          </g>
          <rect width="16" height="13" rx="2" fill="#3C3B6E" />
          <g fill="#FFFFFF" opacity="0.95">
            <circle cx="3.2" cy="3" r="0.8" />
            <circle cx="6.6" cy="3" r="0.8" />
            <circle cx="10" cy="3" r="0.8" />
            <circle cx="13.4" cy="3" r="0.8" />
            <circle cx="4.9" cy="5.5" r="0.8" />
            <circle cx="8.3" cy="5.5" r="0.8" />
            <circle cx="11.7" cy="5.5" r="0.8" />
            <circle cx="3.2" cy="8" r="0.8" />
            <circle cx="6.6" cy="8" r="0.8" />
            <circle cx="10" cy="8" r="0.8" />
            <circle cx="13.4" cy="8" r="0.8" />
            <circle cx="4.9" cy="10.5" r="0.8" />
            <circle cx="8.3" cy="10.5" r="0.8" />
            <circle cx="11.7" cy="10.5" r="0.8" />
          </g>
        </svg>
      );

    case "UK":
      return (
        <svg
          width={size}
          height={height}
          viewBox="0 0 36 24"
          className={className}
          aria-hidden="true"
        >
          <clipPath id="faUkClip">
            <rect width="36" height="24" rx="3" />
          </clipPath>
          <g clipPath="url(#faUkClip)">
            <rect width="36" height="24" fill="#012169" />
            <path d="M0 0L36 24M36 0L0 24" stroke="#FFFFFF" strokeWidth="4.6" />
            <path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
            <path d="M18 0V24M0 12H36" stroke="#FFFFFF" strokeWidth="6.4" />
            <path d="M18 0V24M0 12H36" stroke="#C8102E" strokeWidth="3.8" />
          </g>
        </svg>
      );

    case "UAE":
      return (
        <svg
          width={size}
          height={height}
          viewBox="0 0 36 24"
          className={className}
          aria-hidden="true"
        >
          <clipPath id="faUaeClip">
            <rect width="36" height="24" rx="3" />
          </clipPath>
          <g clipPath="url(#faUaeClip)">
            <rect width="36" height="8" fill="#00732F" />
            <rect y="8" width="36" height="8" fill="#FFFFFF" />
            <rect y="16" width="36" height="8" fill="#000000" />
            <rect width="9.5" height="24" fill="#FF0000" />
          </g>
        </svg>
      );

    case "QATAR":
      return (
        <svg
          width={size}
          height={height}
          viewBox="0 0 36 24"
          className={className}
          aria-hidden="true"
        >
          <clipPath id="faQatarClip">
            <rect width="36" height="24" rx="3" />
          </clipPath>
          <g clipPath="url(#faQatarClip)">
            <rect width="36" height="24" fill="#8D1B3D" />
            <path
              d="M0 0H10.5L14 1.5L10.5 3L14 4.5L10.5 6L14 7.5L10.5 9L14 10.5L10.5 12L14 13.5L10.5 15L14 16.5L10.5 18L14 19.5L10.5 21L14 22.5L10.5 24H0Z"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      );

    case "CANADA":
      return (
        <svg
          width={size}
          height={height}
          viewBox="0 0 36 24"
          className={className}
          aria-hidden="true"
        >
          <clipPath id="faCanadaClip">
            <rect width="36" height="24" rx="3" />
          </clipPath>
          <g clipPath="url(#faCanadaClip)">
            <rect width="36" height="24" fill="#FFFFFF" />
            <rect width="9" height="24" fill="#FF0000" />
            <rect x="27" width="9" height="24" fill="#FF0000" />
            <path
              d="M18 4.2L19.4 7.8L22.2 6.8L20.9 10.6L23.8 11.4L22.6 13.2L23.5 14.4L19.2 14.9L19.6 19.5H16.4L16.8 14.9L12.5 14.4L13.4 13.2L12.2 11.4L15.1 10.6L13.8 6.8L16.6 7.8Z"
              fill="#FF0000"
            />
          </g>
        </svg>
      );

    case "AUSTRALIA":
      return (
        <svg
          width={size}
          height={height}
          viewBox="0 0 36 24"
          className={className}
          aria-hidden="true"
        >
          <clipPath id="faAusClip">
            <rect width="36" height="24" rx="3" />
          </clipPath>
          <g clipPath="url(#faAusClip)">
            <rect width="36" height="24" fill="#012169" />
            <g>
              <clipPath id="faAusCanton">
                <rect width="18" height="12" />
              </clipPath>
              <g clipPath="url(#faAusCanton)">
                <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
                <path d="M0 0L18 12M18 0L0 12" stroke="#E4002B" strokeWidth="1.2" />
                <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="3.2" />
                <path d="M9 0V12M0 6H18" stroke="#E4002B" strokeWidth="1.8" />
              </g>
            </g>
            <g fill="#FFFFFF">
              <circle cx="9" cy="17.5" r="2" />
              <circle cx="27" cy="5.5" r="1.2" />
              <circle cx="23.5" cy="10" r="1.2" />
              <circle cx="30.5" cy="9.5" r="1.1" />
              <circle cx="27" cy="17.5" r="1.3" />
              <circle cx="29" cy="13.2" r="0.85" />
            </g>
          </g>
        </svg>
      );

    default:
      return null;
  }
}
