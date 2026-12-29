/* =====================================================================
   CITEPILOT PUBLIC CONFIG
   - Default (Cloudflare Pages): '/api/audit' (works immediately, $0/mo)
   - AWS Amplify Lambda override: set your Lambda Function URL below, e.g.:
     auditApiUrl: 'https://xxxxxxxx.lambda-url.ap-south-1.on.aws/'
   Never put secret API keys in this file!
   ===================================================================== */
window.CITEPILOT_CONFIG = {
  auditApiUrl: '/api/audit',
  amplifyRegion: '',
  amplifyBackendUrl: '',
  amplifyPublishableKey: '',
};
