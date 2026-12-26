/* =====================================================================
   CONFIG: Swap this ONE line with your live Gumroad or Dodo Payments URL
   ===================================================================== */
const CHECKOUT_URL = 'https://checkout.dodopayments.com/buy/YOUR-PRODUCT-ID';

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function copyText(text, label = 'Copied to clipboard') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast(label); } catch { showToast('Press Ctrl/Cmd+C to copy'); }
  document.body.removeChild(ta);
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Wire checkout placeholder guard */
const checkoutBtn = document.getElementById('btn-checkout');
if (checkoutBtn) {
  checkoutBtn.href = CHECKOUT_URL;
  if (CHECKOUT_URL.includes('YOUR-PRODUCT-ID') || CHECKOUT_URL.includes('YOUR-USERNAME')) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Dodo Payments checkout coming soon — paste your Payment Link in app.js');
    });
  }
}

/* ---------- Tabs ---------- */
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });
    document.querySelectorAll('.tool-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `panel-${target}`);
    });
  });
});

/* ---------- TAB 1: AEO/GEO Content Scorer ---------- */
const WEAK_GEO = {
  title: 'The Ultimate Solution for Modern Business Growth',
  body: `In today's fast-paced digital landscape, businesses everywhere are looking for powerful, seamless, revolutionary ways to stay ahead of the competition and unlock their full potential. Our best-in-class platform provides innovative solutions tailored to your unique needs so you can achieve amazing results effortlessly. We combine cutting-edge technology with exceptional expertise to empower modern teams to transform workflows and drive growth across every channel imaginable. Whether you are a startup or an enterprise, our comprehensive suite delivers unmatched value and incredible performance every single day. Contact us today to learn more about how we can help your team succeed and reach the next level.`
};

const STRONG_GEO = {
  title: 'How Much Does Web Analytics Cost for a Small SaaS in 2026?',
  body: `Lightweight privacy-first web analytics for a small SaaS (10k–100k monthly pageviews) typically costs between $9 and $29 per month in 2026. Compared with enterprise suites charging $150+/month, flat-tier tools cover core traffic, referrers, and conversion goals without requiring cookie banners.

## What should you compare before switching?
Check three verifiable limits: monthly event cap, EU/US data residency, and raw CSV/API export access.

- Starter tier: $9/month for up to 10,000 events
- Growth tier: $19/month for up to 100,000 events
- Script size: under 1 KB gzipped

## Who is this NOT ideal for?
Teams needing deep multi-touch ad attribution, session replays, or enterprise warehouse sync should stay on full product-analytics suites.

## How fast is setup?
1. Paste one script tag inside <head>.
2. Verify live visits within 60 seconds.
3. Import historical CSV stats if migrating from an older tool.`
};

const FLUFF_WORDS = [
  'fast-paced digital landscape',
  'in today\'s world',
  'best-in-class',
  'seamless',
  'revolutionary',
  'cutting-edge',
  'unmatched value',
  'game-changer',
  'unlock their full potential',
  'amazing results',
  'next level',
  'effortlessly'
];

