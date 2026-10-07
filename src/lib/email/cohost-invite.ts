export function cohostInviteEmail(options: {
  hostName: string;
  eventTitle: string;
  childName: string;
  acceptUrl: string;
}) {
  const host = options.hostName.trim() || "A TinyBash host";
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Co-host invite</title>
</head>
<body style="margin:0;padding:0;background:#efe4cf;color:#2c241c;font-family:Nunito,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#efe4cf;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;">
          <tr>
            <td style="padding-bottom:16px;font-family:Georgia,serif;font-size:22px;font-weight:700;color:#2c241c;">
              TinyBash
            </td>
          </tr>
          <tr>
            <td style="background:#fffaf3;border:2px solid #3d342c;border-radius:22px;padding:32px 28px;">
              <p style="margin:0 0 8px;font-size:13px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#5c4f42;">Co-host invite</p>
              <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:30px;line-height:1.15;color:#2c241c;">You’re invited to help host</h1>
              <p style="margin:0 0 20px;font-size:16px;line-height:1.5;color:#5c4f42;">
                ${escapeHtml(host)} added you as a co-host for <strong>${escapeHtml(options.eventTitle)}</strong> (celebrating ${escapeHtml(options.childName)}).
              </p>
              <p style="margin:0 0 22px;">
                <a href="${escapeHtml(options.acceptUrl)}" style="display:inline-block;background:#f0d48a;color:#2c241c;border:2px solid #3d342c;border-radius:12px;padding:12px 18px;font-weight:800;text-decoration:none;">
                  Sign in to view the invite
                </a>
              </p>
              <p style="margin:0;font-size:13px;line-height:1.5;color:#5c4f42;">
                Use this same email address when you sign in so the party shows up on your dashboard.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding-top:18px;font-size:12px;line-height:1.5;color:#5c4f42;">
              TinyBash · <a href="https://tiny-bash.com" style="color:#5c4f42;">tiny-bash.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "You’re invited to help host",
    `${host} added you as a co-host for ${options.eventTitle} (celebrating ${options.childName}).`,
    `Sign in to view the invite: ${options.acceptUrl}`,
    "Use this same email address when you sign in.",
    "TinyBash · https://tiny-bash.com",
  ].join("\n\n");

  return {
    html,
    text,
    subject: `Co-host invite: ${options.eventTitle}`,
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
