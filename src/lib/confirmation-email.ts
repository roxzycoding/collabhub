import { instagramUrl } from "@/config/site";
import { emailLogo } from "@/lib/email-logo";

const font = "Geist, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

const paragraph = "margin:16px 0 0;font-size:16px;line-height:1.6;color:#57534e";

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0">
    <tr><td bgcolor="#9ae600" style="border-radius:999px">
      <a href="${href}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:bold;color:#35530e;text-decoration:none">${label}</a>
    </td></tr>
  </table>`;
}

// Tables and inline styles, because many email apps ignore modern CSS.
function layout({ preview, title, content, footer }: { preview: string; title: string; content: string; footer: string }) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f4;font-family:${font};color:#0c0a09">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f5f4">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td style="padding:0 8px 20px">
      <img src="cid:logo" width="32" height="32" alt="" style="vertical-align:middle;border:0">
      <span style="vertical-align:middle;margin-left:8px;font-size:18px;font-weight:600">CollabHub</span>
    </td></tr>
    <tr><td bgcolor="#ffffff" style="border:1px solid #e7e5e4;border-radius:24px;padding:40px 32px">
      <h1 style="margin:0;font-size:30px;line-height:1.15;letter-spacing:-0.5px">${title}</h1>
      ${content}
    </td></tr>
    <tr><td align="center" style="padding:20px 8px 0;font-size:12px;line-height:1.6;color:#79716b">${footer}</td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

function links(token: string) {
  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) throw new Error("SITE_URL is missing.");
  const base = siteUrl.replace(/\/$/, "");
  return { confirm: `${base}/confirm?token=${token}`, unsubscribe: `${base}/unsubscribe?token=${token}` };
}

async function send(message: { to: string; subject: string; text: string; html: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new Error("RESEND_API_KEY or EMAIL_FROM is missing.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      ...message,
      to: [message.to],
      from,
      reply_to: process.env.EMAIL_REPLY_TO || undefined,
      // Sent inside the email (not loaded from your site), so it also shows while testing locally.
      attachments: [{ filename: "logo.png", content: emailLogo, content_id: "logo" }],
    }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}: ${await response.text()}`);
}

const unsubscribeAnchor = (href: string) =>
  `<a href="${href}" style="color:#79716b">Unsubscribe and delete my address</a>`;

export async function sendConfirmationEmail(email: string, token: string) {
  const { confirm, unsubscribe } = links(token);
  await send({
    to: email,
    subject: "Confirm your spot on the CollabHub waitlist",
    text: `Hi,\n\nplease confirm your spot on the CollabHub waitlist:\n${confirm}\n\nIf you didn't sign up, just ignore this email.\nUnsubscribe: ${unsubscribe}\n`,
    html: layout({
      preview: "One click and you're on the CollabHub waitlist.",
      title: "One click left",
      content: `<p style="${paragraph}">Thanks for your interest! Confirm your email to save your spot on the waitlist.</p>
      ${button(confirm, "Confirm my email")}
      <p style="margin:28px 0 0;border-top:1px solid #e7e5e4;padding-top:20px;font-size:13px;line-height:1.6;color:#79716b">Button not working? Copy this link into your browser:<br><a href="${confirm}" style="color:#57534e;word-break:break-all">${confirm}</a></p>`,
      footer: `You got this email because someone entered this address on the CollabHub waitlist.<br>If that wasn't you, just ignore it.<br>${unsubscribeAnchor(unsubscribe)}`,
    }),
  });
}

export async function sendWelcomeEmail(email: string, token: string) {
  const { unsubscribe } = links(token);
  const intro = "Thank you for joining the waitlist. It means a lot at this early stage.";
  const what = "CollabHub will be one place for small teams to chat, call and plan, with an AI teammate that remembers decisions, tasks and deadlines.";
  const next = "I'm building it on my own and in public. The app isn't ready yet, and I'll email you once it launches.";
  const follow = instagramUrl ? "Until then, you can follow the journey on Instagram." : "";
  const reply = "Have an idea or a problem your team keeps running into? Just reply to this email.";

  await send({
    to: email,
    subject: "You're on the CollabHub waitlist",
    text: `Hi,\n\n${intro}\n\n${what}\n\n${next}\n\n${follow ? `${follow}\n${instagramUrl}\n\n` : ""}${reply}\n\nLukas\n\nUnsubscribe: ${unsubscribe}\n`,
    html: layout({
      preview: "Thanks for joining. Here's what happens next.",
      title: "You're on the list",
      content: `${[intro, what, next, follow].filter(Boolean).map((line) => `<p style="${paragraph}">${line}</p>`).join("")}
      ${instagramUrl ? button(instagramUrl, "Follow on Instagram") : ""}
      <p style="${paragraph}">${reply}</p>
      <p style="${paragraph}">Lukas</p>`,
      footer: `You got this email because you confirmed your spot on the CollabHub waitlist.<br>${unsubscribeAnchor(unsubscribe)}`,
    }),
  });
}

// Team names are typed by users, so they must not become HTML.
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export async function sendInvitationEmail(email: string, workspace: string, token: string) {
  const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");
  if (!siteUrl) throw new Error("SITE_URL is missing.");
  const href = `${siteUrl}/invite/${token}`;
  const name = escapeHtml(workspace);

  await send({
    to: email,
    subject: "You're invited to a CollabHub workspace",
    text: `Hi,\n\nyou're invited to join "${workspace}" on CollabHub:\n${href}\n\nThe link is valid for 7 days. If you don't know the team, ignore this email.\n`,
    html: layout({
      preview: "Join your team on CollabHub.",
      title: "You're invited",
      content: `<p style="${paragraph}">You're invited to join <strong>${name}</strong> on CollabHub.</p>
      ${button(href, "Open invitation")}
      <p style="${paragraph}">The link is valid for 7 days.</p>`,
      footer: "A member of this workspace entered your address. If you don't know them, ignore this email.",
    }),
  });
}