function evaluateGeo(title, body) {
  let score = 0;
  const fixes = [];
  const cleanBody = body.trim();
  const lower = `${title}\n${cleanBody}`.toLowerCase();
  const words = cleanBody ? cleanBody.split(/\s+/).length : 0;
  const paragraphs = cleanBody.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const firstPara = paragraphs[0] || '';
  const firstWords = firstPara ? firstPara.split(/\s+/).length : 0;

  // 1. Answer-first opening (20 pts)
  const hasFluffOpen = FLUFF_WORDS.some((f) => firstPara.toLowerCase().includes(f));
  let openPts = 0;
  let openStatus = 'bad';
  if (!hasFluffOpen && firstWords >= 22 && firstWords <= 80 && /\d|\$|%|is|are|costs?|helps?|means?/i.test(firstPara)) {
    openPts = 20; openStatus = 'good';
  } else if (!hasFluffOpen && firstWords >= 15) {
    openPts = 11; openStatus = 'warn';
    fixes.push({ level: 'warn', text: `Opening block is ${firstWords} words—tighten into a 40–60 word direct answer immediately under H1.` });
  } else {
    openPts = hasFluffOpen ? 2 : 5;
    fixes.push({ level: 'bad', text: 'Replace vague fluff intro with a crisp 40–60 word direct answer stating concrete facts first.' });
  }
  score += openPts;

  // 2. Question / structured headings (20 pts)
  const h2Matches = cleanBody.match(/^#{2,3}\s+.+$/gm) || [];
  const qHeadings = h2Matches.filter((h) => h.includes('?')).length;
  let headStatus = 'bad';
  let headPts = 0;
  if (h2Matches.length >= 2 && qHeadings >= 1) { headPts = 20; headStatus = 'good'; }
  else if (h2Matches.length >= 1) {
    headPts = 10; headStatus = 'warn';
    fixes.push({ level: 'warn', text: 'Add 2+ H2/H3 headings phrased as real buyer questions (ending in "?") for AEO extraction.' });
  } else {
    fixes.push({ level: 'bad', text: 'No Markdown H2/H3 headings detected. Break content into scannable question headings.' });
  }
  score += headPts;

  // 3. Fact & number density (20 pts)
  const numHits = (cleanBody.match(/\b\d+(?:[.,]\d+)?%?\b|\$\d+/g) || []).length;
  let factStatus = 'bad';
  let factPts = 0;
  if (numHits >= 4) { factPts = 20; factStatus = 'good'; }
  else if (numHits >= 2) {
    factPts = 12; factStatus = 'warn';
    fixes.push({ level: 'warn', text: `Only ${numHits} numbers/specs found. Add pricing, timelines, limits, or dated test data for GEO citation value.` });
  } else {
    fixes.push({ level: 'bad', text: 'Very low fact density (0–1 concrete numbers). LLMs cite verifiable prices, specs, and thresholds—not adjectives.' });
  }
  score += factPts;

  // 4. Lists / Tables extractability (15 pts)
  const hasList = /(^|\n)\s*([-*]|\d+\.)\s+/m.test(cleanBody);
  const hasTable = /\|.+\|\n\|[\s:-]+\|/m.test(cleanBody);
  let structStatus = 'bad';
  let structPts = 0;
  if (hasList && hasTable) { structPts = 15; structStatus = 'good'; }
  else if (hasList || hasTable) {
    structPts = 11; structStatus = 'good';
  } else {
    fixes.push({ level: 'warn', text: 'Add a bullet list, numbered steps, or comparison table so snippets and AI answers can extract facts cleanly.' });
  }
  score += structPts;

  // 5. Fluff / hype penalty vs balance (15 pts)
  const fluffHits = FLUFF_WORDS.filter((f) => lower.includes(f));
  const hasTradeoff = /(not ideal|best for|who this is not|compared with|limitation|trade-off|unlike|instead of)/i.test(lower);
  let balPts = 15 - Math.min(12, fluffHits.length * 4);
  if (!hasTradeoff) {
    balPts = Math.max(0, balPts - 4);
    fixes.push({ level: 'warn', text: 'Add a balanced trade-off ("Best for…" / "Not ideal if…"). Neutral reference text earns more trust and citations.' });
  }
  if (fluffHits.length > 0) {
    fixes.push({ level: 'bad', text: `Remove empty marketing fluff: ${fluffHits.slice(0, 4).map((f) => `"${f}"`).join(', ')}.` });
  }
  const balStatus = balPts >= 12 ? 'good' : balPts >= 7 ? 'warn' : 'bad';
  score += balPts;

  // 6. Paragraph length & skim readability (10 pts)
  const longParas = paragraphs.filter((p) => !p.startsWith('#') && !p.startsWith('-') && p.split(/\s+/).length > 75).length;
  let readPts = 10;
  let readStatus = 'good';
  if (longParas >= 2) { readPts = 2; readStatus = 'bad'; fixes.push({ level: 'bad', text: `${longParas} dense wall-of-text paragraphs (>75w). Split into 1–3 crisp sentences.` }); }
  else if (longParas === 1) { readPts = 6; readStatus = 'warn'; fixes.push({ level: 'warn', text: 'Split your longest paragraph (>75w) into 1–3 short sentences.' }); }
  score += readPts;

  score = Math.max(0, Math.min(100, Math.round(score)));
  if (fixes.length === 0) {
    fixes.push({ level: 'good', text: 'High citation readiness: direct answer opening, concrete numbers, clear structure, and balanced trade-offs.' });
  }

  return {
    score,
    verdict: score >= 80 ? 'Citation-Ready' : score >= 52 ? 'Needs Polish' : 'Low Extractability',
    vClass: score >= 80 ? 'good' : score >= 52 ? 'warn' : 'bad',
    metrics: [
      { name: 'Answer-First Intro', val: `${firstWords}w`, status: openStatus, pts: openPts, max: 20 },
      { name: 'Question Headings', val: `${qHeadings} of ${h2Matches.length} H2/H3`, status: headStatus, pts: headPts, max: 20 },
      { name: 'Fact / Number Hits', val: `${numHits} concrete`, status: factStatus, pts: factPts, max: 20 },
      { name: 'Lists / Tables', val: hasTable ? 'Table + List' : hasList ? 'List found' : 'None', status: structStatus, pts: structPts, max: 15 },
      { name: 'Fluff / Balance', val: `${fluffHits.length} fluff · ${hasTradeoff ? 'Balanced' : 'One-sided'}`, status: balStatus, pts: balPts, max: 15 },
      { name: 'Paragraph Density', val: `${words}w total`, status: readStatus, pts: readPts, max: 10 }
    ],
    fixes
  };
}

function renderGeoScore() {
  const res = evaluateGeo(document.getElementById('geo-title').value, document.getElementById('geo-body').value);
  document.getElementById('geo-score-total').textContent = String(res.score);
  const verdict = document.getElementById('geo-verdict');
  verdict.textContent = res.verdict;
  verdict.className = `verdict-tag ${res.vClass}`;

  const ring = document.getElementById('geo-score-bar');
  const circumference = 314.16;
  const offset = circumference - (res.score / 100) * circumference;
  ring.setAttribute('stroke-dashoffset', String(offset.toFixed(2)));
  ring.style.stroke = res.vClass === 'good' ? 'var(--good)' : res.vClass === 'warn' ? 'var(--warn)' : 'var(--bad)';

  document.getElementById('geo-metrics').innerHTML = res.metrics.map((m) => {
    const pct = Math.max(0, Math.min(100, Math.round((m.pts / m.max) * 100)));
    return `
      <div class="pillar-item">
        <div class="pillar-top">
          <span class="metric-name">${m.name}</span>
          <span class="pillar-pts ${m.status}">${m.pts}/${m.max}</span>
        </div>
        <div class="mini-track"><div class="mini-fill ${m.status}" style="width:${pct}%"></div></div>
        <div class="metric-val">${m.val}</div>
      </div>
    `;
  }).join('');
  document.getElementById('geo-fixes').innerHTML = res.fixes.map((f) => `<li class="${f.level}">${f.text}</li>`).join('');
}

document.getElementById('geo-title').addEventListener('input', renderGeoScore);
document.getElementById('geo-body').addEventListener('input', renderGeoScore);
document.getElementById('btn-score-weak').addEventListener('click', () => {
  document.getElementById('geo-title').value = WEAK_GEO.title;
  document.getElementById('geo-body').value = WEAK_GEO.body;
  renderGeoScore();
});
document.getElementById('btn-score-strong').addEventListener('click', () => {
  document.getElementById('geo-title').value = STRONG_GEO.title;
  document.getElementById('geo-body').value = STRONG_GEO.body;
  renderGeoScore();
});

/* ---------- TAB 2: AI Crawler robots.txt Builder ---------- */
const BOT_GROUPS = [
  {
    title: 'AI Search & Citation Crawlers (Recommended: Allow)',
    bots: [
      { id: 'Googlebot', desc: 'Google Search + AI Overviews & AI Mode', policy: 'allow' },
      { id: 'OAI-SearchBot', desc: 'OpenAI ChatGPT Search index & citations', policy: 'allow' },
      { id: 'Claude-SearchBot', desc: 'Anthropic AI search & citations', policy: 'allow' },
      { id: 'PerplexityBot', desc: 'Perplexity citation index & retrieval', policy: 'allow' }
    ]
  },
  {
    title: 'Live User-Fetch Assistants',
    bots: [
      { id: 'ChatGPT-User', desc: 'OpenAI fetch when a user shares a link', policy: 'allow' },
      { id: 'Claude-User', desc: 'Anthropic user fetch (honors robots.txt)', policy: 'allow' }
    ]
  },
  {
    title: 'Model Training Crawlers & Control Tokens',
    bots: [
      { id: 'GPTBot', desc: 'OpenAI potential training crawl', policy: 'disallow' },
      { id: 'ClaudeBot', desc: 'Anthropic potential training crawl', policy: 'disallow' },
      { id: 'Google-Extended', desc: 'Gemini training token (does not hurt Search)', policy: 'disallow' },
      { id: 'Applebot-Extended', desc: 'Apple foundation training token', policy: 'disallow' },
      { id: 'meta-externalagent', desc: 'Meta AI web crawler', policy: 'disallow' },
      { id: 'CCBot', desc: 'Common Crawl dataset crawler', policy: 'disallow' },
      { id: 'Bytespider', desc: 'ByteDance crawler', policy: 'disallow' }
    ]
  }
];

function renderBotControls() {
  const container = document.getElementById('bots-container');
  container.innerHTML = '';
  BOT_GROUPS.forEach((group, gIdx) => {
    const wrap = document.createElement('div');
    const h = document.createElement('div');
    h.className = 'bot-group-title';
    h.textContent = group.title;
    wrap.appendChild(h);

    group.bots.forEach((bot, bIdx) => {
      const row = document.createElement('div');
      row.className = 'bot-row';
      const info = document.createElement('div');
      info.className = 'bot-info';
      info.innerHTML = `<div class="bot-name">${bot.id}</div><div class="bot-desc">${bot.desc}</div>`;
      const sel = document.createElement('select');
      sel.className = 'bot-select';
      sel.id = `bot-sel-${gIdx}-${bIdx}`;
      sel.innerHTML = `<option value="allow"${bot.policy === 'allow' ? ' selected' : ''}>Allow</option><option value="disallow"${bot.policy === 'disallow' ? ' selected' : ''}>Disallow</option><option value="omit"${bot.policy === 'omit' ? ' selected' : ''}>Omit</option>`;
      sel.addEventListener('change', () => { bot.policy = sel.value; renderRobotsOutput(); });
      row.append(info, sel);
      wrap.appendChild(row);
    });
    container.appendChild(wrap);
  });
}

function renderRobotsOutput() {
  const sitemap = document.getElementById('robots-sitemap').value.trim();
  const lines = ['# Generated by CitePilot (Late-2026 AI Crawler Policy)', ''];
  BOT_GROUPS.forEach((group) => {
    const active = group.bots.filter((b) => b.policy !== 'omit');
    if (active.length === 0) return;
    lines.push(`# ${group.title.replace(/\s*\(.+\)/, '')}`);
    active.forEach((b) => {
      lines.push(`User-agent: ${b.id}`);
      lines.push(b.policy === 'allow' ? 'Allow: /' : 'Disallow: /');
      lines.push('');
    });
  });
  lines.push('# General fallback');
  lines.push('User-agent: *');
  lines.push('Allow: /');
  lines.push('Disallow: /admin/');
  lines.push('Disallow: /api/private/');
  if (sitemap) {
    lines.push('');
    lines.push(`Sitemap: ${sitemap}`);
  }
  document.getElementById('robots-output').textContent = lines.join('\n');
}

document.querySelectorAll('[data-rpreset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-rpreset]').forEach((b) => b.classList.toggle('active', b === btn));
    const mode = btn.dataset.rpreset;
    BOT_GROUPS.forEach((g, gi) => {
      g.bots.forEach((b) => {
        if (mode === 'open') b.policy = gi === 0 || gi === 1 ? 'allow' : 'omit';
        else if (mode === 'strict') b.policy = b.id === 'Googlebot' || b.id === 'OAI-SearchBot' || b.id === 'PerplexityBot' || b.id === 'Claude-SearchBot' ? 'allow' : 'disallow';
        else b.policy = gi < 2 ? 'allow' : 'disallow';
      });
    });
    renderBotControls();
    renderRobotsOutput();
  });
});

