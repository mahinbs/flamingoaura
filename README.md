# Flamingo Aura — Vercel Deployment

This is a Create React App website configured for deployment on Vercel.

## Requirements

- Node.js 20.x (see `.nvmrc` and `package.json`)
- npm 10 or newer
- A Vercel account

## Run locally

```bash
npm ci
npm start
```

## Production build

```bash
npm ci
npm run build
```

The production output is generated in `build/`.

## Deploy to Vercel

1. Extract this ZIP.
2. Push the extracted project to a new GitHub repository.
3. In Vercel, select **Add New → Project** and import that repository.
4. Keep the detected framework as **Create React App** and confirm:
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: `build`
5. Add the environment variables below in **Project → Settings → Environment Variables**.
6. Deploy. After changing environment variables, trigger a new deployment.

`vercel.json` contains the SPA fallback for React Router, excluding `/api/*` so the serverless function remains reachable. The `/api/send-email` function is included in this repository.

## Environment variables

Set these in Vercel. Do not commit real secrets to Git.

| Variable | Required | Purpose |
|---|---|---|
| `MAIL_TO` | Recommended | Destination inbox; defaults to `info@flamingoaura.com` |
| `RESEND_API_KEY` | Optional | Resend API key. If set, email is sent through Resend |
| `MAIL_FROM` | Optional | Verified sender identity for Resend; defaults to Resend's onboarding sender |
| `EXCEL_WEBHOOK_URL` | Optional | Server-side Power Automate / Google Apps Script webhook |
| `REACT_APP_EMAIL_ENDPOINT` | Optional | Browser endpoint; defaults in source to the site's `/api/send-email` route |
| `REACT_APP_EXCEL_WEBHOOK_URL` | Optional | Optional browser-side spreadsheet webhook |

For production email delivery, configure `RESEND_API_KEY` and a sender domain verified in Resend, then set `MAIL_FROM` to an address on that verified domain. Keep `RESEND_API_KEY` server-side; never prefix it with `REACT_APP_`.

## Notes

- Contact and service inquiry submissions use `/api/send-email` first and retain the existing relay fallback.
- The email API only sends to `MAIL_TO` (or the site's default inbox); visitors cannot choose an arbitrary recipient.
- Spreadsheet sync is optional. Configure `EXCEL_WEBHOOK_URL` for server-side sync across visitors.
- The admin inquiry export currently stores inquiry records in the visitor's browser storage; it is not a shared server database.
- Do not add `.env` files or API keys to the ZIP or Git repository.
