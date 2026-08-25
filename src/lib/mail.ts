/**
 * Email via the Resend REST API — plain fetch, no SDK needed.
 * Free tier: sender must be onboarding@resend.dev and the recipient must be
 * the Resend account owner's inbox, until a domain is verified.
 */

const RESEND_API = "https://api.resend.com/emails";

export async function sendInviteEmail({ to, name, code }: { to: string; name: string; code: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");

  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const res = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "onboarding@resend.dev",
      to,
      subject: `You're invited to join Gantt — setup code ${code}`,
      html: inviteEmailHtml({ name, code, to, appUrl }),
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend error ${res.status}: ${body}`);
  }
  return (await res.json()) as { id: string };
}

function inviteEmailHtml({
  name,
  code,
  to,
  appUrl,
}: {
  name: string;
  code: string;
  to: string;
  appUrl: string;
}) {
  // Button deep-links into sign-up with the code and email prefilled, so the
  // recipient only fills in their name and password.
  const signUpUrl = `${appUrl}/sign-up?code=${encodeURIComponent(code)}&email=${encodeURIComponent(to)}`;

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
                <h1 style="margin:0 0 12px;font-size:24px;line-height:1.3;color:#0f172a;">Verify your invite code</h1>
                <p style="margin:0;font-size:15px;line-height:1.65;color:#64748b;">
                  Hi ${escapeHtml(name)}, you've been invited to join your team on Gantt.
                  Use the code below together with your email address to verify your
                  invite and create your password.
                </p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:28px 48px 0;">
                <div style="background:#eef2ff;border-radius:14px;padding:26px 20px;">
                  <div style="font-family:'SF Mono',Menlo,Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:12px;color:#4338ca;">${code}</div>
                </div>
                <p style="margin:14px 0 0;font-size:13px;line-height:1.6;color:#94a3b8;">
                  This code expires in 24 hours and only works with
                  <strong style="color:#64748b;">${escapeHtml(to)}</strong>.
                </p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:28px 48px 36px;">
                <a href="${signUpUrl}"
                   style="display:block;background:#0b1221;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;border-radius:999px;padding:14px 20px;text-align:center;">
                  Verify code &amp; create account
                </a>
                <p style="margin:22px 0 0;font-size:12px;line-height:1.6;color:#94a3b8;">
                  If you weren't expecting this email, you can ignore it — the code
                  expires on its own.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(s: string) {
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
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return; // silently skip if not configured

  const appUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const fullUrl = `${appUrl}${projectUrl}`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "onboarding@resend.dev",
      to,
      subject: `Review needed: ${projectName} — ${nextStep}`,
      html: approvalEmailHtml({ reviewerName, projectName, projectStatus, projectStart, projectEnd, actorName, currentStep, nextStep, fullUrl }),
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend error ${res.status}: ${body}`);
  }
  return (await res.json()) as { id: string };
}

function approvalEmailHtml({
  reviewerName,
  projectName,
  projectStatus,
  projectStart,
  projectEnd,
  actorName,
  currentStep,
  nextStep,
  fullUrl,
}: {
  reviewerName: string;
  projectName: string;
  projectStatus: string;
  projectStart: string;
  projectEnd: string;
  actorName: string;
  currentStep: string;
  nextStep: string;
  fullUrl: string;
}) {
  const fmtDate = (d: string) => {
    const date = new Date(`${d}T00:00:00`);
    return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  };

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
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#0f172a;">Approval needed</h1>
                <p style="margin:0;font-size:15px;line-height:1.65;color:#64748b;">
                  Hi ${escapeHtml(reviewerName)}, a project approval has advanced and is now waiting for your review.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 48px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:12px;padding:20px 24px;">
                  <tr>
                    <td style="padding-bottom:12px;">
                      <span style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Project</span><br/>
                      <span style="font-size:15px;font-weight:600;color:#0f172a;">${escapeHtml(projectName)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-bottom:12px;">
                      <span style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Status</span><br/>
                      <span style="font-size:14px;color:#0f172a;">${escapeHtml(projectStatus)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-bottom:12px;">
                      <span style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Timeline</span><br/>
                      <span style="font-size:14px;color:#0f172a;">${fmtDate(projectStart)} — ${fmtDate(projectEnd)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-bottom:12px;">
                      <span style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Approved by</span><br/>
                      <span style="font-size:14px;color:#0f172a;">${escapeHtml(actorName)} — ${escapeHtml(currentStep)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Your step</span><br/>
                      <span style="font-size:15px;font-weight:600;color:#4338ca;">${escapeHtml(nextStep)}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:28px 48px 36px;">
                <a href="${fullUrl}"
                   style="display:block;background:#0b1221;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;border-radius:999px;padding:14px 20px;text-align:center;">
                  Review now
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
