const DEFAULT_RELAY =
  "https://send-mail-redirect-boostmysites.vercel.app/send-email";
const MAX_BODY_LENGTH = 12000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  // This endpoint is intended for same-origin website submissions only.
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const payload = req.body && typeof req.body === "object" ? req.body : {};
  const name = String(payload.name || "Website visitor").trim().slice(0, 160);
  const subject = String(payload.subject || "New Inquiry - Flamingo Aura")
    .trim()
    .slice(0, 180);
  const body = String(payload.body || "").trim();
  const replyTo = String(payload.record?.email || "").trim();

  if (!body || body.length > MAX_BODY_LENGTH) {
    return res.status(400).json({ error: "Please provide a valid message (maximum 12,000 characters)." });
  }
  if (replyTo && !EMAIL_PATTERN.test(replyTo)) {
    return res.status(400).json({ error: "Invalid reply email address." });
  }

  // Never allow a public request to choose an arbitrary recipient.
  const mailTo = process.env.MAIL_TO || "info@flamingoaura.com";

  if (process.env.EXCEL_WEBHOOK_URL && payload.record) {
    try {
      await fetch(process.env.EXCEL_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload.record),
      });
    } catch {
      // Spreadsheet sync is optional and must not block inquiry delivery.
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM || "Flamingo Aura <onboarding@resend.dev>",
          to: [mailTo],
          subject,
          text: body,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });

      const resendData = await resendRes.json().catch(() => ({}));
      if (!resendRes.ok) {
        return res.status(resendRes.status).json({
          error: resendData?.message || "Email delivery failed",
        });
      }
      return res.status(200).json({ success: true, provider: "resend", id: resendData.id });
    } catch {
      return res.status(502).json({ error: "Email service is temporarily unavailable." });
    }
  }

  try {
    const relayRes = await fetch(DEFAULT_RELAY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, to: mailTo, subject, body }),
    });

    const text = await relayRes.text();
    let parsed = {};
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      parsed = { message: text };
    }

    if (!relayRes.ok || parsed.error) {
      return res.status(relayRes.status || 502).json({
        error: parsed.error || parsed.message || "Email relay failed",
      });
    }
    return res.status(200).json({ success: true, provider: "relay" });
  } catch {
    return res.status(502).json({ error: "Email relay is temporarily unavailable." });
  }
}
