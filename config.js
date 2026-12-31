/* =====================================================================
   CITEPILOT PUBLIC CONFIG
   - Default (Cloudflare Pages): '/api/audit' & '/api/checkout' (same-origin)
   - On GitHub Pages (*.github.io): routes to live Cloudflare Pages endpoints
   - AWS Amplify Gen 3 backend (Option B — Auth + Postgres + RLS + Billing):
     Fill amplifyBackendUrl & amplifyPublishableKey after `aws amplifygen3 deploy`.
     Both values are SAFE to be public in browser code (RLS protects all rows).
   NEVER put DODO_PAYMENTS_API_KEY, DODO_PAYMENTS_WEBHOOK_KEY, or
   AMPLIFY_BACKEND_SECRET_KEY in this file!
   ===================================================================== */
const IS_GITHUB_PAGES = typeof location !== 'undefined' && /\.github\.io$/i.test(location.hostname);

window.CITEPILOT_CONFIG = {
  auditApiUrl: IS_GITHUB_PAGES ? 'https://citepilot-ai.pages.dev/api/audit' : '/api/audit',
  checkoutApiUrl: IS_GITHUB_PAGES ? 'https://citepilot-ai.pages.dev/api/checkout' : '/api/checkout',
  amplifyRegion: '',
  amplifyBackendUrl: '',
  amplifyPublishableKey: '',
  memberDownloadApiUrl: '',
  dodoCustomerPortalUrl: '',
};
