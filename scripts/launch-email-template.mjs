export const subject = "It's official — Lock In With Lav is LIVE! 🤎";

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

export function renderLaunchEmail({
  firstName,
  unsubscribeUrl,
  mailingAddress
}) {
  const name = firstName?.trim() || "there";
  const appUrl = "https://apps.apple.com/app/lock-in-with-lav/id6816682015";
  const logoUrl = "https://join.lockinwithlav.com/lock-in-logo.png";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#F8F3ED;font-family:Arial,sans-serif;color:#49362E;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8F3ED;">
<tr>
<td align="center" style="padding:24px 12px;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border-radius:16px;">
<tr>
<td align="center" style="padding:36px 24px 24px;">
<img src="${logoUrl}" width="150" alt="Lock In With Lav" style="display:block;max-width:100%;height:auto;">
</td>
</tr>

<tr>
<td align="center" style="padding:12px 24px 32px;">
<p style="font-size:11px;letter-spacing:3px;color:#987665;margin:0 0 16px;">THE WAIT IS OVER</p>
<h1 style="font-family:Georgia,serif;font-size:36px;font-weight:normal;line-height:1.2;margin:0;">It's official.<br>We're live.</h1>
<p style="font-size:16px;color:#987665;margin:16px 0 0;">Your lock in starts now.</p>
</td>
</tr>

<tr>
<td style="padding:0 28px 24px;font-size:15px;line-height:1.8;">
<p>Hey ${escapeHtml(name)},</p>

<p>Lock In With Lav is officially available on the App Store!</p>

<p>Thank you for being part of the January join list. I'm so excited to finally share what I've been working on with you.</p>

<p>You don't have to wait until January to start showing up for yourself. Download the app, explore the features and start building your routine before we officially lock in together.</p>
</td>
</tr>

<tr>
<td style="padding:0 24px 24px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8F3ED;border-radius:12px;">
<tr>
<td align="center" style="padding:30px 20px;">
<p style="font-size:11px;letter-spacing:2px;color:#987665;margin:0 0 12px;">THE JANUARY CHALLENGE</p>
<h2 style="font-family:Georgia,serif;font-size:30px;font-weight:normal;margin:0;">75-Day Lock In</h2>
<p style="font-size:17px;font-weight:bold;margin:14px 0;">January 1, 2027</p>
<p style="font-size:14px;line-height:1.7;margin:0;">We officially begin Day 1 together on January 1. Starting your membership now will not affect your challenge start date.</p>
</td>
</tr>
</table>
</td>
</tr>

<tr>
<td align="center" style="padding:12px 24px 30px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#49362E;border-radius:12px;margin-bottom:28px;">
<tr>
<td align="center" style="padding:30px 20px;">
<p style="font-size:11px;letter-spacing:2px;color:#EAD6D0;margin:0 0 12px;">YOUR LOCK IN STARTS HERE</p>
<h2 style="font-family:Georgia,serif;font-size:38px;font-weight:normal;color:#FFFFFF;margin:0;">7 DAYS FREE</h2>
<p style="font-size:15px;line-height:1.6;color:#FFFFFF;margin:14px 0;">Explore everything Lock In With Lav has to offer.</p>
<p style="font-size:11px;color:#EAD6D0;margin:0;">Available to eligible new subscribers.</p>
</td>
</tr>
</table>

<h2 style="font-family:Georgia,serif;font-size:25px;font-weight:normal;margin:0 0 20px;">Your membership</h2>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
<tr>
<td width="50%" align="center" style="padding:16px 6px;">
<p style="font-size:12px;letter-spacing:2px;color:#987665;margin:0;">MONTHLY</p>
<p style="font-size:26px;margin:10px 0;">$5.99</p>
<p style="font-size:12px;color:#987665;margin:0;">CAD / month</p>
</td>
<td width="50%" align="center" style="padding:16px 6px;border-left:1px solid #EAD6D0;">
<p style="font-size:12px;letter-spacing:2px;color:#987665;margin:0;">ANNUALLY</p>
<p style="font-size:26px;margin:10px 0;">$49.99</p>
<p style="font-size:12px;color:#987665;margin:0;">CAD / year</p>
</td>
</tr>
</table>

<p style="font-size:14px;line-height:1.7;">Subscriptions automatically renew unless cancelled.</p>

<p style="font-size:14px;line-height:1.7;">The January 75-Day Lock In is included with your active membership at no additional cost. Make sure you opt in before the challenge begins.</p>

<a href="${appUrl}" style="display:inline-block;background:#49362E;color:#FFFFFF;text-decoration:none;padding:17px 30px;border-radius:8px;font-size:15px;font-weight:bold;margin-top:12px;">Start Your Free Trial</a>
</td>
</tr>

<tr>
<td style="padding:0 28px 32px;font-size:15px;line-height:1.7;">
<p>I'm looking forward to locking in with you.</p>
<p style="margin-bottom:4px;">See you inside,</p>
<p style="font-family:Georgia,serif;font-size:28px;font-style:italic;margin:0;">Lav</p>
<p style="font-size:12px;color:#987665;margin:4px 0;">Founder, Lock In With Lav</p>
</td>
</tr>

<tr>
<td align="center" style="border-top:1px solid #EAD6D0;padding:28px 24px;">
<p style="font-size:16px;font-weight:bold;letter-spacing:2px;margin:0;">LOG IN. LOCK IN.</p>
<p style="font-size:11px;color:#987665;line-height:1.7;margin:20px 0 10px;">You're receiving this email because you signed up for updates about the January 2027 Lock In With Lav challenge.</p>
<p style="font-size:11px;color:#987665;line-height:1.7;">
Lock In With Lav<br>
${escapeHtml(mailingAddress || "[Mailing address required]")}<br>
<a href="mailto:support@lockinwithlav.com" style="color:#76594C;">support@lockinwithlav.com</a>
</p>
<a href="${escapeHtml(unsubscribeUrl)}" style="font-size:11px;color:#76594C;">Unsubscribe</a>
</td>
</tr>

</table>
</td>
</tr>
</table>
</body>
</html>`;

  const text = [
    `Hey ${name},`,
    "It's official! Lock In With Lav is now available on the App Store.",
    "Start building your routine today. We officially begin the January 75-Day Lock In together on January 1, 2027.",
    "Membership: $5.99 CAD/month or $49.99 CAD/year.",
    "7-day free trial if eligible. Subscriptions automatically renew unless cancelled.",
    "The January challenge is included with an active membership. Opt in before the challenge begins.",
    `Download: ${appUrl}`,
    "See you inside,",
    "Lav — Founder, Lock In With Lav",
    "LOG IN. LOCK IN.",
    "You're receiving this because you signed up for January challenge updates.",
    mailingAddress || "[Mailing address required]",
    "support@lockinwithlav.com",
    `Unsubscribe: ${unsubscribeUrl}`
  ].join("\n\n");

  return { subject, html, text };
}



