export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM ?? "TinyBash <beth.t@example.com>";
  if (!apiKey) {
    return { sent: false, error: "Email is not configured yet" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [options.to],
      subject: options.subject,
      html: options.html,
      text: options.text,
      reply_to: from,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    return { sent: false, error: body.slice(0, 200) };
  }
  return { sent: true };
}
