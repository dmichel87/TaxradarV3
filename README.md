# TaxRadar — Setup Guide

This is your live acquisition-sourcing tool. Once it's hosted, you open one URL, hit **Scan Markets**, and it searches the web for real CPA/tax firms in Charleston and Jacksonville whose owners may want a planned exit (retirement, no successor, winding down). It drafts outreach letters and exports your pipeline to a spreadsheet.

**Why it needs a 10-minute setup instead of just double-clicking the file:** the tool talks to Claude, and Claude needs an API key. That key has to live on a server — never in your browser, or anyone could copy it and run up your bill. So we put the whole thing on a free host (Vercel) that keeps the key hidden. This is a one-time setup.

---

## What you need first

1. **An Anthropic API key** — get one at https://console.anthropic.com → *API Keys* → *Create Key*. Copy it somewhere safe (it starts with `sk-ant-`). You'll add a little billing credit; each full scan costs roughly a few cents to ~$0.30 depending on how much searching it does.
2. **A free Vercel account** — https://vercel.com (sign up with your Google or email).
3. **A free GitHub account** — https://github.com (Vercel uses this to hold your files).

---

## The setup (about 10 minutes, all clicking, no coding)

### Step 1 — Put the files on GitHub
1. Go to https://github.com/new
2. Name the repository `taxradar` → click **Create repository**
3. On the next page click **uploading an existing file**
4. Drag in the whole contents of this `taxradar-app` folder (the `api` folder, the `public` folder, `vercel.json`, `package.json`, and this README) → **Commit changes**

### Step 2 — Connect it to Vercel
1. Go to https://vercel.com/new
2. Click **Import** next to your `taxradar` repository
3. Leave every setting as-is → click **Deploy**
4. Wait ~30 seconds. It'll say "Congratulations." Don't celebrate yet — one more step or scans won't work.

### Step 3 — Add your API key (the important part)
1. In Vercel, open your project → **Settings** → **Environment Variables**
2. Add one:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** paste your `sk-ant-...` key
   - Leave it applied to all environments
   - **Save**
3. Go to the **Deployments** tab → click the **···** menu on the latest one → **Redeploy**. (This makes it pick up the key.)

### Step 4 — Use it
Click the URL Vercel gives you (like `https://taxradar-xyz.vercel.app`). Bookmark it. That's your tool, on any device, anytime.

---

---

## Hosting on Netlify instead? (read this if your Search button does nothing)

This project now works on **both** Vercel and Netlify — but Netlify has ONE hard requirement that trips people up:

**You cannot use Netlify Drop (dragging the folder onto the page).** Drop only hosts plain files; it will NOT turn `netlify/functions/claude.js` into a working backend — so the Search button calls an address that isn't there, and nothing happens. That is almost certainly why yours went quiet.

The fix is to let Netlify build the project from GitHub:

1. Put the files on GitHub (same as Step 1 above — create a repo, upload the whole folder including the new `netlify` folder and `netlify.toml`).
2. Go to https://app.netlify.com → **Add new site → Import an existing project** → pick your GitHub repo → **Deploy**. Leave settings default; `netlify.toml` already tells it what to do.
3. **Add your key:** Site configuration → **Environment variables** → add `ANTHROPIC_API_KEY` = your `sk-ant-...` key → Save.
4. **Deploys → Trigger deploy → Deploy site** (so it picks up the key).
5. Open the site URL and hit Scan. Working now.

Everything is already in place for this — the `netlify/functions/claude.js` function and the `netlify.toml` rewrite that points `/api/claude` to it. You don't need to edit any code.

---

## If a scan does nothing / shows an error
- **"API key isn't set"** banner → you skipped Step 3, or didn't redeploy after adding the key.
- **"API key invalid"** → the key was pasted wrong, or your Anthropic account needs billing credit added at console.anthropic.com.
- **Empty results** → the web search genuinely didn't surface firms matching your filters; loosen the filters or lower the Min Fit Score.

---

## Good to know

- **Model:** set to `claude-sonnet-5` (a solid balance of quality and cost). To change it, edit `MODEL` near the top of the `<script>` in `public/index.html`.
- **Export:** the **Download CSV** button gives you a file that opens directly in Excel, or imports into Google Sheets via *File → Import → Upload*. (This replaced the live Google-Sheets sync from the prototype, because live sync needs a separate Google login flow — the CSV works everywhere with zero extra setup.)
- **What it looks for:** succession and retirement signals only — owners who may want a planned, dignified exit. It does not pull court records, divorce filings, or personal financial-distress data.

---

## Prefer to just try it on your own computer first?
If you have Node.js installed, from inside this folder run:
```
npx vercel dev
```
It'll ask you to log in, then serve the app locally at `http://localhost:3000` using a key you set the same way. Good for a test drive before the public deploy.
