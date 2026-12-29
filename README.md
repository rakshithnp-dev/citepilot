# CitePilot

Live AI Search (AEO / GEO) diagnostic & fix studio.

- **Public site:** https://rakshithnp-dev.github.io/citepilot/
- **Cloudflare Pages deploy:** Connect this repo (`Build command`: empty, `Output directory`: `/`). Automatically enables the live **`/api/audit?url=https://...`** endpoint via `functions/api/audit.js` (SSRF-safe HTML + 13-bot `robots.txt` + `/llms.txt` check).
- **AWS Amplify backend override:** Update `auditApiUrl` inside `config.js` to point at your AWS Amplify Lambda Function URL if using the split Cloudflare + Amplify stack.
- **Interactive Demo:** `/product-demo.html` (safe browser-only preview).
- **Checkout:** Dodo Payments subscription links configured in `app.js`.