document.getElementById('robots-sitemap').addEventListener('input', renderRobotsOutput);
document.getElementById('btn-copy-robots').addEventListener('click', () => copyText(document.getElementById('robots-output').textContent, 'Copied robots.txt'));
document.getElementById('btn-download-robots').addEventListener('click', () => { downloadFile('robots.txt', document.getElementById('robots-output').textContent, 'text/plain;charset=utf-8'); showToast('Downloaded robots.txt'); });

/* ---------- TAB 3: llms.txt Builder ---------- */
const llmsState = {
  core: [
    { title: 'Homepage', url: 'https://acmeanalytics.com/', note: 'Product overview, key use cases, and core features' },
    { title: 'Pricing', url: 'https://acmeanalytics.com/pricing', note: 'Transparent monthly tiers starting at $9/month' },
    { title: 'Documentation', url: 'https://acmeanalytics.com/docs', note: '1 KB script install, goals setup, and API reference' }
  ],
  opt: [
    { title: 'Privacy Policy', url: 'https://acmeanalytics.com/privacy', note: 'EU hosting and zero-cookie data handling summary' }
  ]
};

function renderLinkEditor(containerId, listKey) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';
  llmsState[listKey].forEach((item, idx) => {
    const box = document.createElement('div');
    box.className = 'link-item';
    const row = document.createElement('div');
    row.className = 'link-item-row';

    const tIn = document.createElement('input');
    tIn.type = 'text'; tIn.placeholder = 'Link title'; tIn.value = item.title;
    tIn.addEventListener('input', () => { item.title = tIn.value; renderLlmsOutput(); });

    const uIn = document.createElement('input');
    uIn.type = 'text'; uIn.placeholder = 'https://...'; uIn.value = item.url;
    uIn.addEventListener('input', () => { item.url = uIn.value; renderLlmsOutput(); });

    const del = document.createElement('button');
    del.type = 'button'; del.className = 'text-btn danger'; del.textContent = 'Remove';
    del.addEventListener('click', () => { llmsState[listKey].splice(idx, 1); renderLinkEditor(containerId, listKey); renderLlmsOutput(); });

    row.append(tIn, uIn, del);
    const nIn = document.createElement('input');
    nIn.type = 'text'; nIn.placeholder = 'Short factual description (optional)'; nIn.value = item.note;
    nIn.addEventListener('input', () => { item.note = nIn.value; renderLlmsOutput(); });
    box.append(row, nIn);
    el.appendChild(box);
  });
}

