/* =====================================================================
   CITEPILOT AUTH & CLOUD DATA CLIENT (AWS Amplify Gen 3 — Better Auth + PostgREST)
   - Zero fake accounts or localStorage auth bypasses.
   - Uses ONLY public AMPLIFY_BACKEND_URL + AMPLIFY_BACKEND_PUBLISHABLE_KEY.
   - Every table query is enforced server-side by PostgreSQL Row-Level Security (RLS).
   ===================================================================== */
(function () {
  const TOKEN_KEY = 'citepilot_amplify_token';

  function cfg() {
    const c = window.CITEPILOT_CONFIG || {};
    return {
      backendUrl: String(c.amplifyBackendUrl || '').replace(/\/$/, ''),
      pubKey: String(c.amplifyPublishableKey || '').trim(),
      auditApiUrl: String(c.auditApiUrl || '/api/audit'),
      downloadApiUrl: String(c.memberDownloadApiUrl || '').replace(/\/$/, ''),
      portalUrl: String(c.dodoCustomerPortalUrl || '').trim(),
    };
  }

  function isConfigured() {
    const c = cfg();
    return Boolean(c.backendUrl && c.pubKey);
  }

  function getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
  }

  function setToken(tok) {
    try {
      if (tok) sessionStorage.setItem(TOKEN_KEY, tok);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch { /* ignore */ }
  }

  function baseHeaders(extra = {}) {
    const c = cfg();
    const h = { 'Content-Type': 'application/json', ...extra };
    if (c.pubKey) h.apikey = c.pubKey;
    const tok = getToken();
    if (tok) h.Authorization = `Bearer ${tok}`;
    return h;
  }

  async function parseJsonSafe(res) {
    const txt = await res.text();
    try { return txt ? JSON.parse(txt) : null; } catch { return { message: txt }; }
  }

  async function authRequest(path, { method = 'POST', body } = {}) {
    const c = cfg();
    if (!isConfigured()) {
      throw new Error('Cloud backend is not connected yet. Set amplifyBackendUrl and amplifyPublishableKey in config.js after deploying AWS Amplify Gen 3.');
    }
    const res = await fetch(`${c.backendUrl}${path}`, {
      method,
      credentials: 'include',
      headers: baseHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const setAuthHeader = res.headers.get('set-auth-token');
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      const msg = (data && (data.message || data.error)) || `Request failed (HTTP ${res.status}).`;
      throw new Error(msg);
    }
    if (setAuthHeader) setToken(setAuthHeader);
    else if (data && typeof data.token === 'string' && data.token) setToken(data.token);
    return data;
  }

  async function restRequest(path, { method = 'GET', body, headers = {} } = {}) {
    const c = cfg();
    if (!isConfigured()) {
      throw new Error('Cloud backend is not connected yet.');
    }
    const res = await fetch(`${c.backendUrl}/rest/v1${path}`, {
      method,
      credentials: 'include',
      headers: baseHeaders(headers),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      const msg = (data && (data.message || data.error || data.hint)) || `Database error (HTTP ${res.status}).`;
      throw new Error(msg);
    }
    return data;
  }

  async function signUp({ name, email, password }) {
    const data = await authRequest('/auth/sign-up/email', {
      body: { name: String(name || '').trim() || email.split('@')[0], email: email.trim().toLowerCase(), password },
    });
    try { await ensureProfile(); } catch { /* ignore if email verification pending */ }
    return data;
  }

  async function signIn({ email, password }) {
    const data = await authRequest('/auth/sign-in/email', {
      body: { email: email.trim().toLowerCase(), password },
    });
    try { await ensureProfile(); } catch { /* non-fatal */ }
    return data;
  }

  async function signOut() {
    try {
      if (isConfigured()) await authRequest('/auth/sign-out', { body: {} });
    } catch { /* clear local token regardless */ }
    setToken('');
  }

  async function getSession() {
    if (!isConfigured()) return null;
    try {
      const data = await authRequest('/auth/get-session', { method: 'GET' });
      return data && data.user ? data : null;
    } catch {
      setToken('');
      return null;
    }
  }

  async function ensureProfile() {
    return restRequest('/rpc/ensure_profile', { method: 'POST', body: {} });
  }

  async function getProfile() {
    const rows = await restRequest('/profiles?select=user_id,email,plan,billing_cycle,subscription_status,current_period_end&limit=1');
    return Array.isArray(rows) ? rows[0] || null : null;
  }

  async function listAudits(limit = 30) {
    return restRequest(`/audit_reports?select=id,url,domain,score,agent_score,status_code,created_at&order=created_at.desc&limit=${Number(limit) || 30}`);
  }

  async function saveAudit(result) {
    return restRequest('/audit_reports', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: {
        url: result.url,
        domain: result.domain,
        score: result.score,
        agent_score: result.agentReadiness?.score ?? null,
        status_code: result.status_code,
        payload: result,
      },
    });
  }

  async function deleteAudit(id) {
    return restRequest(`/audit_reports?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async function listPrompts() {
    return restRequest('/tracked_prompts?select=id,prompt_text,engine,status,last_checked_at,created_at&order=created_at.desc&limit=100');
  }

  async function addPrompt({ prompt_text, engine }) {
    return restRequest('/tracked_prompts', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: { prompt_text, engine, status: 'untested' },
    });
  }

  async function updatePromptStatus(id, status) {
    return restRequest(`/tracked_prompts?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: { status, last_checked_at: new Date().toISOString() },
    });
  }

  async function deletePrompt(id) {
    return restRequest(`/tracked_prompts?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async function runAndSaveAudit(targetUrl) {
    const c = cfg();
    const endpoint = `${c.auditApiUrl}${c.auditApiUrl.includes('?') ? '&' : '?'}url=${encodeURIComponent(targetUrl)}`;
    const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    const data = await parseJsonSafe(res);
    if (!res.ok || data?.error) throw new Error(data?.error || `Audit failed (HTTP ${res.status}).`);
    await saveAudit(data);
    return data;
  }

  async function getMemberDownload(tier) {
    const c = cfg();
    if (!c.downloadApiUrl) {
      throw new Error('Download service URL is not configured yet (set memberDownloadApiUrl in config.js).');
    }
    const res = await fetch(`${c.downloadApiUrl}?tier=${encodeURIComponent(tier)}`, {
      method: 'GET',
      headers: baseHeaders(),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok || !data?.download_url) {
      throw new Error(data?.error || `Download unavailable (HTTP ${res.status}).`);
    }
    return data;
  }

  window.CitePilotAuth = {
    cfg,
    isConfigured,
    signUp,
    signIn,
    signOut,
    getSession,
    ensureProfile,
    getProfile,
    listAudits,
    saveAudit,
    deleteAudit,
    listPrompts,
    addPrompt,
    updatePromptStatus,
    deletePrompt,
    runAndSaveAudit,
    getMemberDownload,
  };
})();
