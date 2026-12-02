"use server";

import nodemailer from "nodemailer";
import { headers } from "next/headers";
import { CONTACT } from "@/lib/content";
import { teamNotification, visitorConfirmation, type Enquiry } from "@/lib/email-templates";

export type ContactResult = { ok: true } | { ok: false; error: string };

const MAX = { name: 120, email: 200, company: 160, phone: 40, service: 60, message: 5000 };
const FAILED = "Something went wrong. Please email or call us directly.";

function field(formData: FormData, key: keyof typeof MAX) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim().slice(0, MAX[key]) : "";
}

/** Public address of the site, used for the logo and links inside the emails. */
async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Contact form handler (SMTP settings in .env.local / Vercel env vars):
 * 1. emails the enquiry to CONTACT_TO (required: the form fails if this fails)
 * 2. sends the visitor a "we got your request" confirmation (best effort)
 */
export async function sendContact(formData: FormData): Promise<ContactResult> {
  // honeypot: real visitors never see or fill this field
  if (formData.get("website")) return { ok: true };

  const data: Enquiry = {
    service: field(formData, "service"),
    name: field(formData, "name"),
    email: field(formData, "email"),
    company: field(formData, "company"),
    phone: field(formData, "phone"),
    message: field(formData, "message"),
  };

  if (!data.name || !data.message || !/^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/.test(data.email)) {
    return { ok: false, error: "Please fill in your name, a valid email and a message." };
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error("[contact] SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS).");
    return { ok: false, error: FAILED };
  }

  const port = Number(SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const site = await siteUrl();
  const toTeam = teamNotification(data, site);
  const toVisitor = visitorConfirmation(data, site);

  const [team, visitor] = await Promise.allSettled([
    transporter.sendMail({
      from: `"Ezify Website" <${SMTP_USER}>`,
      to: CONTACT_TO || SMTP_USER,
      replyTo: `"${data.name.replace(/["<>]/g, "")}" <${data.email}>`,
      ...toTeam,
    }),
    transporter.sendMail({
      from: `"Ezify" <${SMTP_USER}>`,
      to: data.email,
      replyTo: CONTACT.email,
      ...toVisitor,
    }),
  ]);

  if (visitor.status === "rejected") console.error("[contact] confirmation email failed:", visitor.reason);
  if (team.status === "rejected") {
    console.error("[contact] sendMail failed:", team.reason);
    return { ok: false, error: FAILED };
  }
  return { ok: true };
}