function renderLlmsOutput() {
  const name = document.getElementById('llms-name').value.trim() || 'Your Site Name';
  const summary = document.getElementById('llms-summary').value.trim();
  const context = document.getElementById('llms-context').value.trim();
  const lines = [`# ${name}`];
  if (summary) lines.push('', `> ${summary}`);
  if (context) lines.push('', context);

  const fmtList = (arr) => arr.filter((i) => i.title.trim() && i.url.trim()).map((i) => `- [${i.title.trim()}](${i.url.trim()})${i.note.trim() ? ': ' + i.note.trim() : ''}`);
  const coreLines = fmtList(llmsState.core);
  if (coreLines.length) lines.push('', '## Core Pages', ...coreLines);
  const optLines = fmtList(llmsState.opt);
  if (optLines.length) lines.push('', '## Optional', ...optLines);

  document.getElementById('llms-output').textContent = lines.join('\n') + '\n';
}

document.getElementById('btn-add-core-link').addEventListener('click', () => { llmsState.core.push({ title: '', url: 'https://', note: '' }); renderLinkEditor('llms-core-links', 'core'); });
document.getElementById('btn-add-opt-link').addEventListener('click', () => { llmsState.opt.push({ title: '', url: 'https://', note: '' }); renderLinkEditor('llms-opt-links', 'opt'); });
['llms-name', 'llms-summary', 'llms-context'].forEach((id) => document.getElementById(id).addEventListener('input', renderLlmsOutput));
document.getElementById('btn-copy-llms').addEventListener('click', () => copyText(document.getElementById('llms-output').textContent, 'Copied llms.txt'));
document.getElementById('btn-download-llms').addEventListener('click', () => { downloadFile('llms.txt', document.getElementById('llms-output').textContent, 'text/markdown;charset=utf-8'); showToast('Downloaded llms.txt'); });

