/* =====================================================================
   CITEPILOT PUBLIC CONFIG
   - Default (Cloudflare Pages): '/api/audit' (works immediately, $0/mo)
   - On GitHub Pages (*.github.io): routes to live Cloudflare Pages /api/audit
   - AWS Amplify Gen 3 backend (Option B — Auth + Postgres + RLS + Billing):
     Fill amplifyBackendUrl & amplifyPublishableKey after `aws amplifygen3 deploy`.
     Both values are SAFE to be public in browser code (RLS protects all rows).
   NEVER put AMPLIFY_BACKEND_SECRET_KEY or DODO_WEBHOOK_SECRET in this file!
   ===================================================================== */
const IS_GITHUB_PAGES = typeof location !== 'undefined' && /\.github\.io$/i.test(location.hostname);

window.CITEPILOT_CONFIG = {
  auditApiUrl: IS_GITHUB_PAGES ? 'https://citepilot-ai.pages.dev/api/audit' : '/api/audit',
  amplifyRegion: '',
  amplifyBackendUrl: '',
  amplifyPublishableKey: '',
  memberDownloadApiUrl: '',
  dodoCustomerPortalUrl: '',
};
