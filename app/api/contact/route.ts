// Contact form endpoint. Verifies Google reCAPTCHA v2 when configured,
// then delivers the message via Brevo's transactional email API.

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

const TO_EMAIL = "patrick@metroassoc.com";
const TO_NAME = "Metro Associates";

const SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL ?? "patrick@metroassoc.com";
const SENDER_NAME = process.env.BREVO_SENDER_NAME ?? "Metro Associates Website";

const RECAPTCHA_SECRET = (process.env.RECAPTCHA_SECRET_KEY ?? "").trim();

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  let body: {
    captchaToken?: string;
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    message?: string;
    sms?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "invalid-request" }, { status: 400 });
  }

  const captchaToken = (body.captchaToken ?? "").toString();
  const name = (body.name ?? "").toString().trim().slice(0, 200);
  const email = (body.email ?? "").toString().trim().slice(0, 200);
  const phone = (body.phone ?? "").toString().trim().slice(0, 100);
  const company = (body.company ?? "").toString().trim().slice(0, 200);
  const message = (body.message ?? "").toString().trim().slice(0, 5000);
  const sms = body.sms ? "Yes" : "No";

  if (!name || !email || !message) {
    return Response.json({ success: false, error: "missing-fields" }, { status: 400 });
  }

  // Verify reCAPTCHA when configured. No-ops when secret key is not set.
  if (RECAPTCHA_SECRET) {
    if (!captchaToken) {
      return Response.json({ success: false, error: "missing-captcha" }, { status: 400 });
    }
    try {
      const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: RECAPTCHA_SECRET, response: captchaToken }),
        cache: "no-store",
      });
      const data = (await res.json()) as { success?: boolean };
      if (!data.success) {
        return Response.json({ success: false, error: "captcha-failed" }, { status: 400 });
      }
    } catch {
      return Response.json({ success: false, error: "captcha-unreachable" }, { status: 502 });
    }
  }

  // Deliver the message via Brevo.
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return Response.json({ success: false, error: "email-not-configured" }, { status: 500 });
  }

  const html = `
    <table cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1a1a;line-height:1.6;">
      <tr><td><strong>New website inquiry</strong></td></tr>
      <tr><td style="padding-top:10px"><strong>Name:</strong> ${esc(name)}</td></tr>
      <tr><td><strong>Email:</strong> ${esc(email)}</td></tr>
      <tr><td><strong>Phone:</strong> ${esc(phone) || "Not provided"}</td></tr>
      <tr><td><strong>Company / Agency:</strong> ${esc(company) || "Not provided"}</td></tr>
      <tr><td><strong>SMS consent:</strong> ${sms}</td></tr>
      <tr><td style="padding-top:14px;white-space:pre-wrap">${esc(message)}</td></tr>
    </table>`;

  const payload = {
    sender: { email: SENDER_EMAIL, name: SENDER_NAME },
    to: [{ email: TO_EMAIL, name: TO_NAME }],
    replyTo: { email, name: name || email },
    subject: `Website Inquiry: ${name || "New contact"}`,
    htmlContent: html,
  };

  try {
    const res = await fetch(BREVO_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return Response.json(
        { success: false, error: "send-failed", status: res.status, detail: detail.slice(0, 300) },
        { status: 502 }
      );
    }
  } catch {
    return Response.json({ success: false, error: "send-unreachable" }, { status: 502 });
  }

  return Response.json({ success: true });
}
