/**
 * HTML emails sent by the contact form (app/actions/contact.ts).
 * Email clients ignore <style> tags and modern CSS, so everything is table-based with inline styles.
 */
import { CONTACT } from "@/lib/content";

export type Enquiry = {
  service: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  message: string;
};

type Email = { subject: string; html: string; text: string };

const C = {
  brand: "#1590d0",
  ink: "#17283b",
  muted: "#56637a",
  bg: "#f5f4f0",
  line: "#e6e3dc",
  tint: "#e2f3fb",
};
const FONT = "font-family:Arial,Helvetica,sans-serif;";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const firstName = (name: string) => name.split(/\s+/)[0].slice(0, 40);
const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Pill-shaped button that renders in Gmail, Outlook and Apple Mail. */
function button(href: string, label: string) {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td bgcolor="${C.brand}" style="border-radius:999px">
        <a href="${esc(href)}" style="${FONT}display:inline-block;padding:13px 26px;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px">${label}</a>
      </td>
    </tr></table>`;
}

/** Shared frame: logo header, white card, small footer. */
function layout({ site, preheader, body, footer }: { site: string; preheader: string; body: string; footer: string }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:${C.bg}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background:${C.bg}">
    <tr><td align="center" style="padding:32px 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
        <tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${C.line};border-radius:20px;overflow:hidden">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="height:4px;background:${C.brand};font-size:0;line-height:0">&nbsp;</td></tr>
            <tr><td style="padding:26px 32px;border-bottom:1px solid ${C.line}">
              <a href="${esc(site)}" style="text-decoration:none">
                <img src="${esc(site)}/images/logo.png" width="118" alt="Ezify" style="display:block;border:0;height:auto;${FONT}font-size:24px;font-weight:bold;color:${C.brand}">
              </a>
            </td></tr>
            <tr><td style="padding:32px">${body}</td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:20px 24px;${FONT}font-size:12px;line-height:18px;color:${C.muted};text-align:center">${footer}</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function eyebrow(text: string) {
  return `<p style="margin:0 0 10px;${FONT}font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${C.brand}">${text}</p>`;
}

function heading(html: string) {
  return `<h1 style="margin:0;${FONT}font-size:24px;line-height:31px;font-weight:bold;color:${C.ink}">${html}</h1>`;
}

/* ── 1. notification for the Ezify team ─────────────────────── */

export function teamNotification(d: Enquiry, site: string): Email {
  const service = d.service || "General enquiry";
  const received = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Karachi",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const notGiven = `<span style="color:${C.muted}">Not provided</span>`;
  const link = (href: string, text: string) =>
    `<a href="${esc(href)}" style="color:${C.brand};text-decoration:none;font-weight:bold">${esc(text)}</a>`;

  const rows: [string, string][] = [
    ["Name", esc(d.name)],
    ["Email", link(`mailto:${d.email}`, d.email)],
    ["Phone", d.phone ? link(telHref(d.phone), d.phone) : notGiven],
    ["Company", d.company ? esc(d.company) : notGiven],
  ];

  const body = `
    ${eyebrow("New website enquiry")}
    ${heading(`${esc(d.name)} is interested in <span style="color:${C.brand}">${esc(service)}</span>`)}
    <p style="margin:10px 0 0;${FONT}font-size:13px;color:${C.muted}">Received ${received} (Pakistan time)</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px;border-top:1px solid ${C.line}">
      ${rows
        .map(
          ([k, v]) => `
        <tr>
          <td width="110" valign="top" style="padding:13px 0;border-bottom:1px solid ${C.line};${FONT}font-size:13px;color:${C.muted}">${k}</td>
          <td valign="top" style="padding:13px 0;border-bottom:1px solid ${C.line};${FONT}font-size:15px;color:${C.ink}">${v}</td>
        </tr>`,
        )
        .join("")}
    </table>

    <p style="margin:26px 0 8px;${FONT}font-size:13px;font-weight:bold;color:${C.ink}">Message</p>
    <div style="padding:16px 18px;background:${C.bg};border-left:3px solid ${C.brand};border-radius:8px;${FONT}font-size:15px;line-height:23px;color:${C.ink};white-space:pre-wrap">${esc(d.message)}</div>

    <div style="margin-top:28px">${button(
      `mailto:${d.email}?subject=${encodeURIComponent(`Re: Your ${service} enquiry with Ezify`)}`,
      `Reply to ${esc(firstName(d.name))}`,
    )}</div>`;

  const host = new URL(site).host;
  return {
    subject: `New enquiry: ${service} | ${d.name}`,
    html: layout({
      site,
      preheader: `${d.name} sent an enquiry about ${service}.`,
      body,
      footer: `Sent from the contact form on ${esc(host)}.<br>Hitting Reply on this email answers ${esc(d.name)} directly.`,
    }),
    text: [
      `New website enquiry: ${service}`,
      `Received ${received} (Pakistan time)`,
      "",
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Phone: ${d.phone || "Not provided"}`,
      `Company: ${d.company || "Not provided"}`,
      "",
      "Message:",
      d.message,
    ].join("\n"),
  };
}

