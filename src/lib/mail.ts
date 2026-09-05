/**
 * Email via the Resend REST API — plain fetch, no SDK needed.
 * Free tier: sender must be onboarding@resend.dev and the recipient must be
 * the Resend account owner's inbox, until a domain is verified.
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
    const body = await res.text();
    throw new Error(`Resend error ${res.status}: ${body}`);
  }
  return (await res.json()) as { id: string };
}

export async function sendInviteEmail({ to, name, code }: { to: string; name: string; code: string }) {
  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const signUpUrl = `${appUrl}/sign-up?code=${encodeURIComponent(code)}&email=${encodeURIComponent(to)}`;
  return sendEmail({
    to,
    subject: `You're invited to join Gantt — setup code ${code}`,
    html: baseEmailHtml({
      title: "Verify your invite code",
      headline: `Hi ${escapeHtml(name)}, you've been invited to join your team on Gantt. Use the code below together with your email address to verify your invite and create your password.`,
      body: `<div style="background:#eef2ff;border-radius:14px;padding:26px 20px;">
        <div style="font-family:'SF Mono',Menlo,Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:12px;color:#4338ca;">${code}</div>
      </div>
      <p style="margin:14px 0 0;font-size:13px;line-height:1.6;color:#94a3b8;">This code expires in 24 hours and only works with <strong style="color:#64748b;">${escapeHtml(to)}</strong>.</p>`,
      cta: { label: "Verify code & create account", url: signUpUrl },
      footer: `If you weren't expecting this email, you can ignore it — the code expires on its own.`,
    }),
  });
}

/**
 * Shared email shell — brand header, headline, optional info rows, CTA button.
 * All transactional emails render through this so the family looks consistent.
 */
function baseEmailHtml({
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
  const rowsHtml = rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:12px;padding:20px 24px;margin-top:24px;">
        ${rows
          .map(
            (r) => `<tr>
          <td style="padding-bottom:12px;">
            <span style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">${escapeHtml(r.label)}</span><br/>
            <span style="font-size:15px;font-weight:600;color:#0f172a;">${escapeHtml(r.value)}</span>
          </td>
        </tr>`,
          )
          .join("")}
      </table>`
    : "";

  const ctaHtml = cta
    ? `<tr>
      <td align="center" style="padding:32px 48px 0;">
        <a href="${cta.url}" style="display:block;background:#0b1221;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;border-radius:999px;padding:14px 20px;text-align:center;">${escapeHtml(cta.label)}</a>
      </td>
    </tr>`
    : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#0b1221;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b1221;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:#ffffff;border-radius:16px;">
            <tr>
              <td align="center" style="padding:36px 48px 0;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="background:#0b1221;border-radius:10px;padding:8px 14px;">
                      <span style="color:#ffffff;font-size:17px;font-weight:700;letter-spacing:0.5px;">Gantt</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:28px 48px 0;">
                <h1 style="margin:0 0 12px;font-size:24px;line-height:1.3;color:#0f172a;">${escapeHtml(title)}</h1>
                <p style="margin:0;font-size:15px;line-height:1.65;color:#64748b;">${headline}</p>
              </td>
            </tr>
            ${rowsHtml}
            <tr>
              <td align="center" style="padding:24px 48px 0;">${body}</td>
            </tr>
            ${ctaHtml}
            <tr>
              <td align="center" style="padding:28px 48px 36px;">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#94a3b8;">${footer}</p>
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
  currentStep,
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
  currentStep: string;
  nextStep: string;
  projectUrl: string;
}) {
  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const fullUrl = `${appUrl}${projectUrl}`;
  return sendEmail({
    to,
    subject: `Review needed: ${projectName} — ${nextStep}`,
    html: baseEmailHtml({
      title: "Approval needed",
      headline: `Hi ${escapeHtml(reviewerName)}, a project approval has advanced and is now waiting for your review.`,
      rows: [
        { label: "Project", value: projectName },
        { label: "Status", value: projectStatus },
        { label: "Timeline", value: `${fmtDate(projectStart)} — ${fmtDate(projectEnd)}` },
        { label: "Approved by", value: `${actorName} — ${currentStep}` },
        { label: "Your step", value: nextStep },
      ],
      cta: { label: "Review now", url: fullUrl },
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

/** Transactional notification (project created, timeline advanced, assignment). Silent-skip without RESEND_API_KEY. */
export async function sendNotificationEmail(n: NotificationEmail) {
  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const cta = n.cta ? { ...n.cta, url: n.cta.url.startsWith("http") ? n.cta.url : `${appUrl}${n.cta.url}` } : undefined;
  return sendEmail({
    to: n.to,
    subject: n.subject,
    html: baseEmailHtml({
      title: n.title,
      headline: `Hi ${escapeHtml(n.memberName)}, ${n.headline}`,
      rows: n.rows,
      cta,
    }),
  });
}
