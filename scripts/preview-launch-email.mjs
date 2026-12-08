import dotenv from "dotenv";
import { writeFileSync } from "node:fs";
import { renderLaunchEmail } from "./launch-email-template.mjs";

dotenv.config({ path: ".env.local", quiet: true });

const email = renderLaunchEmail({
  firstName: "Lav",
  unsubscribeUrl: "https://join.lockinwithlav.com/api/unsubscribe",
  mailingAddress: "[Business mailing address]"
});

writeFileSync("launch-email-preview.html", email.html, "utf8");

console.log("PREVIEW GENERATED");
console.log("Subject:", email.subject);
console.log("No emails sent.");
