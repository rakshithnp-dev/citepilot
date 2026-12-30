/* =====================================================================
   CITEPILOT PUBLIC CONFIG
   - Default (Cloudflare Pages): '/api/audit' (works immediately, $0/mo)
   - AWS Amplify Lambda override: set your Lambda Function URL below, e.g.:
     auditApiUrl: 'https://xxxxxxxx.lambda-url.ap-south-1.on.aws/'
   Never put secret API keys in this file!
   ===================================================================== */
const IS_GITHUB_PAGES = typeof location !== 'undefined' && /\.github\.io$/i.test(location.hostname);

window.CITEPILOT_CONFIG = {
  auditApiUrl: IS_GITHUB_PAGES ? 'https://citepilot-7vn.pages.dev/api/audit' : '/api/audit',
  amplifyRegion: '',
  amplifyBackendUrl: '',
  amplifyPublishableKey: '',
};