/* ---------- TAB 4: JSON-LD Schema Generator ---------- */
let activeSchemaType = 'faq';
const schemaState = {
  faq: [
    { q: 'How long does setup take?', a: 'Setup takes under 5 minutes by pasting one script tag into your site header.' },
    { q: 'Do I need a cookie banner?', a: 'No. Because no personal cookies are stored, most teams do not need a consent banner for basic analytics.' }
  ],
  org: { name: 'Acme Analytics', url: 'https://acmeanalytics.com', logo: 'https://acmeanalytics.com/logo.png', desc: 'Privacy-first web analytics for SaaS teams and solo founders.', sameAs: 'https://x.com/example, https://github.com/example' },
  app: { name: 'Acme Analytics', url: 'https://acmeanalytics.com', category: 'BusinessApplication', os: 'Web', price: '9', currency: 'USD', desc: 'Lightweight 1 KB web analytics dashboard with public pricing and API export.' }
};

function renderSchemaForm() {
  const area = document.getElementById('schema-form-area');
  area.innerHTML = '';

  if (activeSchemaType === 'faq') {
    const list = document.createElement('div');
    list.className = 'links-list';
    schemaState.faq.forEach((pair, idx) => {
      const box = document.createElement('div');
      box.className = 'faq-editor-item';
      const top = document.createElement('div');
      top.style.display = 'flex'; top.style.justifyContent = 'space-between'; top.style.alignItems = 'center';
      top.innerHTML = `<span class="mono-label">Question ${idx + 1}</span>`;
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'text-btn danger'; rm.textContent = 'Remove';
      rm.addEventListener('click', () => { schemaState.faq.splice(idx, 1); renderSchemaForm(); renderSchemaOutput(); });
      top.appendChild(rm);

      const qIn = document.createElement('input');
      qIn.type = 'text'; qIn.placeholder = 'Question'; qIn.value = pair.q;
      qIn.addEventListener('input', () => { pair.q = qIn.value; renderSchemaOutput(); });

      const aIn = document.createElement('textarea');
      aIn.rows = 2; aIn.placeholder = 'Direct, factual answer matching visible page text'; aIn.value = pair.a;
      aIn.addEventListener('input', () => { pair.a = aIn.value; renderSchemaOutput(); });

      box.append(top, qIn, aIn);
      list.appendChild(box);
    });
    const addBtn = document.createElement('button');
    addBtn.type = 'button'; addBtn.className = 'btn btn-secondary btn-sm'; addBtn.style.marginTop = '10px';
    addBtn.textContent = '+ Add FAQ Item';
    addBtn.addEventListener('click', () => { schemaState.faq.push({ q: '', a: '' }); renderSchemaForm(); });
    area.append(list, addBtn);
  } else if (activeSchemaType === 'org') {
    area.innerHTML = `
      <div class="form-grid single-col">
        <div class="field"><label for="org-name">Brand Name</label><input id="org-name" type="text" value="${schemaState.org.name}" /></div>
        <div class="field"><label for="org-url">Website URL</label><input id="org-url" type="text" value="${schemaState.org.url}" /></div>
        <div class="field"><label for="org-logo">Logo URL</label><input id="org-logo" type="text" value="${schemaState.org.logo}" /></div>
        <div class="field"><label for="org-desc">One-line Description</label><input id="org-desc" type="text" value="${schemaState.org.desc}" /></div>
        <div class="field"><label for="org-same">Verified Profiles (comma-separated URLs)</label><input id="org-same" type="text" value="${schemaState.org.sameAs}" /></div>
      </div>`;
    ['org-name:name', 'org-url:url', 'org-logo:logo', 'org-desc:desc', 'org-same:sameAs'].forEach((m) => {
      const [id, key] = m.split(':');
      document.getElementById(id).addEventListener('input', (e) => { schemaState.org[key] = e.target.value; renderSchemaOutput(); });
    });
  } else {
    area.innerHTML = `
      <div class="form-grid">
        <div class="field field-full"><label for="app-name">Product Name</label><input id="app-name" type="text" value="${schemaState.app.name}" /></div>
        <div class="field field-full"><label for="app-url">Product URL</label><input id="app-url" type="text" value="${schemaState.app.url}" /></div>
        <div class="field"><label for="app-cat">Category</label><input id="app-cat" type="text" value="${schemaState.app.category}" /></div>
        <div class="field"><label for="app-os">Operating System</label><input id="app-os" type="text" value="${schemaState.app.os}" /></div>
        <div class="field"><label for="app-price">Starting Price</label><input id="app-price" type="text" value="${schemaState.app.price}" /></div>
        <div class="field"><label for="app-cur">Currency</label><input id="app-cur" type="text" value="${schemaState.app.currency}" /></div>
        <div class="field field-full"><label for="app-desc">Description</label><textarea id="app-desc" rows="2">${schemaState.app.desc}</textarea></div>
      </div>`;
    ['app-name:name', 'app-url:url', 'app-cat:category', 'app-os:os', 'app-price:price', 'app-cur:currency', 'app-desc:desc'].forEach((m) => {
      const [id, key] = m.split(':');
      document.getElementById(id).addEventListener('input', (e) => { schemaState.app[key] = e.target.value; renderSchemaOutput(); });
    });
  }
}

