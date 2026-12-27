import { emailLogo } from "@/lib/email-logo";

const font = "Geist, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

// Tables and inline styles, because many email apps ignore modern CSS.
function confirmationHtml(link: string, unsubscribeLink: string) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f4;font-family:${font};color:#0c0a09">
<div style="display:none;max-height:0;overflow:hidden">One click and you're on the CollabHub waitlist.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f5f4">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td style="padding:0 8px 20px">
      <img src="cid:logo" width="32" height="32" alt="" style="vertical-align:middle;border:0">
      <span style="vertical-align:middle;margin-left:8px;font-size:18px;font-weight:600">CollabHub</span>
    </td></tr>
    <tr><td bgcolor="#ffffff" style="border:1px solid #e7e5e4;border-radius:24px;padding:40px 32px">
      <h1 style="margin:0;font-size:30px;line-height:1.15;letter-spacing:-0.5px">One click left</h1>
      <p style="margin:16px 0 0;font-size:16px;line-height:1.6;color:#57534e">Thanks for your interest! Confirm your email to save your spot on the waitlist.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0">
        <tr><td bgcolor="#9ae600" style="border-radius:999px">
          <a href="${link}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:bold;color:#35530e;text-decoration:none">Confirm my email</a>
        </td></tr>
      </table>
      <p style="margin:0;border-top:1px solid #e7e5e4;padding-top:20px;font-size:13px;line-height:1.6;color:#79716b">Button not working? Copy this link into your browser:<br><a href="${link}" style="color:#57534e;word-break:break-all">${link}</a></p>
    </td></tr>
    <tr><td align="center" style="padding:20px 8px 0;font-size:12px;line-height:1.6;color:#79716b">You got this email because someone entered this address on the CollabHub waitlist.<br>If that wasn't you, just ignore it.<br><a href="${unsubscribeLink}" style="color:#79716b">Unsubscribe and delete my address</a></td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

export async function sendConfirmationEmail(email: string, token: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const siteUrl = process.env.SITE_URL;
  if (!apiKey || !from || !siteUrl) throw new Error("RESEND_API_KEY, EMAIL_FROM or SITE_URL is missing.");

  const link = `${siteUrl.replace(/\/$/, "")}/confirm?token=${token}`;
  const unsubscribeLink = link.replace("/confirm?", "/unsubscribe?");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      reply_to: process.env.EMAIL_REPLY_TO || undefined,
      subject: "Confirm your spot on the CollabHub waitlist",
      text: `Hi,\n\nplease confirm your spot on the CollabHub waitlist:\n${link}\n\nIf you didn't sign up, just ignore this email.\nUnsubscribe: ${unsubscribeLink}\n`,
      html: confirmationHtml(link, unsubscribeLink),
      // Sent inside the email (not loaded from your site), so it also shows while testing locally.
      attachments: [{ filename: "logo.png", content: emailLogo, content_id: "logo" }],
    }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}: ${await response.text()}`);
}
