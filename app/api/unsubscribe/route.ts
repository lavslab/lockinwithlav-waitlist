import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function renderPage(
  title: string,
  message: string,
  token?: string,
  status = 200
) {
  const form = token
    ? `
      <form method="POST" action="/api/unsubscribe">
        <input type="hidden" name="token" value="${token}" />
        <button type="submit">Confirm unsubscribe</button>
      </form>
    `
    : "";

  return new NextResponse(
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="referrer" content="no-referrer" />
  <title>${title} | Lock In With Lav</title>
  <style>
    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #F8F3ED;
      color: #49362E;
      font-family: Arial, sans-serif;
    }

    main {
      width: 100%;
      max-width: 460px;
      padding: 40px 28px;
      background: #FFFFFF;
      border: 1px solid #EAD6D0;
      border-radius: 24px;
      text-align: center;
    }

    img {
      width: 150px;
      max-width: 100%;
      margin-bottom: 24px;
    }

    h1 {
      font-family: Georgia, serif;
      font-size: 32px;
      font-weight: 400;
      margin: 0 0 16px;
    }

    p {
      font-size: 15px;
      line-height: 1.7;
      color: #76594C;
    }

    button {
      width: 100%;
      margin-top: 20px;
      padding: 16px;
      border: 0;
      border-radius: 12px;
      background: #49362E;
      color: #FFFFFF;
      font-size: 14px;
      cursor: pointer;
    }

    a {
      display: inline-block;
      margin-top: 24px;
      color: #76594C;
      font-size: 13px;
    }

    footer {
      margin-top: 32px;
      font-size: 10px;
      letter-spacing: 2px;
      color: #987665;
    }
  </style>
</head>
<body>
  <main>
    <img src="/lock-in-logo.png" alt="Lock In With Lav" />
    <h1>${title}</h1>
    <p>${message}</p>
    ${form}
    <a href="https://lockinwithlav.com">
      Visit Lock In With Lav
    </a>
    <footer>LOG IN. LOCK IN.</footer>
  </main>
</body>
</html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Content-Security-Policy":
          "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      },
    }
  );
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  if (!token || !UUID_PATTERN.test(token)) {
    return renderPage(
      "Invalid link",
      "This unsubscribe link is invalid or incomplete.",
      undefined,
      400
    );
  }

  return renderPage(
    "Unsubscribe",
    "Would you like to stop receiving email updates from Lock In With Lav? This will not affect your app account or membership.",
    token
  );
}

export async function POST(request: NextRequest) {
  try {
    const contentType =
      request.headers.get("content-type") || "";

    if (
      !contentType.includes("application/x-www-form-urlencoded") &&
      !contentType.includes("multipart/form-data")
    ) {
      return new NextResponse("Invalid request.", {
        status: 415,
      });
    }

    const form = await request.formData();

    const queryToken =
      request.nextUrl.searchParams.get("token");

    const formToken = form.get("token");

    const oneClick =
      form.get("List-Unsubscribe") === "One-Click";

    const token = oneClick ? queryToken : formToken;

    if (
      typeof token !== "string" ||
      !UUID_PATTERN.test(token)
    ) {
      return renderPage(
        "Invalid link",
        "This unsubscribe link is invalid or incomplete.",
        undefined,
        400
      );
    }

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      throw new Error("Missing server credentials.");
    }

    const supabase = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: recipient, error: lookupError } =
      await supabase
        .from("email_campaign_recipients")
        .select("email")
        .eq("unsubscribe_token", token)
        .maybeSingle();

    if (lookupError) {
      throw new Error("Recipient lookup failed.");
    }

    if (!recipient) {
      return renderPage(
        "Invalid link",
        "We couldn't process this unsubscribe link.",
        undefined,
        404
      );
    }

    const email = recipient.email.trim().toLowerCase();

    const { error: unsubscribeError } = await supabase
      .from("email_unsubscribes")
      .upsert(
        {
          email,
          source: "email",
        },
        {
          onConflict: "email",
          ignoreDuplicates: true,
        }
      );

    if (unsubscribeError) {
      throw new Error("Unsubscribe write failed.");
    }

    if (oneClick) {
      return new NextResponse(null, {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    return renderPage(
      "You're unsubscribed",
      "You have successfully unsubscribed from our email updates. Your Lock In With Lav account and membership are unaffected."
    );
  } catch {
    console.error("Unsubscribe request failed.");

    return renderPage(
      "Something went wrong",
      "We couldn't process your request right now. Please try again or contact support@lockinwithlav.com.",
      undefined,
      500
    );
  }
}
