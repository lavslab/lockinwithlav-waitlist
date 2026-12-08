import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({
  path: ".env.local",
  quiet: true,
  override: true
});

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

async function readAll(table, columns) {
  const rows = [];

  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db
      .from(table)
      .select(columns)
      .order("id")
      .range(offset, offset + 499);

    if (error) throw new Error(error.message);

    rows.push(...data);

    if (data.length < 500) break;
  }

  return rows;
}

async function main() {
  const waitlist = await readAll(
    "january_waitlist",
    "id,first_name,email,consent"
  );

  const unsubscribes = await readAll(
    "email_unsubscribes",
    "id,email"
  );

  const normalize = value =>
    String(value || "").trim().toLowerCase();

  const blocked = new Set(
    unsubscribes.map(row => normalize(row.email))
  );

  const seen = new Set();
  const eligible = [];
  let duplicates = 0;

  for (const row of waitlist) {
    const email = normalize(row.email);

    if (row.consent !== true) continue;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
    if (email.endsWith("@example.com")) continue;
    if (/^\[QA\]/i.test(row.first_name || "")) continue;
    if (blocked.has(email)) continue;

    if (seen.has(email)) {
      duplicates++;
      continue;
    }

    seen.add(email);
    eligible.push({ ...row, email });
  }

  console.log("\n--- JANUARY LAUNCH CAMPAIGN ---");
  console.log("Total waitlist:", waitlist.length);
  console.log("Eligible recipients:", eligible.length);
  console.log("Excluded recipients:", waitlist.length - eligible.length);
  console.log("Duplicate emails excluded:", duplicates);
  console.log("Mailing address:", process.env.CAMPAIGN_MAILING_ADDRESS?.trim()
    ? "CONFIGURED - REVIEW REQUIRED"
    : "MISSING - LIVE SEND BLOCKED");
  console.log("Emails sent: 0");
  console.log("Database changes: 0");
}

main().catch(error => {
  console.error("PREVIEW FAILED:", error.message);
  process.exitCode = 1;
});
