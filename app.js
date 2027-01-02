/* =====================================================================
   DODO PAYMENTS — SECURE SERVER-SIDE CHECKOUT
   The Dodo API key lives ONLY in server environment variables
   (Cloudflare Pages Functions / AWS Lambda) — NEVER in browser code.
   ===================================================================== */

(function () {
  /* ---------- Utilities ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }
  function copy(text, label = 'Copied to clipboard') {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(label)).catch(() => fallbackCopy(text, label));
    } else fallbackCopy(text, label);
  }
  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(label); } catch { toast('Press Ctrl/Cmd+C to copy'); }
    document.body.removeChild(ta);
  }
  function download(name, content, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- Dual Subscription Checkout & Monthly/Yearly Toggle ---------- */
  let billing = 'monthly';
  const PLANS = {
    monthly: {
      corePrice: '$19', coreTerm: '/month · cancel anytime', coreBtn: 'Start Core — $19/mo',
      agencyPrice: '$49', agencyTerm: '/month · commercial license', agencyBtn: 'Start Agency — $49/mo',
    },
    yearly: {
      corePrice: '$15', coreTerm: '/mo ($180 billed yearly)', coreBtn: 'Start Core — $180/yr',
      agencyPrice: '$39', agencyTerm: '/mo ($468 billed yearly)', agencyBtn: 'Start Agency — $468/yr',
    },
  };
  function syncBillingUI() {
    const p = PLANS[billing];
    const el = (id) => document.getElementById(id);
    if (el('price-core')) el('price-core').textContent = p.corePrice;
    if (el('term-core')) el('term-core').textContent = p.coreTerm;
    if (el('btn-buy-core')) { el('btn-buy-core').textContent = p.coreBtn; el('btn-buy-core').href = '#pricing'; }
    if (el('price-agency')) el('price-agency').textContent = p.agencyPrice;
    if (el('term-agency')) el('term-agency').textContent = p.agencyTerm;
    if (el('btn-buy-agency')) { el('btn-buy-agency').textContent = p.agencyBtn; el('btn-buy-agency').href = '#pricing'; }
  }
  async function startDodoCheckout(plan, btn) {
    const endpoint = (window.CITEPILOT_CONFIG && window.CITEPILOT_CONFIG.checkoutApiUrl) || '/api/checkout';
    const prevText = btn.textContent;
    btn.dataset.busy = '1';
    btn.setAttribute('aria-busy', 'true');
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '0.72';
    btn.textContent = 'Opening secure checkout…';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, cycle: billing }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.checkout_url === 'string' && /^https:\/\//i.test(data.checkout_url)) {
        window.location.href = data.checkout_url;
        return;
      }
      toast(data.error || 'Checkout is finishing setup. Please try again shortly.');
    } catch {
      toast('Could not reach checkout right now. Please try again.');
    } finally {
      btn.dataset.busy = '';
      btn.removeAttribute('aria-busy');
      btn.style.pointerEvents = '';
      btn.style.opacity = '';
      btn.textContent = prevText;
    }
  }
  document.getElementById('btn-buy-core')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (e.currentTarget.dataset.busy) return;
    startDodoCheckout('core', e.currentTarget);
  });
  document.getElementById('btn-buy-agency')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (e.currentTarget.dataset.busy) return;
    startDodoCheckout('agency', e.currentTarget);
  });
  document.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-bill]').forEach((x) => x.classList.toggle('active', x === btn));
      billing = btn.dataset.bill;
      syncBillingUI();
    });
  });
  syncBillingUI();

  /* ---------- Hero Instant Fix Prescription ---------- */
  const RX_PRESETS = {
    weak: {
      url: 'https://mywebsite.com',
      text: `Welcome to Our Website — Reimagining the Future.\n\nWe are passionate about delivering innovative, seamless, world-class solutions tailored to your unique business goals. Empowering teams to unlock their full potential today.\n\nContact us to learn more!`,
      fix: `<h2>What does [Your Brand] do and how much does it cost?</h2>\n<p>[Your Brand] helps [target customer] achieve [specific outcome] starting at $[price]/month. Setup takes under [X] minutes with [key feature/limit].</p>\n<p>Updated December 2026.</p>`,
    },
    saas: {
      url: 'https://acmecloud.io/pricing',
      text: `<!doctype html><html><head><title>Acme Cloud Pricing</title>\n<script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Acme Cloud","offers":{"@type":"Offer","price":"149","priceCurrency":"USD"}}</script></head><body>\n<h1>How much does Acme Cloud cost?</h1>\n<p>Acme Cloud automates SOC 2 evidence collection for B2B SaaS teams starting at $149/month (up to 25 seats, 180+ checks). Setup takes 15 minutes with AWS, GCP, and GitHub connectors. Updated December 2026.</p>\n<h2>Acme Cloud vs legacy suites</h2>\n<p>Unlike $15,000/yr annual contracts, Acme Cloud bills month-to-month with zero setup fee.</p></body></html>`,
      fix: `<table>\n  <tr><th>Plan</th><th>Monthly</th><th>Best For</th></tr>\n  <tr><td>Starter</td><td>$149/mo</td><td>Teams up to 25 seats</td></tr>\n  <tr><td>Growth</td><td>$399/mo</td><td>ISO 27001 + SSO/SAML</td></tr>\n</table>`,
    },
    local: {
      url: 'https://harbordental.example/invisalign',
      text: `<h1>Welcome to Harbor Dental</h1>\n<p>We craft confident, radiant smiles for your entire family in a warm, relaxing environment. Our experienced team uses cutting-edge technology to deliver world-class dental care. Call today to schedule your dream smile consultation!</p>`,
      fix: `<h2>How much does Invisalign cost at Harbor Dental (Austin, TX)?</h2>\n<p>Invisalign costs $3,800–$5,400 total (0% financing from $129/month) and takes 9–14 months on average. Includes 3D scans, retainers, and monthly check-ins. Open Mon–Sat at 410 Congress Ave, Austin, TX 78701.</p>`,
    },
    store: {
      url: 'https://trailpack.shop/daypack-24l',
      text: `<h1>The Ultimate Everyday Backpack</h1>\n<p>Crafted for modern explorers who demand style and durability. Wherever your journey leads, this iconic pack elevates your carry with next-generation materials and seamless organization.</p>`,
      fix: `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Product",\n  "name": "TrailPack 24L Daypack",\n  "description": "Waterproof 24L commuter backpack weighing 1.9 lb with 16-inch laptop sleeve.",\n  "offers": { "@type": "Offer", "price": "129", "priceCurrency": "USD", "availability": "https://schema.org/InStock" }\n}\n</script>`,
    },
  };

  let activePreset = 'weak';
  const rxUrl = document.getElementById('rx-url');
  const rxText = document.getElementById('rx-text');

  function diagnose(raw) {
    const src = String(raw || '');
    const clean = src.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = clean ? clean.split(/\s+/).length : 0;
    const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["']/i.test(src);
    const hasQuestion = /<h[1-3][^>]*>[^<]*\?|\?/i.test(src);
    const hasTable = /<table[\s>]/i.test(src);
    const numHits = (clean.match(/(\$\d[\d,.]*|\d+[%+xX]|\d+\s*(min|minutes|days|months|hours|seats|checks|lb|oz|L|kg|years))/gi) || []).length;
    const hasFresh = /(2025|2026|updated|january|february|march|april|may|june|july|august|september|october|november|december|dec\s)/i.test(clean);
    const fluff = (clean.match(/\b(reimagining|empower|empowering|seamless|world-class|next-generation|innovative|passionate|dream|unlock|cutting-edge|ultimate|elevates|tailored to your unique)\b/gi) || []).length;
    const hasCompare = /\bvs\.?\b|unlike|alternative|compared/i.test(clean);

    let score = 20;
    if (words >= 80) score += 16; else if (words >= 35) score += 10;
    if (hasJsonLd) score += 22;
    if (hasQuestion) score += 14;
    if (hasTable) score += 10;
    score += Math.min(18, numHits * 6);
    if (hasFresh) score += 8;
    if (hasCompare) score += 8;
    score -= fluff * 5;
    score = Math.max(8, Math.min(98, Math.round(score)));

    const blockers = [];
    if (!hasJsonLd) blockers.push({ sev: 'high', tag: 'HIGH', text: 'Missing JSON-LD schema (<script type="application/ld+json">) — AI engines lack structured entity facts.' });
    if (fluff >= 2 || (numHits < 2 && words > 10)) blockers.push({ sev: 'high', tag: 'HIGH', text: `Weak factual density (${numHits} concrete numbers, ${fluff} buzzwords) — rewrite opening with prices, specs, and scope.` });
    if (!hasQuestion) blockers.push({ sev: 'med', tag: 'MED', text: 'No question-style headings (H2/H3) for Answer Engine extraction.' });
    if (!hasTable) blockers.push({ sev: 'med', tag: 'MED', text: 'No HTML comparison/pricing <table> (8 of 8 benchmarked sites missed this too).' });
    if (!hasFresh) blockers.push({ sev: 'med', tag: 'MED', text: 'No visible "Last updated" or 2026 freshness reference.' });
    if (blockers.length === 0) blockers.push({ sev: 'ok', tag: 'PASS', text: 'Strong on-page technical baseline! Next step: track 25 buyer prompts & build off-site mentions.' });

    // Choose dynamic free copy-paste fix
    let fixLabel = 'Free Copy-Paste Fix #1';
    let fixCode = RX_PRESETS[activePreset]?.fix || '';
    if (!fixCode || activePreset === 'custom') {
      if (!hasJsonLd) {
        fixLabel = 'Free Copy-Paste Fix #1 · JSON-LD Schema';
        fixCode = `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "FAQPage",\n  "mainEntity": [{\n    "@type": "Question",\n    "name": "What does this page offer and how much does it cost?",\n    "acceptedAnswer": { "@type": "Answer", "text": "Replace with a 1–2 sentence factual answer including exact price, range, and target user." }\n  }]\n}\n</script>`;
      } else if (!hasTable) {
        fixLabel = 'Free Copy-Paste Fix #1 · Comparison Table';
        fixCode = `<table>\n  <tr><th>Option</th><th>Price</th><th>Key Limit / Best For</th></tr>\n  <tr><td>Starter</td><td>$[X]/mo</td><td>[Specific use case]</td></tr>\n  <tr><td>Pro</td><td>$[Y]/mo</td><td>[Specific use case]</td></tr>\n</table>`;
      } else {
        fixLabel = 'Free Copy-Paste Fix #1 · Answer-First Intro';
        fixCode = `<h2>Who is [Your Brand] built for?</h2>\n<p>[Your Brand] helps [audience] solve [problem] in [time], starting at $[price]. Updated December 2026.</p>`;
      }
    } else if (!hasJsonLd && activePreset === 'store') {
      fixLabel = 'Free Copy-Paste Fix #1 · Product JSON-LD';
    } else if (activePreset === 'saas') {
      fixLabel = 'Free Copy-Paste Fix #1 · Pricing HTML Table';
    } else {
      fixLabel = 'Free Copy-Paste Fix #1 · Answer-First Rewrite';
    }

    return { score, words, blockers: blockers.slice(0, 3), fixLabel, fixCode };
  }

  function renderRx() {
    const r = diagnose(rxText.value);
    const circ = 2 * Math.PI * 36;
    const ring = document.getElementById('rx-ring');
    const color = r.score >= 75 ? '#047857' : r.score >= 50 ? '#d97706' : '#e11d48';
    ring.setAttribute('stroke', color);
    ring.setAttribute('stroke-dashoffset', String(circ - (r.score / 100) * circ));
    document.getElementById('rx-score-num').textContent = r.score;
    document.getElementById('rx-word-meta').textContent = `${r.words} words analyzed locally — nothing leaves your device`;

    const vp = document.getElementById('rx-verdict');
    if (r.score >= 75) {
      vp.className = 'verdict-pill v-good'; vp.textContent = 'Citation-Ready';
      document.getElementById('rx-verdict-title').textContent = 'Strong extractability baseline';
      document.getElementById('rx-verdict-sub').textContent = 'Add remaining fixes and track 25 buyer prompts monthly.';
    } else if (r.score >= 50) {
      vp.className = 'verdict-pill v-warn'; vp.textContent = 'Needs Fixes';
      document.getElementById('rx-verdict-title').textContent = 'Key extraction gaps found';
      document.getElementById('rx-verdict-sub').textContent = 'Tighten structure and schema before paying for trackers.';
    } else {
      vp.className = 'verdict-pill v-bad'; vp.textContent = 'Likely Skipped';
      document.getElementById('rx-verdict-title').textContent = 'AI engines likely skip this page';
      document.getElementById('rx-verdict-sub').textContent = 'Apply the free fix below to jump your score right away.';
    }

    document.getElementById('rx-blockers').innerHTML = r.blockers.map((b) => `
      <div class="blocker-item"><span class="sev sev-${b.sev}">${b.tag}</span><span>${esc(b.text)}</span></div>
    `).join('');
    document.getElementById('rx-fix-label').textContent = r.fixLabel;
    document.getElementById('rx-fix-code').textContent = r.fixCode;
  }

  /* ---------- Live URL Audit (Cloudflare Pages /api/audit or AWS Amplify Lambda) ---------- */
  const liveUrlInput = document.getElementById('rx-live-url');
  const liveAuditBtn = document.getElementById('btn-rx-live-audit');
  const liveStatusEl = document.getElementById('rx-live-status');
  const liveTelemetryEl = document.getElementById('rx-live-telemetry');
  const agentBoxEl = document.getElementById('rx-agent-box');
  const agentScoreEl = document.getElementById('rx-agent-score');
  const agentChipsEl = document.getElementById('rx-agent-chips');
  const agentNoteEl = document.getElementById('rx-agent-note');

  function clearLiveTelemetry() {
    if (liveTelemetryEl) { liveTelemetryEl.hidden = true; liveTelemetryEl.innerHTML = ''; }
    if (agentBoxEl) { agentBoxEl.hidden = true; agentBoxEl.className = 'agent-readiness-box'; }
    if (liveStatusEl) { liveStatusEl.className = 'live-status'; liveStatusEl.textContent = ''; }
  }

  function renderAuditResult(data) {
    const circ = 2 * Math.PI * 36;
    const ring = document.getElementById('rx-ring');
    const score = Number(data.score) || 0;
    const color = score >= 75 ? '#047857' : score >= 50 ? '#d97706' : '#e11d48';
    ring.setAttribute('stroke', color);
    ring.setAttribute('stroke-dashoffset', String(circ - (score / 100) * circ));
    document.getElementById('rx-score-num').textContent = score;
    document.getElementById('rx-word-meta').textContent = `Live HTTP ${data.status_code} · ${data.signals?.word_count ?? 0} words scanned on ${data.domain || data.url}`;

    const vp = document.getElementById('rx-verdict');
    if (score >= 75) {
      vp.className = 'verdict-pill v-good'; vp.textContent = 'Citation-Ready';
      document.getElementById('rx-verdict-title').textContent = 'Strong extractability baseline';
      document.getElementById('rx-verdict-sub').textContent = 'Keep tracking buyer prompts and tighten remaining gaps.';
    } else if (score >= 50) {
      vp.className = 'verdict-pill v-warn'; vp.textContent = 'Needs Fixes';
      document.getElementById('rx-verdict-title').textContent = 'Key extraction gaps found';
      document.getElementById('rx-verdict-sub').textContent = 'Apply the live fix below to strengthen AI readability.';
    } else {
      vp.className = 'verdict-pill v-bad'; vp.textContent = 'Likely Skipped';
      document.getElementById('rx-verdict-title').textContent = 'AI engines likely skip this page';
      document.getElementById('rx-verdict-sub').textContent = 'Fix the real blockers found below right away.';
    }

    if (liveTelemetryEl) {
      const schemaTypes = (data.signals?.json_ld_types || []);
      const botsAllowed = data.robots?.citationBotsAllowed ?? 0;
      const botsTotal = data.robots?.citationBotsTotal ?? 6;
      const chips = [
        { label: `HTTP ${data.status_code}`, cls: data.status_code === 200 ? 'good' : 'warn' },
        { label: `Citation bots: ${botsAllowed}/${botsTotal}`, cls: botsAllowed === botsTotal ? 'good' : 'warn' },
        { label: `JSON-LD: ${schemaTypes.length ? schemaTypes.slice(0, 2).join(', ') : 'Missing'}`, cls: schemaTypes.length ? 'good' : 'warn' },
        { label: `/llms.txt: ${data.llmsTxt?.found ? 'Found' : 'Missing'}`, cls: data.llmsTxt?.found ? 'good' : '' },
        { label: `Q-headings: ${data.signals?.question_headings ?? 0}`, cls: (data.signals?.question_headings ?? 0) > 0 ? 'good' : 'warn' },
        { label: `Tables: ${data.signals?.table_count ?? 0}`, cls: (data.signals?.table_count ?? 0) > 0 ? 'good' : '' },
      ];
      liveTelemetryEl.innerHTML = chips.map((c) => `<span class="tele-chip ${c.cls}">${esc(c.label)}</span>`).join('');
      liveTelemetryEl.hidden = false;
    }

    if (agentBoxEl && data.agentReadiness) {
      const ar = data.agentReadiness;
      const s = ar.signals || {};
      agentScoreEl.textContent = String(ar.score ?? 0);
      agentBoxEl.className = 'agent-readiness-box' + (ar.score >= 75 ? '' : ar.score >= 50 ? ' is-warn' : ' is-bad');
      const captchas = s.captcha_detected || [];
      const aChips = [
        { label: s.isEmptySpaShell ? 'JS-only SPA shell' : 'Plain HTML OK', cls: s.isEmptySpaShell ? 'bad' : 'good' },
        { label: captchas.length ? `CAPTCHA: ${captchas[0]}` : 'Zero browse CAPTCHA', cls: captchas.length ? 'bad' : 'good' },
        { label: s.hasPriceText ? 'Price in HTML' : 'No price signal', cls: s.hasPriceText ? 'good' : 'warn' },
        {
          label: s.forms_fields_total ? `Form labels: ${s.forms_fields_labeled}/${s.forms_fields_total}` : 'No forms on page',
          cls: s.forms_fields_total ? (s.forms_fields_labeled === s.forms_fields_total ? 'good' : 'warn') : '',
        },
        { label: `agent-card.json: ${data.agentCard?.found ? 'Found' : 'Optional'}`, cls: data.agentCard?.found ? 'good' : '' },
      ];
      agentChipsEl.innerHTML = aChips.map((c) => `<span class="tele-chip ${c.cls}">${esc(c.label)}</span>`).join('');
      const topAgentBlocker = (ar.blockers || [])[0];
      agentNoteEl.textContent = topAgentBlocker
        ? `Top note: ${topAgentBlocker.text}`
        : 'Ready for personal agents — keep CAPTCHAs off browse/pricing pages and verify signed agents in your CDN.';
      agentBoxEl.hidden = false;
    }

    const blockers = Array.isArray(data.blockers) && data.blockers.length
      ? data.blockers
      : [{ sev: 'low', tag: 'PASS', text: 'Core static HTML, metadata, and schema checks look healthy.' }];
    document.getElementById('rx-blockers').innerHTML = blockers.slice(0, 3).map((b) => `
      <div class="blocker-item"><span class="sev sev-${esc(b.sev)}">${esc(b.tag)}</span><span>${esc(b.text)}</span></div>
    `).join('');
    document.getElementById('rx-fix-label').textContent = data.fixLabel || 'Free Copy-Paste Fix #1';
    document.getElementById('rx-fix-code').textContent = data.fixCode || '';
  }

  async function runLiveUrlAudit() {
    if (!liveUrlInput || !liveAuditBtn || !liveStatusEl) return;
    let target = liveUrlInput.value.trim();
    if (!target) {
      liveStatusEl.className = 'live-status is-err';
      liveStatusEl.textContent = 'Enter a website URL first (for example: https://stripe.com).';
      liveUrlInput.focus();
      return;
    }
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    liveUrlInput.value = target;

    const apiBase = (window.CITEPILOT_CONFIG && window.CITEPILOT_CONFIG.auditApiUrl) || '/api/audit';
    const endpoint = `${apiBase}${apiBase.includes('?') ? '&' : '?'}url=${encodeURIComponent(target)}`;

    liveAuditBtn.disabled = true;
    liveAuditBtn.textContent = 'Auditing…';
    liveStatusEl.className = 'live-status';
    liveStatusEl.textContent = `Fetching live HTML, robots.txt, and /llms.txt from ${target}…`;
    document.querySelectorAll('[data-rx-preset]').forEach((x) => x.classList.remove('active'));

    try {
      const res = await fetch(endpoint, { method: 'GET', headers: { Accept: 'application/json' } });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Live URL auditing is temporarily unavailable. Paste your page HTML below for an instant score.');
      }
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || `Audit failed (HTTP ${res.status}).`);
      }
      rxUrl.value = data.url || target;
      renderAuditResult(data);
      liveStatusEl.className = 'live-status is-ok';
      liveStatusEl.textContent = `Live audit complete · ${data.domain} scored ${data.score}/100.`;
    } catch (err) {
      liveStatusEl.className = 'live-status is-err';
      liveStatusEl.textContent = err?.message || 'Could not reach live audit endpoint. Paste your HTML below instead.';
    } finally {
      liveAuditBtn.disabled = false;
      liveAuditBtn.textContent = 'Audit Live URL';
    }
  }

  if (liveAuditBtn) liveAuditBtn.addEventListener('click', runLiveUrlAudit);
  if (liveUrlInput) {
    liveUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); runLiveUrlAudit(); }
    });
  }

  document.querySelectorAll('[data-rx-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearLiveTelemetry();
      document.querySelectorAll('[data-rx-preset]').forEach((x) => x.classList.toggle('active', x === btn));
      activePreset = btn.dataset.rxPreset;
      rxUrl.value = RX_PRESETS[activePreset].url;
      rxText.value = RX_PRESETS[activePreset].text;
      renderRx();
    });
  });
  rxText.addEventListener('input', () => { clearLiveTelemetry(); activePreset = 'custom'; renderRx(); });
  document.getElementById('btn-rx-clear').addEventListener('click', () => {
    clearLiveTelemetry(); activePreset = 'custom'; rxUrl.value = ''; rxText.value = ''; rxText.focus(); renderRx();
  });
  document.getElementById('btn-copy-rx-fix').addEventListener('click', () => {
    copy(document.getElementById('rx-fix-code').textContent, 'Free fix copied!');
  });
  rxUrl.value = RX_PRESETS.weak.url;
  rxText.value = RX_PRESETS.weak.text;
  renderRx();

  /* ---------- Real Verified 8-Site Public Benchmark (Dec 26, 2026 15:08 UTC) ---------- */
  const BENCHMARK = [
    { site: 'posthog.com', score: 91, words: 2705, schema: 'SoftwareApp + Org', qh2: 1, gap: 'No HTML comparison table' },
    { site: 'ahrefs.com', score: 86, words: 1996, schema: 'Org + WebSite', qh2: 1, gap: 'No HTML comparison table' },
    { site: 'cal.com', score: 79, words: 3652, schema: '@graph + FAQPage', qh2: 7, gap: 'No HTML table; "seamless" fluff' },
    { site: 'wordpress.org', score: 79, words: 538, schema: '@graph', qh2: 0, gap: 'Zero question-style headings' },
    { site: 'webflow.com', score: 70, words: 2995, schema: '@graph', qh2: 0, gap: '0-char meta desc · 3 H1 tags' },
    { site: 'stripe.com', score: 66, words: 2028, schema: '@graph', qh2: 0, gap: '2 H1 tags · zero FAQ headings' },
    { site: 'linear.app', score: 59, words: 756, schema: 'Missing', qh2: 0, gap: 'No JSON-LD · zero FAQ headings' },
    { site: 'shopify.com', score: 59, words: 1177, schema: 'Missing', qh2: 0, gap: 'No JSON-LD · zero FAQ headings' },
  ];
  document.getElementById('benchmark-tbody').innerHTML = BENCHMARK.map((b) => {
    const col = b.score >= 75 ? '#047857' : b.score >= 65 ? '#d97706' : '#e11d48';
    const schemaHtml = b.schema === 'Missing'
      ? '<span class="verdict-pill v-bad" style="margin:0;">Missing</span>'
      : `<span class="verdict-pill v-good" style="margin:0;">${esc(b.schema)}</span>`;
    return `<tr>
      <td><strong>${esc(b.site)}</strong></td>
      <td><div class="mini-bar-wrap"><div class="mini-bar"><div class="mini-fill" style="width:${b.score}%;background:${col};"></div></div><strong class="tabular" style="color:${col};min-width:26px;">${b.score}</strong></div></td>
      <td class="tabular">${b.words.toLocaleString()}</td>
      <td>${schemaHtml}</td>
      <td class="tabular">${b.qh2}</td>
      <td>${esc(b.gap)}</td>
    </tr>`;
  }).join('');

  /* ---------- Free 4-Tool Workbench ---------- */
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.toggle('active', x === btn));
      const t = btn.dataset.tool;
      document.querySelectorAll('.tool-panel').forEach((p) => p.classList.toggle('active', p.id === `tp-${t}`));
    });
  });

  // robots.txt tool (22 real & reported AI crawler tokens — note Qwen & Kimi publish no standalone token yet)
  const BOTS = [
    ['Googlebot', 'search', true], ['Bingbot', 'search', true],
    ['OAI-SearchBot', 'search', true], ['Claude-SearchBot', 'search', true],
    ['PerplexityBot', 'search', true], ['MistralAI-Index', 'search', true],
    ['xAI-SearchBot', 'search', true],
    ['ChatGPT-User', 'fetch', true], ['Claude-User', 'fetch', true],
    ['MistralAI-User', 'fetch', true],
    ['meta-externalfetcher', 'fetch', true], ['Google-Agent', 'fetch', true],
    ['GPTBot', 'train', false], ['ClaudeBot', 'train', false],
    ['MistralAI-Training', 'train', false], ['cohere-training-data-crawler', 'train', false],
    ['DeepSeekBot', 'train', false], ['Google-Extended', 'train', false],
    ['Applebot-Extended', 'train', false], ['meta-externalagent', 'train', false],
    ['Bytespider', 'train', false], ['CCBot', 'train', false],
  ].map(([tok, cat, allow]) => ({ tok, cat, allow }));

  const LOGO_MAP = window.CITEPILOT_LOGOS || {};
  const BOT_LOGO_KEY = {
    Googlebot: 'gemini',
    Bingbot: 'copilot',
    'OAI-SearchBot': 'openai',
    'Claude-SearchBot': 'claude',
    PerplexityBot: 'perplexity',
    'MistralAI-Index': 'mistral',
    'xAI-SearchBot': 'xai',
    'ChatGPT-User': 'openai',
    'Claude-User': 'claude',
    'MistralAI-User': 'mistral',
    'meta-externalfetcher': 'muse',
    'Google-Agent': 'google',
    GPTBot: 'openai',
    ClaudeBot: 'claude',
    'MistralAI-Training': 'mistral',
    'cohere-training-data-crawler': 'cohere',
    DeepSeekBot: 'deepseek',
    'Google-Extended': 'gemini',
    'Applebot-Extended': 'apple',
    'meta-externalagent': 'meta',
    Bytespider: 'doubao',
  };
  const renderLogoBadge = (key, cls = 'agent-logo-sm') => {
    const l = LOGO_MAP[key];
    return l ? `<span class="${cls}" style="--brand-hue:${l.hue};" aria-hidden="true">${l.svg}</span>` : '';
  };

  function renderFreeBots() {
    document.getElementById('free-bot-list').innerHTML = BOTS.map((b, i) => `
      <div class="bot-row">
        <div class="agent-name-cell">${renderLogoBadge(BOT_LOGO_KEY[b.tok], 'agent-logo-sm')}<code style="font-weight:600;">${b.tok}</code> <span style="font-size:11px;color:var(--ink-3);margin-left:2px;">${b.cat === 'train' ? 'Training' : b.cat === 'fetch' ? 'User Fetch' : 'Search'}</span></div>
        <button type="button" class="switch ${b.allow ? 'on' : ''}" data-fb="${i}" aria-label="Toggle ${b.tok}"></button>
      </div>
    `).join('');
    document.querySelectorAll('[data-fb]').forEach((sw) => {
      sw.addEventListener('click', () => { BOTS[sw.dataset.fb].allow = !BOTS[sw.dataset.fb].allow; renderFreeBots(); });
    });
    const out = ['# CitePilot robots.txt — Late-2026 AI Crawler Policy', '# Note: Personal browser agents (Muse, Dots, Grok Bot, Instinct) generally ignore robots.txt.', 'User-agent: *', 'Allow: /', ''];
    BOTS.forEach((b) => { out.push(`User-agent: ${b.tok}`, b.allow ? 'Allow: /' : 'Disallow: /', ''); });
    out.push('Sitemap: https://yourdomain.com/sitemap.xml');
    document.getElementById('free-rtxt-out').textContent = out.join('\n');
  }
  document.querySelectorAll('[data-rpreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-rpreset]').forEach((x) => x.classList.toggle('active', x === btn));
      const m = btn.dataset.rpreset;
      BOTS.forEach((b) => { b.allow = m === 'allow' ? true : m === 'search' ? b.cat === 'search' : b.cat !== 'train'; });
      renderFreeBots();
    });
  });
  document.getElementById('btn-copy-rtxt').addEventListener('click', () => copy(document.getElementById('free-rtxt-out').textContent, 'robots.txt copied'));
  document.getElementById('btn-dl-rtxt').addEventListener('click', () => download('robots.txt', document.getElementById('free-rtxt-out').textContent, 'text/plain'));
  renderFreeBots();

  // Personal AI Agents matrix + config generator
  const AGENT_ROWS = [
    { key: 'muse', name: 'Meta Muse', maker: 'Meta', token: 'muse-', status: 'Reported', signed: 'Not documented', ip: 'No', control: 'Verified bot rules + plain HTML & Link checkout' },
    { key: 'dots', name: 'ChatGPT Dots', maker: 'ChatGPT', token: 'None (Chrome)', status: 'None', signed: 'Signature-Agent: chatgpt.com', ip: 'No', control: 'Cloudflare detection ID 129220581 / Web Bot Auth' },
    { key: 'grok', name: 'Grok Bot', maker: 'xAI', token: 'GrokAgent', status: 'Reported', signed: 'Yes (Cloudflare Radar)', ip: 'Account team', control: 'Separate from GrokBot / xAI-SearchBot crawlers' },
    { key: 'google', name: 'Google-Agent', maker: 'Google', token: 'Google-Agent', status: 'Official', signed: 'Not documented', ip: 'Yes (JSON)', control: 'Verify user-triggered-agents.json; ignores robots.txt' },
    { key: 'instinct', name: 'Instinct', maker: 'Spear Street', token: 'None documented', status: 'None', signed: 'None documented', ip: 'No', control: 'Plain HTML, zero browse CAPTCHA & action rate limits' },
    { key: 'hark', name: 'Hark Agent', maker: 'Hark Labs', token: 'HarkBot/1.0', status: 'Official', signed: 'Ed25519 Web Bot Auth', ip: 'Yes (JSON)', control: 'Verify RFC 9421 signature or harkbot.json' },
  ];
  const agTbody = document.getElementById('personal-agents-tbody');
  if (agTbody) {
    agTbody.innerHTML = AGENT_ROWS.map((a) => {
      const bCls = a.status === 'Official' ? 'badge-official' : a.status === 'Reported' ? 'badge-reported' : 'badge-none';
      return `<tr>
        <td><span class="agent-name-cell">${renderLogoBadge(a.key, 'agent-logo-box')}<strong>${esc(a.name)}</strong></span></td>
        <td>${esc(a.maker)}</td>
        <td><code>${esc(a.token)}</code> <span class="${bCls}">${esc(a.status)}</span></td>
        <td>${esc(a.signed)}</td>
        <td>${esc(a.ip)}</td>
        <td>${esc(a.control)}</td>
      </tr>`;
    }).join('');
  }
  let aPreset = 'cloudflare';
  function renderAgentCfg() {
    const outEl = document.getElementById('free-agent-out');
    const lblEl = document.getElementById('agent-out-label');
    if (!outEl || !lblEl) return;
    const domain = (document.getElementById('ag-domain')?.value.trim() || 'yourdomain.com').replace(/^https?:\/\//i, '').replace(/\/$/, '');
    const name = document.getElementById('ag-name')?.value.trim() || 'Acme Cloud';
    const desc = document.getElementById('ag-desc')?.value.trim() || 'Clear offer, plain-HTML pricing, and instant quote form.';
    if (aPreset === 'nginx') {
      lblEl.textContent = 'Nginx Personal Agent Log Format';
      outEl.textContent = `# Log named agents & cryptographic Signature-Agent headers\nlog_format ai_agents '$remote_addr [$time_local] "$request" $status '\n  '"$http_user_agent" sig_agent="$http_signature_agent"';\n\naccess_log /var/log/nginx/ai-agents.log ai_agents;\n\n# Quick grep for Muse, Grok Bot, Google-Agent, Hark & user fetchers:\ngrep -iE "muse-|grokagent|google-agent|harkbot|chatgpt-user|claude-user" \\\n  /var/log/nginx/ai-agents.log | tail -200\n\n# Note: Instinct sends no token or signature — measure by ASN / checkout flow.`;
    } else if (aPreset === 'agentcard') {
      lblEl.textContent = '/.well-known/agent-card.json';
      outEl.textContent = JSON.stringify({
        name,
        description: desc,
        url: `https://${domain}/`,
        provider: { organization: name, url: `https://${domain}/` },
        documentationUrl: `https://${domain}/docs`,
        capabilities: { streaming: false, pushNotifications: false },
        skills: [
          {
            id: 'pricing-and-overview',
            name: 'Pricing & Product Summary',
            description: `Plain-HTML overview and pricing for ${name}.`,
            tags: ['pricing', 'specs', 'contact'],
          },
        ],
      }, null, 2);
    } else {
      lblEl.textContent = 'Cloudflare WAF & Friction Policy';
      outEl.textContent = `# Personal AI Agent Policy for ${domain}\n# 1) Allow verified ChatGPT Dots (ChatGPT Agent) in Cloudflare WAF:\n#    Expression: (cf.bot_management.detection_ids any in {129220581})\n#    Action: Skip managed challenge on /, /pricing, /services, /docs\n#\n# 2) Keep Turnstile / CAPTCHAs OFF browse & pricing pages:\n#    Apply challenges strictly to: /signup, /login, /coupons, /reviews\n#\n# 3) Protect anonymous agents (Instinct, laptop browsers) with rate limits:\n#    - POST /api/lead: 10 req / min / IP\n#    - POST /api/checkout: 5 req / min / session\n#\n# 4) Verify Google-Agent IPs against:\n#    https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json`;
    }
  }
  document.querySelectorAll('[data-apreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-apreset]').forEach((x) => x.classList.toggle('active', x === btn));
      aPreset = btn.dataset.apreset;
      renderAgentCfg();
    });
  });
  ['ag-domain', 'ag-name', 'ag-desc'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', renderAgentCfg);
  });
  const btnCopyAg = document.getElementById('btn-copy-agentcfg');
  if (btnCopyAg) btnCopyAg.addEventListener('click', () => copy(document.getElementById('free-agent-out').textContent, 'Agent config copied'));
  const btnDlAg = document.getElementById('btn-dl-agentcfg');
  if (btnDlAg) btnDlAg.addEventListener('click', () => {
    const fname = aPreset === 'agentcard' ? 'agent-card.json' : aPreset === 'nginx' ? 'ai-agents-nginx.conf' : 'cloudflare-agent-policy.txt';
    download(fname, document.getElementById('free-agent-out').textContent, aPreset === 'agentcard' ? 'application/json' : 'text/plain');
  });
  renderAgentCfg();

  // llms.txt tool
  function renderLlms() {
    const n = document.getElementById('l-name').value.trim() || 'Your Site';
    const u = document.getElementById('l-url').value.trim().replace(/\/$/, '') || 'https://example.com';
    const s = document.getElementById('l-sum').value.trim() || 'Concise factual summary.';
    document.getElementById('free-llms-out').textContent = `# ${n}\n\n> ${s}\n\n## Core Pages\n- [Home](${u}/): Product overview and pricing\n- [Pricing](${u}/pricing): Transparent tiers and limits\n- [Docs](${u}/docs): Setup guides and API reference\n\n## Optional\n- [FAQ](${u}/faq): Common buyer questions`;
  }
  ['l-name', 'l-url', 'l-sum'].forEach((id) => document.getElementById(id).addEventListener('input', renderLlms));
  document.getElementById('btn-copy-llms').addEventListener('click', () => copy(document.getElementById('free-llms-out').textContent, 'llms.txt copied'));
  renderLlms();

  // JSON-LD tool
  let sType = 'org';
  function renderSchema() {
    const name = document.getElementById('s-name').value.trim() || 'Acme Cloud';
    const url = document.getElementById('s-url').value.trim() || 'https://acmecloud.io';
    const desc = document.getElementById('s-desc').value.trim() || 'Description.';
    let obj;
    if (sType === 'faq') {
      obj = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: desc } }] };
    } else if (sType === 'app') {
      obj = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name, description: desc, offers: { '@type': 'Offer', price: url.replace(/[^0-9.]/g, '') || '39', priceCurrency: 'USD' } };
    } else {
      obj = { '@context': 'https://schema.org', '@type': 'Organization', name, url, description: desc };
    }
    document.getElementById('free-schema-out').textContent = `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
  }
  document.querySelectorAll('[data-spreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-spreset]').forEach((x) => x.classList.toggle('active', x === btn));
      sType = btn.dataset.spreset;
      renderSchema();
    });
  });
  ['s-name', 's-url', 's-desc'].forEach((id) => document.getElementById(id).addEventListener('input', renderSchema));
  document.getElementById('btn-copy-schema').addEventListener('click', () => copy(document.getElementById('free-schema-out').textContent, 'JSON-LD tag copied'));
  renderSchema();
})();