function renderSchemaOutput() {
  let obj;
  if (activeSchemaType === 'faq') {
    obj = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: schemaState.faq.filter((i) => i.q.trim() && i.a.trim()).map((i) => ({
        '@type': 'Question',
        name: i.q.trim(),
        acceptedAnswer: { '@type': 'Answer', text: i.a.trim() }
      }))
    };
  } else if (activeSchemaType === 'org') {
    const profiles = schemaState.org.sameAs.split(',').map((s) => s.trim()).filter(Boolean);
    obj = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: schemaState.org.name.trim(),
      url: schemaState.org.url.trim(),
      logo: schemaState.org.logo.trim(),
      description: schemaState.org.desc.trim(),
      ...(profiles.length ? { sameAs: profiles } : {})
    };
  } else {
    obj = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: schemaState.app.name.trim(),
      url: schemaState.app.url.trim(),
      applicationCategory: schemaState.app.category.trim(),
      operatingSystem: schemaState.app.os.trim(),
      description: schemaState.app.desc.trim(),
      offers: {
        '@type': 'Offer',
        price: schemaState.app.price.trim() || '0',
        priceCurrency: schemaState.app.currency.trim() || 'USD'
      }
    };
  }
  const snippet = `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
  document.getElementById('schema-output').textContent = snippet;
}

document.querySelectorAll('[data-stype]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeSchemaType = btn.dataset.stype;
    document.querySelectorAll('[data-stype]').forEach((b) => b.classList.toggle('active', b === btn));
    renderSchemaForm();
    renderSchemaOutput();
  });
});
document.getElementById('btn-copy-schema').addEventListener('click', () => copyText(document.getElementById('schema-output').textContent, 'Copied JSON-LD snippet'));
document.getElementById('btn-download-schema').addEventListener('click', () => { downloadFile(`${activeSchemaType}-schema.html`, document.getElementById('schema-output').textContent + '\n', 'text/html;charset=utf-8'); showToast(`Downloaded ${activeSchemaType}-schema.html`); });

/* Initial renders */
renderGeoScore();
renderBotControls();
renderRobotsOutput();
renderLinkEditor('llms-core-links', 'core');
renderLinkEditor('llms-opt-links', 'opt');
renderLlmsOutput();
renderSchemaForm();
renderSchemaOutput();
