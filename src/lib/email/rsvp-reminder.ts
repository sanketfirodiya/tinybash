import { formatEventWhen } from "@/lib/datetime";

export function rsvpReminderEmail(options: {
  parentName: string;
  eventTitle: string;
  childName: string;
  startsAt: string;
  endsAt: string | null;
  timezone: string;
  venueName: string;
  venueAddress: string;
  description: string;
  inviteUrl: string;
  manageUrl: string;
}) {
  const when = formatEventWhen(options.startsAt, options.endsAt, options.timezone);
  const venueName = options.venueName.trim();
  const venueAddress = options.venueAddress.trim();
  const mapsUrl = venueAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueAddress)}`
    : "";
  const venueNameHtml = venueName
    ? `<p style="margin:0 0 ${venueAddress ? "4px" : "16px"};font-size:15px;font-weight:800;color:#2c241c;">${escapeHtml(venueName)}</p>`
    : "";
  const venueAddressHtml = venueAddress
    ? `<p style="margin:0 0 16px;font-size:15px;color:#5c4f42;"><a href="${escapeHtml(mapsUrl)}" style="color:#5c4f42;text-decoration:underline;">${escapeHtml(venueAddress)}</a></p>`
    : "";
  const desc = options.description.trim();

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Party reminder</title>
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
              <p style="margin:0 0 8px;font-size:13px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#5c4f42;">Reminder</p>
              <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:32px;line-height:1.15;color:#2c241c;">See you there</h1>
              <p style="margin:0 0 20px;font-size:16px;line-height:1.5;color:#5c4f42;">
                Hi ${escapeHtml(options.parentName)}, a reminder that you’re coming to <strong>${escapeHtml(options.eventTitle)}</strong>.
              </p>
              <p style="margin:0 0 8px;font-size:15px;font-weight:800;color:#2c241c;">Celebrating ${escapeHtml(options.childName)}</p>
              <p style="margin:0 0 8px;font-size:15px;color:#2c241c;">${escapeHtml(when)}</p>
              ${venueNameHtml}${venueAddressHtml}
              ${desc ? `<p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#5c4f42;">${escapeHtml(desc)}</p>` : ""}
              <p style="margin:0 0 16px;">
                <a href="${escapeHtml(options.inviteUrl)}" style="display:inline-block;background:#f0d48a;color:#2c241c;border:2px solid #3d342c;border-radius:12px;padding:12px 18px;font-weight:800;text-decoration:none;">
                  View the invite
                </a>
              </p>
              <p style="margin:0;font-size:13px;line-height:1.5;color:#5c4f42;">
                Need to change your RSVP? <a href="${escapeHtml(options.manageUrl)}" style="color:#5c4f42;">Use your private link</a>.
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
    "See you there",
    `Hi ${options.parentName}, a reminder that you’re coming to ${options.eventTitle}.`,
    `Celebrating ${options.childName}`,
    when,
    venueName,
    venueAddress ? `${venueAddress}\n${mapsUrl}` : "",
    desc,
    `View the invite: ${options.inviteUrl}`,
    `Update your RSVP: ${options.manageUrl}`,
    "TinyBash · https://tiny-bash.com",
  ]
    .filter(Boolean)
    .join("\n\n");

  return { html, text, subject: `Reminder: ${options.eventTitle}` };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
