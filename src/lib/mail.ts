/**
 * Email via the Resend REST API — plain fetch, no SDK needed.
 * Free tier: sender must be onboarding@resend.dev and the recipient must be
 * the Resend account owner's inbox, until a domain is verified.
 * Emails render through one shell (baseEmailHtml) that samples the product's
 * design tokens (paper surface, terracotta accent, serif headings) so a
 * notification reads as coming from the same product, not a mail-merge template.
 */

const RESEND_API = "https://api.resend.com/emails";

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return; // silently skip if not configured
  const res = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "onboarding@resend.dev",
      to,
      subject,
      html,
    }),
  });
  if (!res.ok) {
    // Email is best-effort: a free-tier domain/recipient restriction (or any
    // provider error) must not fail the operation that triggered it (e.g.
    // posting a comment). Log and move on.
    const body = await res.text();
    console.error(`[Resend] missed ${subject} → ${to}: ${res.status} ${body.slice(0, 200)}`);
    return;
  }
  return (await res.json()) as { id: string };
}

export async function sendInviteEmail({ to, name, code }: { to: string; name: string; code: string }) {
  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const signUpUrl = `${appUrl}/sign-up?code=${encodeURIComponent(code)}&email=${encodeURIComponent(to)}`;
  return sendEmail({
    to,
    subject: `You're invited to join Gantt — your setup code`,
    html: baseEmailHtml({
      title: "Welcome to Gantt",
      headline: `${escapeHtml(name)}, you're on the team now. Use your setup code to verify your invite and create a password.`,
      rows: [{ label: "Invited email", value: escapeHtml(to) }],
      body: `<div style="background:#fff;border:1px solid #e3d9c6;border-radius:12px;padding:22px 24px;">
        <div style="font-size:30px;font-weight:700;letter-spacing:8px;color:#ae5a2c;">${escapeHtml(code)}</div>
      </div>
      <p style="margin:14px 0 0;font-size:13px;line-height:1.6;color:#a3977f;">This code expires in 24 hours and only works with <strong style="color:#6f6555;">${escapeHtml(to)}</strong>.</p>`,
      cta: { label: "Verify code & create account", url: signUpUrl },
      footer: "If you weren't expecting this email, you can ignore it — the code expires on its own.",
    }),
  });
}

/**
 * Shared email shell — brand mark, headline, optional info rows, CTA button.
 * All transactional emails render through this so the family looks consistent,
 * sampled from the product's own design tokens.
 */
export function baseEmailHtml({
  title,
  headline,
  rows = [],
  body = "",
  cta,
  footer = "",
}: {
  title: string;
  headline: string;
  rows?: { label: string; value: string }[];
  body?: string;
  cta?: { label: string; url: string };
  footer?: string;
}) {
  const BODY = "#fffcf6"; // surface
  const INK = "#2c261e"; // ink
  const INK2 = "#6f6555"; // ink-2
  const MUTED = "#a3977f"; // ink-muted
  const LINE = "#e3d9c6"; // line
  const ACCENT = "#ae5a2c"; // terracotta
  const BG = "#f4ede2"; // paper ground

  const rowsHtml = rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid ${LINE};border-radius:12px;margin-top:28px;">
        ${rows
          .map(
            (r) => `<tr>
          <td style="padding:12px 24px;border-bottom:1px solid ${LINE};font-size:12px;color:${MUTED};">${escapeHtml(r.label)}</td>
          <td style="padding:12px 24px;border-bottom:1px solid ${LINE};font-size:14px;font-weight:600;color:${INK};">${escapeHtml(r.value)}</td>
        </tr>`,
          )
          .join("")}
      </table>`
    : "";

  const ctaHtml = cta
    ? `<tr>
      <td align="center" style="padding:32px 48px 0;">
        <a href="${cta.url}" style="display:inline-block;background:${ACCENT};color:#fff6ec;text-decoration:none;font-size:15px;font-weight:600;border-radius:999px;padding:13px 26px;">${escapeHtml(cta.label)}</a>
      </td>
    </tr>`
    : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:${BG};font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG};padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;background:${BODY};border:1px solid ${LINE};border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:20px 40px 0;">
                <span style="display:inline-block;background:${ACCENT};border-radius:8px;padding:6px 12px;color:#fff6ec;font-family:'Newsreader',Georgia,serif;font-size:16px;font-weight:600;letter-spacing:0.2px;">Gantt</span>
              </td>
            </tr>
            <tr>
              <td align="left" style="padding:30px 40px 0;">
                <h1 style="margin:0 0 14px;font-family:'Newsreader',Georgia,serif;font-size:28px;line-height:1.22;color:${INK};">${escapeHtml(title)}</h1>
                <p style="margin:0;font-size:15px;line-height:1.7;color:${INK2};">${headline}</p>
              </td>
            </tr>
            ${rowsHtml}
            <tr>
              <td align="left" style="padding:26px 40px 0;">${body}</td>
            </tr>
            ${ctaHtml}
            <tr>
              <td align="left" style="padding:30px 40px 26px;">
                <p style="margin:0;font-size:12px;line-height:1.7;color:${MUTED};">${footer || "Sent from your project workspace."}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

// ── Approval notification email ──────────────────────────────────────────────

export async function sendApprovalEmail({
  to,
  reviewerName,
  projectName,
  projectStatus,
  projectStart,
  projectEnd,
  actorName,
  nextStep,
  projectUrl,
}: {
  to: string;
  reviewerName: string;
  projectName: string;
  projectStatus: string;
  projectStart: string;
  projectEnd: string;
  actorName: string;
  nextStep: string;
  projectUrl: string;
}) {
  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const fullUrl = `${appUrl}${projectUrl}`;
  return sendEmail({
    to,
    subject: `Review needed: ${projectName}`,
    html: baseEmailHtml({
      title: "Approval needed",
      headline: `${escapeHtml(reviewerName)} — ${escapeHtml(actorName)} advanced "${escapeHtml(projectName)}" and your review is next.`,
      rows: [
        { label: "Project", value: projectName },
        { label: "Status", value: projectStatus },
        { label: "Timeline", value: `${fmtDate(projectStart)} — ${fmtDate(projectEnd)}` },
        { label: "Your step", value: nextStep },
      ],
      cta: { label: "Review the project", url: fullUrl },
    }),
  });
}

function fmtDate(d: string) {
  const date = new Date(`${d}T00:00:00`);
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

// ── Generic project/task notification email ──────────────────────────────────

export interface NotificationEmail {
  to: string;
  memberName: string;
  subject: string;
  title: string;
  headline: string;
  rows: { label: string; value: string }[];
  cta?: { label: string; url: string };
}

/** Transactional notification (project created, task assigned, you were mentioned). Silent-skip without RESEND_API_KEY. */
export async function sendNotificationEmail(n: NotificationEmail) {
  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const cta = n.cta ? { ...n.cta, url: n.cta.url.startsWith("http") ? n.cta.url : `${appUrl}${n.cta.url}` } : undefined;
  return sendEmail({
    to: n.to,
    subject: n.subject,
    html: baseEmailHtml({
      title: n.title,
      headline: `${escapeHtml(n.memberName)} — ${n.headline}`,
      rows: n.rows,
      cta,
    }),
  });
}