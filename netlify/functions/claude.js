// Netlify serverless proxy for the Anthropic API.
// Holds your API key server-side so it's never exposed in the browser.
// The frontend calls /api/claude, and netlify.toml rewrites that to here.

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        error: "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration -> Environment variables, then redeploy.",
      }),
    };
  }

  try {
    // The frontend already sends a JSON string; Netlify may base64-encode it.
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || "", "base64").toString("utf-8")
      : (event.body || "");

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: rawBody,
    });

    const text = await anthropicRes.text();
    return {
      statusCode: anthropicRes.status,
      headers: { "content-type": "application/json" },
      body: text,
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ error: String(err && err.message ? err.message : err) }),
    };
  }
};