/* ── 2. confirmation for the visitor ────────────────────────── */

const NEXT_STEPS = [
  ["We review your request", "Our team looks at where your business is today and what you want to improve."],
  ["We get in touch", "A specialist contacts you within one business day to talk it through."],
  ["You get a clear plan", "You’ll know who’s working on it, when it’s done and what you’ll pay."],
];

export function visitorConfirmation(d: Enquiry, site: string): Email {
  const name = firstName(d.name);
  const service = d.service && d.service !== "Something else" ? d.service : "";
  const phoneHref = telHref(CONTACT.phone);

  const steps = NEXT_STEPS.map(
    ([title, desc], i) => `
      <tr>
        <td width="44" valign="top" style="padding:0 0 18px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td width="30" height="30" align="center" valign="middle" bgcolor="${C.tint}" style="border-radius:999px;${FONT}font-size:13px;font-weight:bold;color:${C.brand}">${i + 1}</td>
          </tr></table>
        </td>
        <td valign="top" style="padding:4px 0 18px;${FONT}">
          <p style="margin:0;font-size:15px;font-weight:bold;color:${C.ink}">${title}</p>
          <p style="margin:4px 0 0;font-size:14px;line-height:21px;color:${C.muted}">${desc}</p>
        </td>
      </tr>`,
  ).join("");

  const body = `
    ${eyebrow("Request received")}
    ${heading(`Thanks for reaching out, ${esc(name)}.`)}
    <p style="margin:14px 0 0;${FONT}font-size:15px;line-height:24px;color:${C.muted}">
      We’ve received your request${service ? ` about <strong style="color:${C.ink}">${esc(service)}</strong>` : ""}.
      A specialist from our team will review it and get back to you <strong style="color:${C.ink}">within one business day</strong>.
    </p>

    <p style="margin:30px 0 16px;${FONT}font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${C.ink}">What happens next</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px">
      <tr><td bgcolor="${C.tint}" style="padding:20px 22px;border-radius:14px;${FONT}font-size:14px;line-height:22px;color:${C.ink}">
        <strong>Need to add something?</strong> Just reply to this email, or reach us directly:<br>
        <a href="${phoneHref}" style="color:${C.brand};text-decoration:none;font-weight:bold">${esc(CONTACT.phone)}</a>
        &nbsp;·&nbsp;
        <a href="mailto:${CONTACT.email}" style="color:${C.brand};text-decoration:none;font-weight:bold">${esc(CONTACT.email)}</a>
      </td></tr>
    </table>

    <div style="margin-top:28px">${button(site, "Visit our website")}</div>

    <p style="margin:28px 0 0;${FONT}font-size:15px;line-height:24px;color:${C.ink}">
      Talk soon,<br><strong>The Ezify Team</strong>
    </p>`;

  const host = new URL(site).host;
  return {
    subject: `Thanks, ${name}! We’ve received your request`,
    html: layout({
      site,
      preheader: "A specialist from our team will get back to you within one business day.",
      body,
      footer: `Ezify SMC (Pvt.) Ltd. · ${esc(CONTACT.address)}<br>You’re receiving this because you submitted the contact form on ${esc(host)}.`,
    }),
    text: [
      `Thanks for reaching out, ${name}.`,
      "",
      `We’ve received your request${service ? ` about ${service}` : ""}. A specialist from our team will get back to you within one business day.`,
      "",
      "What happens next:",
      ...NEXT_STEPS.map(([t, desc], i) => `${i + 1}. ${t}: ${desc}`),
      "",
      `Need to add something? Reply to this email, call ${CONTACT.phone} or write to ${CONTACT.email}.`,
      "",
      "Talk soon,",
      "The Ezify Team",
      site,
    ].join("\n"),
  };
}
