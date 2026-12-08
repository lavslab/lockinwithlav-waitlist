import dotenv from "dotenv";
import { Resend } from "resend";
import { renderLaunchEmail } from "./launch-email-template.mjs";
import { randomUUID } from "node:crypto";

dotenv.config({
  path: ".env.local",
  quiet: true,
  override: true
});

const required = [
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "RESEND_REPLY_TO",
  "CAMPAIGN_TEST_EMAIL",
  "CAMPAIGN_MAILING_ADDRESS",
  "NEXT_PUBLIC_SITE_URL"
];

for (const key of required) {
  if (!process.env[key]?.trim()) {
    throw new Error(`Missing configuration: ${key}`);
  }
}

const mailingAddress = process.env.CAMPAIGN_MAILING_ADDRESS.trim();

if (mailingAddress.includes("@") || !/\d/.test(mailingAddress)) {
  throw new Error("A valid physical mailing address is required.");
}

const resend = new Resend(process.env.RESEND_API_KEY);

const email = renderLaunchEmail({
  firstName: "Lav",
  unsubscribeUrl: "https://join.lockinwithlav.com/api/unsubscribe",
  mailingAddress
});

async function main() {
  console.log("Sending ONE private test email...");
  console.log("No waitlist members will be contacted.");

  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL,
    to: [process.env.CAMPAIGN_TEST_EMAIL],
    replyTo: process.env.RESEND_REPLY_TO,
    subject: `[TEST] ${email.subject}`,
    html: email.html,
    text: email.text
  }, {
    idempotencyKey: `launch-private-test-${randomUUID()}`
  });

  if (error || !data?.id) {
    throw new Error(error?.message || "No email ID returned");
  }

  console.log("TEST EMAIL ACCEPTED BY RESEND");
  console.log("Resend Email ID:", data.id);
  console.log("Check your personal inbox.");
  console.log("Waitlist emails sent: 0");
}

main().catch(error => {
  console.error("TEST FAILED:", error.message);
  process.exitCode = 1;
});
