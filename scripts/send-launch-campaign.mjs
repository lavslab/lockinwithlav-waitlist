import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { createInterface } from "node:readline/promises";
import { renderLaunchEmail, subject } from "./launch-email-template.mjs";

dotenv.config({
  path: ".env.local",
  quiet: true,
  override: true
});

const CAMPAIGN_NAME = "January 2027 - Official App Launch";
const mode = process.argv[2] || "preview";

const db = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);

const normalize = value =>
  String(value || "").trim().toLowerCase();

async function checked(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

async function readAll(table, columns, filter = q => q) {
  const rows = [];

  for (let offset = 0; ; offset += 500) {
    const page = await checked(
      filter(db.from(table).select(columns))
        .order("id")
        .range(offset, offset + 499)
    );

    rows.push(...page);
    if (page.length < 500) break;
  }

  return rows;
}

async function eligibleRecipients() {
  const waitlist = await readAll(
    "january_waitlist",
    "id,first_name,email,consent"
  );

  const unsubscribes = await readAll(
    "email_unsubscribes",
    "id,email"
  );

  const blocked = new Set(
    unsubscribes.map(row => normalize(row.email))
  );

  const seen = new Set();
  const eligible = [];

  for (const row of waitlist) {
    const email = normalize(row.email);

    if (row.consent !== true) continue;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
    if (email.endsWith("@example.com")) continue;
    if (/^\[QA\]/i.test(row.first_name || "")) continue;
    if (blocked.has(email) || seen.has(email)) continue;

    seen.add(email);
    eligible.push({ ...row, email });
  }

  return eligible;
}

async function updateRecipient(id, values) {
  const rows = await checked(
    db.from("email_campaign_recipients")
      .update(values)
      .eq("id", id)
      .eq("status", "sending")
      .select("id")
  );

  if (rows.length !== 1) {
    throw new Error("Recipient status update failed.");
  }
}

async function main() {
  if (!["preview", "send"].includes(mode)) {
    throw new Error("Use preview or send.");
  }

  const eligible = await eligibleRecipients();

  console.log("\n--- JANUARY LAUNCH CAMPAIGN ---");
  console.log("Eligible recipients:", eligible.length);

  if (mode === "preview") {
    console.log("Emails sent: 0");
    console.log("Database changes: 0");
    return;
  }

  const required = [
    "RESEND_API_KEY",
    "RESEND_FROM_EMAIL",
    "RESEND_REPLY_TO",
    "CAMPAIGN_MAILING_ADDRESS",
    "NEXT_PUBLIC_SITE_URL"
  ];

  for (const key of required) {
    if (!process.env[key]?.trim()) {
      throw new Error(`LIVE SEND BLOCKED: ${key} is missing.`);
    }
  }

  const mailingAddress =
    process.env.CAMPAIGN_MAILING_ADDRESS.trim();

  if (
    mailingAddress.includes("@") ||
    !/\d/.test(mailingAddress) ||
    /placeholder|your business|your actual/i.test(mailingAddress)
  ) {
    throw new Error("LIVE SEND BLOCKED: invalid mailing address.");
  }

  const site = new URL(process.env.NEXT_PUBLIC_SITE_URL);

  if (site.origin !== "https://join.lockinwithlav.com") {
    throw new Error("Unexpected unsubscribe domain.");
  }

  if (!eligible.length) {
    console.log("No eligible recipients.");
    return;
  }

  const existing = await checked(
    db.from("email_campaigns")
      .select("id,status")
      .eq("name", CAMPAIGN_NAME)
      .maybeSingle()
  );

  if (existing) {
    throw new Error(
      "Campaign already exists. Review its records before any further sending."
    );
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout
  });

  let answer;

  try {
    answer = await rl.question(
      `Type SEND ${eligible.length} to approve this campaign: `
    );
  } finally {
    rl.close();
  }

  if (answer.trim() !== `SEND ${eligible.length}`) {
    console.log("Cancelled. No emails sent.");
    return;
  }

  const campaign = await checked(
    db.from("email_campaigns")
      .insert({
        name: CAMPAIGN_NAME,
        subject,
        status: "draft"
      })
      .select("id")
      .single()
  );

  const recipients = await checked(
    db.from("email_campaign_recipients")
      .insert(
        eligible.map(row => ({
          campaign_id: campaign.id,
          waitlist_id: row.id,
          email: row.email,
          status: "pending"
        }))
      )
      .select("id,waitlist_id,email,unsubscribe_token")
  );

  await checked(
    db.from("email_campaigns")
      .update({ status: "sending" })
      .eq("id", campaign.id)
  );

  const resend = new Resend(process.env.RESEND_API_KEY);

  let sent = 0;
  let skipped = 0;
  let unknown = 0;

  for (const recipient of recipients) {
    const claimed = await checked(
      db.from("email_campaign_recipients")
        .update({ status: "sending" })
        .eq("id", recipient.id)
        .eq("status", "pending")
        .select("id")
    );

    if (claimed.length !== 1) continue;

    const current = await checked(
      db.from("january_waitlist")
        .select("first_name,email,consent")
        .eq("id", recipient.waitlist_id)
        .maybeSingle()
    );

    const unsubscribes = await readAll(
      "email_unsubscribes",
      "id,email"
    );

    const blocked = unsubscribes.some(
      row => normalize(row.email) === recipient.email
    );

    if (
      !current ||
      current.consent !== true ||
      normalize(current.email) !== recipient.email ||
      blocked
    ) {
      await updateRecipient(recipient.id, {
        status: "skipped"
      });

      skipped++;
      continue;
    }

    const unsubscribeUrl = new URL(
      "/api/unsubscribe",
      site.origin
    );

    unsubscribeUrl.searchParams.set(
      "token",
      recipient.unsubscribe_token
    );

    const email = renderLaunchEmail({
      firstName: current.first_name,
      unsubscribeUrl: unsubscribeUrl.href,
      mailingAddress
    });

    let result;

    try {
      result = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL,
        to: [recipient.email],
        replyTo: process.env.RESEND_REPLY_TO,
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl.href}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
        }
      }, {
        idempotencyKey: `january-launch-${recipient.id}`
      });
    } catch {
      await updateRecipient(recipient.id, {
        status: "unknown",
        error_message: "Request outcome requires manual review."
      });

      unknown++;
      break;
    }

    if (result.error || !result.data?.id) {
      await updateRecipient(recipient.id, {
        status: "unknown",
        error_message: "Provider response requires manual review."
      });

      unknown++;
      break;
    }

    await updateRecipient(recipient.id, {
      status: "sent",
      resend_email_id: result.data.id,
      sent_at: new Date().toISOString()
    });

    sent++;

    console.log(`Accepted: ${sent}/${recipients.length}`);

    await new Promise(resolve => setTimeout(resolve, 1100));
  }

  const completed =
    unknown === 0 &&
    sent + skipped === recipients.length;

  await checked(
    db.from("email_campaigns")
      .update({
        status: completed ? "completed" : "failed",
        completed_at: completed
          ? new Date().toISOString()
          : null
      })
      .eq("id", campaign.id)
  );

  console.log("\n--- CAMPAIGN RESULTS ---");
  console.log("Accepted by Resend:", sent);
  console.log("Skipped:", skipped);
  console.log("Unknown:", unknown);
  console.log("Remaining:", recipients.length - sent - skipped - unknown);
  console.log("Campaign status:", completed ? "completed" : "review required");
}

main().catch(error => {
  console.error("CAMPAIGN STOPPED:", error.message);
  process.exitCode = 1;
});
