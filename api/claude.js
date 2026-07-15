// Serverless proxy for the Anthropic API.
// This is what makes the app work once it's hosted: your API key lives here,
// on the server, never in the browser. The frontend calls THIS, and this calls Anthropic.

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "ANTHROPIC_API_KEY is not set. Add it in your hosting dashboard's Environment Variables.",
    });
  }

  try {
    // Vercel parses JSON bodies automatically; handle both cases just in case.
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    const data = await anthropicRes.json();
    return res.status(anthropicRes.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: String(err && err.message ? err.message : err) });
  }
}
