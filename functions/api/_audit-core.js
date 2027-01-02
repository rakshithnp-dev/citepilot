/**
 * CitePilot Shared Live Audit Core (Zero-Dep, Runtime-Agnostic ES Module)
 * Runs identically on Cloudflare Pages Functions, AWS Lambda (Node 22), and local Node 22.
 * Includes strict SSRF protection, 22-bot robots.txt check, /llms.txt check, and
 * our deterministic AEO/GEO + Personal AI Agent Readiness scoring rubric.
 */

export const AI_BOTS = [
  { token: 'Googlebot', role: 'Google Search + AI Overviews / Gemini', recommended: 'Allow' },
  { token: 'Bingbot', role: 'Microsoft Copilot & Bing Retrieval', recommended: 'Allow' },
  { token: 'OAI-SearchBot', role: 'ChatGPT Search Citations', recommended: 'Allow' },
  { token: 'ChatGPT-User', role: 'ChatGPT Live User Fetch', recommended: 'Allow' },
  { token: 'Claude-SearchBot', role: 'Claude Search Citations', recommended: 'Allow' },
  { token: 'Claude-User', role: 'Anthropic Live User Fetch', recommended: 'Allow' },
  { token: 'PerplexityBot', role: 'Perplexity Citations', recommended: 'Allow' },
  { token: 'MistralAI-Index', role: 'Mistral Search Citations (official)', recommended: 'Allow' },
  { token: 'MistralAI-User', role: 'Mistral Le Chat Live Fetch (official)', recommended: 'Allow' },
  { token: 'xAI-SearchBot', role: 'xAI / Grok Search Crawler (separate from Grok Bot)', recommended: 'Info' },
  { token: 'meta-externalfetcher', role: 'Meta User-Triggered Fetch (may bypass robots.txt)', recommended: 'Info' },
  { token: 'Google-Agent', role: 'Google User-Triggered Agent (ignores robots.txt)', recommended: 'Info' },
  { token: 'GPTBot', role: 'ChatGPT / Model Training Crawl', recommended: 'Policy' },
  { token: 'ClaudeBot', role: 'Anthropic Training Crawl', recommended: 'Policy' },
  { token: 'MistralAI-Training', role: 'Mistral AI Training Crawl (official)', recommended: 'Policy' },
  { token: 'cohere-training-data-crawler', role: 'Cohere Training Crawl (official)', recommended: 'Policy' },
  { token: 'DeepSeekBot', role: 'DeepSeek Crawler (Reported — no official docs)', recommended: 'Policy' },
  { token: 'Google-Extended', role: 'Gemini Training Token', recommended: 'Policy' },
  { token: 'Applebot-Extended', role: 'Apple Training Token', recommended: 'Policy' },
  { token: 'meta-externalagent', role: 'Meta AI Training Crawler', recommended: 'Policy' },
  { token: 'CCBot', role: 'Common Crawl Dataset', recommended: 'Policy' },
  { token: 'Bytespider', role: 'ByteDance / Doubao Crawler', recommended: 'Policy' },
];

export const PERSONAL_AGENTS = [
  {
    name: 'Meta Muse',
    maker: 'Meta',
    token: 'muse-',
    tokenStatus: 'Reported',
    signed: 'Not documented',
    ipRanges: 'No',
    control: 'Cloudflare verified bot / plain HTML + Stripe Link checkout',
  },
  {
    name: 'ChatGPT Dots',
    maker: 'ChatGPT',
    token: 'None (standard Chrome)',
    tokenStatus: 'None',
    signed: 'Signature-Agent: "https://chatgpt.com"',
    ipRanges: 'No',
    control: 'RFC 9421 Web Bot Auth / Cloudflare detection ID 129220581',
  },
  {
    name: 'Grok Bot',
    maker: 'xAI',
    token: 'GrokAgent',
    tokenStatus: 'Reported',
    signed: 'Yes (per Cloudflare Radar)',
    ipRanges: 'Account team only',
    control: 'Verified bot rules (distinct from GrokBot / xAI-SearchBot)',
  },
  {
    name: 'Google-Agent',
    maker: 'Google',
    token: 'Google-Agent',
    tokenStatus: 'Official',
    signed: 'Not documented',
    ipRanges: 'Yes (user-triggered-agents.json)',
    control: 'Verify IP list; ignores robots.txt for user actions',
  },
  {
    name: 'Instinct',
    maker: 'Spear Street',
    token: 'None documented',
    tokenStatus: 'None',
    signed: 'None documented',
    ipRanges: 'No',
    control: 'Cannot be allowlisted by name — rely on plain HTML, zero browse CAPTCHA & rate limits',
  },
  {
    name: 'Hark Agent',
    maker: 'Hark Labs',
    token: 'HarkBot/1.0',
    tokenStatus: 'Official',
    signed: 'Ed25519 Web Bot Auth',
    ipRanges: 'Yes (harkbot.json)',
    control: 'Verify RFC 9421 signature or published IP JSON',
  },
];

const FLUFF_PHRASES = [
  'fast-paced digital landscape',
  "in today's world",
  'best-in-class',
  'seamless',
  'revolutionary',
  'cutting-edge',
  'unmatched value',
  'game-changer',
  'unlock your full potential',
  'next level',
  'effortlessly',
];

const MAX_HTML_BYTES = 3_500_000;
const MAX_SCAN_CHARS = 450_000;
const MAX_META_BYTES = 100_000;
const MAX_REDIRECTS = 4;

export function normalizeTargetUrl(raw) {
  let s = String(raw || '').trim();
  if (!s) throw new Error('Please enter a website URL (e.g. https://stripe.com).');
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u;
  try {
    u = new URL(s);
  } catch {
    throw new Error('Invalid URL format. Example: https://example.com');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') {
    throw new Error('Only http:// and https:// URLs are allowed.');
  }
  if (u.port && u.port !== '80' && u.port !== '443') {
    throw new Error('Only standard web ports (80 / 443) are allowed.');
  }
  u.username = '';
  u.password = '';
  u.hash = '';
  return u;
}

function isPrivateIpv4(host) {
  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const [a, b, c, d] = m.slice(1).map(Number);
  if ([a, b, c, d].some((n) => n < 0 || n > 255)) return true;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

export function assertSafePublicUrl(u) {
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || !host.includes('.')) {
    if (host !== 'localhost') throw new Error('Enter a valid public domain name (e.g. example.com).');
  }
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.arpa') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('Private or internal hostnames cannot be audited.');
  }
  if (isPrivateIpv4(host)) {
    throw new Error('Private IP addresses cannot be audited.');
  }
  if (host.includes(':')) {
    // Reject loopback, link-local, unique-local, and IPv4-mapped IPv6 literals
    if (
      host === '::1' ||
      host === '::' ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80') ||
      host.includes('::ffff:')
    ) {
      throw new Error('Private IPv6 addresses cannot be audited.');
    }
  }
}

async function readBodyCapped(res, maxBytes) {
  if (!res.body || typeof res.body.getReader !== 'function') {
    const t = await res.text();
    return t.slice(0, maxBytes);
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { value, done } = await reader.read();
      if (done) break;
      const keep = Math.min(value.byteLength, maxBytes - total);
      chunks.push(keep === value.byteLength ? value : value.slice(0, keep));
      total += keep;
      if (total >= maxBytes) {
        await reader.cancel().catch(() => {});
        break;
      }
    }
  } finally {
    reader.releaseLock?.();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const ch of chunks) {
    merged.set(ch, offset);
    offset += ch.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged);
}

async function safeFetchText(rawUrl, { timeoutMs = 8500, maxBytes = MAX_HTML_BYTES } = {}) {
  let current = normalizeTargetUrl(rawUrl);
  assertSafePublicUrl(current);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const res = await fetch(current.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'CitePilotAuditBot/1.0 (+https://rakshithnp-dev.github.io/citepilot/)',
          Accept: 'text/html,text/plain,application/xhtml+xml;q=0.9,*/*;q=0.1',
          'Accept-Language': 'en-US,en;q=0.8',
        },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return { ok: false, status: res.status, url: current.toString(), text: '', error: 'Redirect missing Location header' };
        current = normalizeTargetUrl(new URL(loc, current).toString());
        assertSafePublicUrl(current);
        continue;
      }
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const text = await readBodyCapped(res, maxBytes);
      return { ok: res.ok, status: res.status, url: current.toString(), contentType, text };
    }
    return { ok: false, status: 0, url: current.toString(), text: '', error: 'Too many redirects' };
  } catch (err) {
    const msg = err?.name === 'AbortError' ? 'Request timed out (site took too long to respond).' : (err?.message || 'Fetch failed');
    return { ok: false, status: 0, url: current.toString(), text: '', error: msg };
  } finally {
    clearTimeout(timer);
  }
}

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&middot;/gi, '·')
    .replace(/&nbsp;/gi, ' ');
}

function extractTag(html, re) {
  const m = html.match(re);
  return m ? decodeEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
}

function extractAll(html, re, max = 20) {
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null && out.length < max) {
    const txt = decodeEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (txt) out.push(txt);
  }
  return out;
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&mdash;/gi, '—')
    .replace(/&middot;/gi, '·')
    .replace(/\s+/g, ' ')
    .trim();
}

function collectSchemaTypes(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectSchemaTypes(item, out);
    return out;
  }
  const t = node['@type'];
  if (typeof t === 'string') out.add(t);
  else if (Array.isArray(t)) t.forEach((x) => { if (typeof x === 'string') out.add(x); });
  if (Array.isArray(node['@graph'])) collectSchemaTypes(node['@graph'], out);
  if (node.offers) { out.add('Offer'); collectSchemaTypes(node.offers, out); }
  if (node.potentialAction) out.add('PotentialAction');
  if (node.contactPoint) out.add('ContactPoint');
  return out;
}

function parseJsonLdBlocks(html) {
  const blocks = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  let safety = 0;
  while ((m = re.exec(html)) !== null && safety++ < 25) {
    try {
      const parsed = JSON.parse(m[1].trim());
      blocks.push({
        valid: true,
        type: parsed['@type'] || (Array.isArray(parsed['@graph']) ? '@graph' : 'Unknown'),
        nestedTypes: [...collectSchemaTypes(parsed)],
      });
    } catch {
      blocks.push({ valid: false, type: 'Invalid JSON', nestedTypes: [] });
    }
  }
  return blocks;
}

export function parseRobotsPolicy(robotsTxt, token) {
  if (!robotsTxt) return 'No robots.txt (Implicit Allow)';
  const lines = robotsTxt.split(/\r?\n/);
  const groups = [];
  let cur = null;
  for (const raw of lines) {
    const line = raw.split('#')[0].trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === 'user-agent') {
      if (!cur || cur.rules.length > 0) {
        cur = { agents: [val.toLowerCase()], rules: [] };
        groups.push(cur);
      } else {
        cur.agents.push(val.toLowerCase());
      }
    } else if (cur && (key === 'allow' || key === 'disallow')) {
      cur.rules.push({ key, val });
    }
  }
  const exact = groups.find((g) => g.agents.includes(token.toLowerCase()));
  const target = exact || groups.find((g) => g.agents.includes('*'));
  if (!target) return 'Allowed (no rule)';
  const blocksRoot = target.rules.some((r) => r.key === 'disallow' && (r.val === '/' || r.val === '/*'));
  const allowsRoot = target.rules.some((r) => r.key === 'allow' && r.val === '/');
  if (blocksRoot && !allowsRoot) return exact ? 'Disallowed (explicit)' : 'Disallowed (wildcard *)';
  return exact ? 'Allowed (explicit)' : 'Allowed (wildcard *)';
}

function stripHeavyNonSemantic(rawHtml) {
  return String(rawHtml || '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (full, attrs) =>
      /application\/ld\+json/i.test(attrs) ? full : ' '
    );
}

export function auditHtml(url, rawHtml, statusCode = 200) {
  const cleaned = stripHeavyNonSemantic(rawHtml);
  const html = cleaned.slice(0, MAX_SCAN_CHARS);
  const title = extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDesc = extractTag(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
    || extractTag(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const canonical = extractTag(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
  const robotsMeta = extractTag(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const hasOgTitle = /<meta[^>]+property=["']og:title["']/i.test(html);
  const h1s = extractAll(html, /<h1[^>]*>([\s\S]*?)<\/h1>/gi, 8);
  const h2s = extractAll(html, /<h2[^>]*>([\s\S]*?)<\/h2>/gi, 20);
  const h3s = extractAll(html, /<h3[^>]*>([\s\S]*?)<\/h3>/gi, 20);
  const questionHeadings = [...h2s, ...h3s].filter((h) => h.includes('?')).length;
  const jsonLdBlocks = parseJsonLdBlocks(cleaned);
  const validJsonLd = jsonLdBlocks.filter((b) => b.valid);
  const invalidJsonLd = jsonLdBlocks.filter((b) => !b.valid);
  const tableCount = (html.match(/<table\b/gi) || []).length;
  const listCount = (html.match(/<(ul|ol)\b/gi) || []).length;
  const detailsCount = (html.match(/<details\b/gi) || []).length;
  const imgTotal = (html.match(/<img\b/gi) || []).length;
  const imgWithAlt = (html.match(/<img\b[^>]*alt=["'][^"']+["']/gi) || []).length;
  const cleanText = stripHtml(html);
  const words = cleanText ? cleanText.split(/\s+/).length : 0;
  const numberHits = (cleanText.match(/\b\d+(?:[.,]\d+)?%?\b|\$\d+/g) || []).length;
  const lower = cleanText.toLowerCase();
  const fluffFound = FLUFF_PHRASES.filter((p) => lower.includes(p));
  const hasDateSignal = /(last updated|updated\s+\w+\s+\d{4}|202[567])/i.test(cleanText);
  const hasTradeoff = /(not ideal|best for|compared with|limitation|trade-off|instead of|not permitted|not required)/i.test(lower);
  const isNoindex = /noindex/i.test(robotsMeta);

  const blockers = [];
  let crawlPts = 0;
  if (statusCode >= 200 && statusCode < 300 && !isNoindex) crawlPts += 8;
  else blockers.push({ sev: 'high', tag: 'CRAWL', text: 'Page returned non-200 status or contains a noindex directive.' });
  if (title.length >= 20 && title.length <= 68) crawlPts += 4;
  else blockers.push({ sev: 'med', tag: 'META', text: `Optimize <title> length (currently ${title.length} chars; target 30–60).` });
  if (metaDesc.length >= 80 && metaDesc.length <= 165) crawlPts += 4;
  else blockers.push({ sev: 'med', tag: 'META', text: `Add or tighten meta description (currently ${metaDesc.length} chars; target 120–155).` });
  if (h1s.length === 1) crawlPts += 2;
  else blockers.push({ sev: 'low', tag: 'HTML', text: `Use exactly one <h1> per page (found ${h1s.length}).` });
  if (hasViewport && hasOgTitle) crawlPts += 2;
  else blockers.push({ sev: 'low', tag: 'META', text: 'Add mobile viewport and Open Graph title metadata.' });

  let aeoPts = 0;
  if (h2s.length >= 2) aeoPts += 8;
  else blockers.push({ sev: 'high', tag: 'AEO', text: `Add structured <h2> subheadings (found ${h2s.length}).` });
  if (questionHeadings >= 1 || detailsCount >= 2) aeoPts += 7;
  else blockers.push({ sev: 'med', tag: 'AEO', text: 'Add question-style headings (<h2>/<h3> with "?") or FAQ <details> blocks.' });
  if (tableCount >= 1) aeoPts += 5;
  else blockers.push({ sev: 'med', tag: 'AEO', text: 'Add at least one HTML <table> for pricing, specs, or comparisons.' });
  if (listCount >= 1) aeoPts += 5;
  else blockers.push({ sev: 'low', tag: 'AEO', text: 'Add concise bullet or numbered lists for step extraction.' });

  let geoPts = 0;
  if (words >= 250) geoPts += 8;
  else if (words >= 120) geoPts += 5;
  else blockers.push({ sev: 'high', tag: 'HTML', text: `Thin initial HTML (${words} words) — key copy may require client-side JS.` });
  if (numberHits >= 8) geoPts += 7;
  else if (numberHits >= 3) geoPts += 4;
  else blockers.push({ sev: 'med', tag: 'GEO', text: 'Add concrete numbers (pricing, limits, response times, specs).' });
  if (hasDateSignal) geoPts += 5;
  else blockers.push({ sev: 'low', tag: 'GEO', text: 'Add a visible "Last updated" or current year reference.' });
  if (hasTradeoff) geoPts += 5;
  else blockers.push({ sev: 'low', tag: 'GEO', text: 'Add "Best for / Not ideal for" trade-offs for balanced citation trust.' });

  let entityPts = 0;
  if (fluffFound.length === 0) entityPts += 7;
  else blockers.push({ sev: 'med', tag: 'FLUFF', text: `Remove vague fluff: ${fluffFound.slice(0, 3).map((f) => `"${f}"`).join(', ')}.` });
  if (canonical) entityPts += 4;
  else blockers.push({ sev: 'low', tag: 'ENTITY', text: 'Add a self-referencing <link rel="canonical"> tag.' });
  if (imgTotal === 0 || imgWithAlt === imgTotal) entityPts += 4;
  else blockers.push({ sev: 'low', tag: 'ENTITY', text: `Add descriptive alt text to ${imgTotal - imgWithAlt} image(s).` });

  let schemaPts = 0;
  if (validJsonLd.length >= 1) schemaPts += 11;
  else blockers.unshift({ sev: 'high', tag: 'SCHEMA', text: 'No valid JSON-LD schema found (add Organization, FAQPage, or Product).' });
  if (validJsonLd.length >= 2) schemaPts += 4;
  if (invalidJsonLd.length > 0) {
    schemaPts = Math.max(0, schemaPts - 6);
    blockers.unshift({ sev: 'high', tag: 'SCHEMA', text: `Fix ${invalidJsonLd.length} broken JSON-LD script block(s).` });
  }

  const score = Math.min(100, crawlPts + aeoPts + geoPts + entityPts + schemaPts);
  const priority = score < 55 ? 'HIGH' : score < 80 ? 'MEDIUM' : 'LOW';

  let host = 'example.com';
  try { host = new URL(url).hostname; } catch { /* ignore */ }
  const safeTitle = (title || host).replace(/"/g, "'").slice(0, 70);

  let fixLabel = 'Free Copy-Paste Fix #1 · Answer-First Intro';
  let fixCode = `<h2>Who is ${safeTitle} built for?</h2>\n<p>${safeTitle} helps [target audience] achieve [specific outcome], starting at $[price]. Last updated December 2026.</p>`;

  if (validJsonLd.length === 0) {
    fixLabel = 'Free Copy-Paste Fix #1 · JSON-LD Schema';
    fixCode = `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "${safeTitle}",\n  "url": "${url}",\n  "description": "${(metaDesc || 'Replace with a crisp 1-sentence summary with concrete pricing and audience.').replace(/"/g, "'").slice(0, 140)}"\n}\n</script>`;
  } else if (questionHeadings === 0 && detailsCount < 2) {
    fixLabel = 'Free Copy-Paste Fix #1 · FAQ Question Block';
    fixCode = `<section>\n  <h2>What does ${safeTitle} do?</h2>\n  <p>[Direct 1–2 sentence factual answer stating who it is for, pricing, and main limit.]</p>\n  <h2>How much does ${safeTitle} cost?</h2>\n  <p>[Exact starting price, billing cycle, and refund or free-tier terms.]</p>\n</section>`;
  } else if (tableCount === 0) {
    fixLabel = 'Free Copy-Paste Fix #1 · Comparison Table';
    fixCode = `<table>\n  <thead><tr><th>Plan / Option</th><th>Price</th><th>Best For</th></tr></thead>\n  <tbody>\n    <tr><td>Starter</td><td>$[X]/mo</td><td>[Specific use case]</td></tr>\n    <tr><td>Pro</td><td>$[Y]/mo</td><td>[Specific use case]</td></tr>\n  </tbody>\n</table>`;
  }

  const nestedTypes = [...new Set(validJsonLd.flatMap((b) => b.nestedTypes || []))];
  const agentReadiness = analyzePersonalAgentReadiness({
    rawHtml,
    html,
    cleanText,
    url,
    safeTitle,
    words,
    tableCount,
    listCount,
    nestedTypes,
  });

  return {
    url,
    domain: host,
    status_code: statusCode,
    score,
    priority,
    pillars: {
      crawlability: { pts: crawlPts, max: 20 },
      answer_first_aeo: { pts: aeoPts, max: 25 },
      information_gain_geo: { pts: geoPts, max: 25 },
      entity_clarity: { pts: entityPts, max: 15 },
      schema_markup: { pts: schemaPts, max: 15 },
    },
    signals: {
      title,
      title_length: title.length,
      meta_description_length: metaDesc.length,
      canonical,
      robots_meta: robotsMeta,
      h1_count: h1s.length,
      h1_sample: h1s[0] || '',
      h2_count: h2s.length,
      question_headings: questionHeadings,
      faq_details_count: detailsCount,
      word_count: words,
      numeric_fact_hits: numberHits,
      table_count: tableCount,
      list_count: listCount,
      json_ld_types: validJsonLd.map((b) => b.type),
      json_ld_nested_types: nestedTypes,
      json_ld_invalid: invalidJsonLd.length,
      fluff_hits: fluffFound,
    },
    agentReadiness,
    gaps: blockers.map((b) => b.text).slice(0, 6),
    blockers: blockers.slice(0, 3),
    fixLabel,
    fixCode,
  };
}

export function analyzePersonalAgentReadiness({
  rawHtml = '',
  html = '',
  cleanText = '',
  url = '',
  safeTitle = 'Your Brand',
  words = 0,
  tableCount = 0,
  listCount = 0,
  nestedTypes = [],
  hasLlmsTxt = false,
  hasAgentCard = false,
}) {
  const lowerRaw = String(rawHtml).toLowerCase();
  const lowerText = String(cleanText).toLowerCase();

  // 1. Plain-HTML Offer & Facts (25 pts)
  const isEmptySpaShell = /<div\s+id=["'](root|app|__next|__nuxt)["'][^>]*>\s*<\/div>/i.test(rawHtml) && words < 120;
  const hasPriceText = /(\$\s?\d+|€\s?\d+|£\s?\d+|₹\s?\d+|\/\s?(mo|month|yr|year)|free tier|pricing|starting at)/i.test(cleanText);
  const hasContactText = /mailto:|tel:|contact us|book a|schedule a|open \d{1,2}\s?(am|pm)|mon[-–]fri|support@/i.test(lowerRaw + ' ' + lowerText);
  let factsPts = 0;
  if (!isEmptySpaShell && words >= 180) factsPts += 12;
  else if (!isEmptySpaShell && words >= 80) factsPts += 7;
  if (hasPriceText) factsPts += 5;
  if (hasContactText) factsPts += 3;
  if (tableCount >= 1 || listCount >= 1) factsPts += 5;

  // 2. Form & Action Accessibility (20 pts)
  const labelForSet = new Set();
  const lRe = /<label\b[^>]*\bfor=["']([^"']+)["']/gi;
  let lm;
  while ((lm = lRe.exec(html)) !== null) labelForSet.add(lm[1].toLowerCase());
  const fieldRe = /<(input|select|textarea)\b([^>]*)>/gi;
  let fieldTotal = 0;
  let fieldLabeled = 0;
  let fm;
  while ((fm = fieldRe.exec(html)) !== null) {
    const tag = fm[1].toLowerCase();
    const attrs = fm[2] || '';
    if (tag === 'input' && /\btype=["'](hidden|submit|button|image|reset)["']/i.test(attrs)) continue;
    fieldTotal += 1;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    const hasFor = idMatch && labelForSet.has(idMatch[1].toLowerCase());
    const hasAria = /\baria-(label|labelledby)=["'][^"']+["']/i.test(attrs);
    const hasPlaceholderOnly = /\bplaceholder=["'][^"']+["']/i.test(attrs);
    if (hasFor || hasAria || (hasPlaceholderOnly && fieldTotal === 1 && /search/i.test(attrs))) {
      fieldLabeled += 1;
    }
  }
  let formsPts = 16; // neutral if no interactive forms on page
  if (fieldTotal > 0) {
    formsPts = Math.round(20 * (fieldLabeled / fieldTotal));
  }

  // 3. Zero Browse-Page Friction (25 pts)
  const captchaHits = [];
  if (/google\.com\/recaptcha|class=["'][^"']*g-recaptcha|grecaptcha/i.test(lowerRaw)) captchaHits.push('reCAPTCHA');
  if (/hcaptcha\.com|class=["'][^"']*h-captcha/i.test(lowerRaw)) captchaHits.push('hCaptcha');
  if (/challenges\.cloudflare\.com\/turnstile|class=["'][^"']*cf-turnstile/i.test(lowerRaw)) captchaHits.push('Turnstile');
  if (/cf-challenge|__cf_chl_|just a moment\.\.\./i.test(lowerRaw)) captchaHits.push('WAF Challenge');
  const hasLoginWall = /(sign in to continue|log in to view|please log in to access|members only content)/i.test(lowerText) && words < 250;
  let frictionPts = 0;
  if (captchaHits.length === 0) frictionPts += 20;
  else frictionPts += 4;
  if (!hasLoginWall) frictionPts += 5;

  // 4. Machine-Readable Offer & Action Schema (20 pts)
  const typeSet = new Set(nestedTypes.map((t) => String(t)));
  const commerceTypes = ['Product', 'Offer', 'AggregateOffer', 'SoftwareApplication', 'Service', 'LocalBusiness', 'PotentialAction', 'ContactPoint'];
  const matchedCommerce = commerceTypes.filter((t) => typeSet.has(t));
  let schemaPts = 0;
  if (matchedCommerce.length >= 2) schemaPts = 20;
  else if (matchedCommerce.length === 1) schemaPts = 15;
  else if (typeSet.has('Organization') || typeSet.has('FAQPage') || typeSet.has('WebSite')) schemaPts = 10;

  // 5. Agent Discovery Files (10 pts — optional emerging standards)
  const discoveryPts = (hasLlmsTxt ? 5 : 0) + (hasAgentCard ? 5 : 0);

  const score = Math.min(100, factsPts + formsPts + frictionPts + schemaPts + discoveryPts);
  const status = score >= 75 ? 'READY' : score >= 50 ? 'PARTIAL' : 'BLOCKED';

  const blockers = [];
  if (captchaHits.length > 0) {
    blockers.push({ sev: 'high', tag: 'FRICTION', text: `Detected ${captchaHits.join(', ')} on public page — Muse, Dots, Grok Bot & Instinct pause or abort at browse-page CAPTCHAs.` });
  }
  if (isEmptySpaShell) {
    blockers.push({ sev: 'high', tag: 'SPA', text: 'Thin JS-only HTML shell detected — personal agents may report "pricing/details unavailable".' });
  }
  if (fieldTotal > 0 && fieldLabeled < fieldTotal) {
    blockers.push({ sev: 'med', tag: 'FORMS', text: `${fieldTotal - fieldLabeled} of ${fieldTotal} form field(s) lack explicit <label for> or aria-label — agents can guess wrong.` });
  }
  if (!hasPriceText) {
    blockers.push({ sev: 'med', tag: 'OFFER', text: 'No plain-HTML pricing signal found ($, €, £, ₹, /mo, or "starting at") — agents cannot quote offers cleanly.' });
  }
  if (matchedCommerce.length === 0) {
    blockers.push({ sev: 'med', tag: 'SCHEMA', text: 'Add Offer, Product, SoftwareApplication, Service, or LocalBusiness JSON-LD matching visible text.' });
  }
  if (!hasAgentCard) {
    blockers.push({ sev: 'low', tag: 'OPTIONAL', text: 'Optional: publish /.well-known/agent-card.json for emerging agent-to-agent discovery.' });
  }

  let agentFixLabel = 'Agent Fix · Cloudflare & Signature-Agent Verification';
  let agentFixCode = `# Nginx log format — spot Muse, Grok Bot, Google-Agent & OpenAI Dots\nlog_format agents '$remote_addr [$time_local] "$request" $status "$http_user_agent" sig_agent="$http_signature_agent"';\n\n# Cloudflare WAF: allow ChatGPT Agent (Dots) by verified detection ID 129220581\n# Keep Turnstile/CAPTCHA on /signup & /checkout only — never on pricing/browse pages.`;
  if (captchaHits.length > 0) {
    agentFixLabel = 'Agent Fix · Move CAPTCHA Off Public Browse Pages';
    agentFixCode = `# Keep public pages (/ , /pricing , /services , /docs) friction-free for Muse, Dots, Grok Bot & Instinct.\n# Move ${captchaHits[0]} strictly to:\n#   POST /api/signup   (rate-limit + risk-based challenge)\n#   POST /api/coupon   (per-account limit)\n#   POST /api/reviews  (verified customer only)`;
  } else if (fieldTotal > 0 && fieldLabeled < fieldTotal) {
    agentFixLabel = 'Agent Fix · Explicit Labels for Agent-Safe Forms';
    agentFixCode = `<form action="/book" method="post">\n  <label for="email">Work email</label>\n  <input id="email" name="email" type="email" autocomplete="email" required />\n\n  <label for="service">What do you need?</label>\n  <input id="service" name="service" type="text" required />\n\n  <button type="submit">Request Quote</button>\n</form>`;
  } else if (matchedCommerce.length === 0) {
    agentFixLabel = 'Agent Fix · Plain-HTML Offer + JSON-LD';
    agentFixCode = `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Service",\n  "name": "${safeTitle}",\n  "url": "${url}",\n  "offers": {\n    "@type": "Offer",\n    "price": "19.00",\n    "priceCurrency": "USD",\n    "availability": "https://schema.org/InStock"\n  }\n}\n</script>`;
  }

  return {
    score,
    status,
    pillars: {
      plain_html_facts: { pts: factsPts, max: 25 },
      form_accessibility: { pts: formsPts, max: 20 },
      zero_friction: { pts: frictionPts, max: 25 },
      offer_action_schema: { pts: schemaPts, max: 20 },
      discovery_files: { pts: discoveryPts, max: 10 },
    },
    signals: {
      isEmptySpaShell,
      hasPriceText,
      hasContactText,
      forms_fields_total: fieldTotal,
      forms_fields_labeled: fieldLabeled,
      captcha_detected: captchaHits,
      has_login_wall: hasLoginWall,
      commerce_schema_types: matchedCommerce,
      has_llms_txt: hasLlmsTxt,
      has_agent_card: hasAgentCard,
    },
    blockers: blockers.slice(0, 4),
    fixLabel: agentFixLabel,
    fixCode: agentFixCode,
  };
}

export async function runLiveAudit(rawUrl) {
  const target = normalizeTargetUrl(rawUrl);
  assertSafePublicUrl(target);
  const origin = target.origin;

  const [pageRes, robotsRes, llmsRes, agentCardRes] = await Promise.all([
    safeFetchText(target.toString(), { timeoutMs: 9000, maxBytes: MAX_HTML_BYTES }),
    safeFetchText(`${origin}/robots.txt`, { timeoutMs: 5000, maxBytes: MAX_META_BYTES }),
    safeFetchText(`${origin}/llms.txt`, { timeoutMs: 4000, maxBytes: MAX_META_BYTES }),
    safeFetchText(`${origin}/.well-known/agent-card.json`, { timeoutMs: 3000, maxBytes: 50_000 }),
  ]);

  if (!pageRes.text && pageRes.error) {
    throw new Error(`Could not fetch ${target.hostname}: ${pageRes.error}`);
  }
  if (pageRes.status === 403 || pageRes.status === 401 || pageRes.status === 429) {
    throw new Error(
      `${target.hostname} blocked automated fetch (HTTP ${pageRes.status} — likely Cloudflare/WAF Bot Fight Mode). Paste its HTML source below to audit it directly.`
    );
  }
  if (pageRes.status >= 400) {
    throw new Error(`${target.hostname} returned HTTP ${pageRes.status}. Check the URL and try again.`);
  }

  const page = auditHtml(pageRes.url, pageRes.text, pageRes.status);
  const robotsTxt = robotsRes.ok ? robotsRes.text : '';
  const crawler_audit = AI_BOTS.map((b) => ({
    ...b,
    policy: parseRobotsPolicy(robotsTxt, b.token),
  }));
  const allowedCitations = crawler_audit.filter(
    (c) => c.recommended === 'Allow' && !/Disallowed/i.test(c.policy)
  ).length;
  const requiredCitations = crawler_audit.filter((c) => c.recommended === 'Allow').length;

  const hasLlmsTxt = llmsRes.ok && llmsRes.text.trim().length > 20 && !/^<!doctype html/i.test(llmsRes.text.trim());
  const hasAgentCard = agentCardRes.ok
    && !/^<!doctype html/i.test(agentCardRes.text.trim())
    && /json/i.test(agentCardRes.contentType || '')
    && agentCardRes.text.trim().startsWith('{');

  // Re-score agentReadiness with verified live discovery files (/llms.txt + /.well-known/agent-card.json)
  const cleaned = stripHeavyNonSemantic(pageRes.text);
  const htmlSlice = cleaned.slice(0, MAX_SCAN_CHARS);
  const agentReadiness = analyzePersonalAgentReadiness({
    rawHtml: pageRes.text,
    html: htmlSlice,
    cleanText: stripHtml(htmlSlice),
    url: pageRes.url,
    safeTitle: (page.signals.title || page.domain).replace(/"/g, "'").slice(0, 70),
    words: page.signals.word_count,
    tableCount: page.signals.table_count,
    listCount: page.signals.list_count,
    nestedTypes: page.signals.json_ld_nested_types || [],
    hasLlmsTxt,
    hasAgentCard,
  });

  return {
    auditedAt: new Date().toISOString(),
    mode: 'live_http',
    ...page,
    agentReadiness,
    personalAgentsReference: PERSONAL_AGENTS,
    robots: {
      found: robotsRes.ok && robotsTxt.trim().length > 0,
      status: robotsRes.status,
      citationBotsAllowed: allowedCitations,
      citationBotsTotal: requiredCitations,
      crawler_audit,
    },
    llmsTxt: {
      found: hasLlmsTxt,
      status: llmsRes.status,
      bytes: hasLlmsTxt ? llmsRes.text.length : 0,
    },
    agentCard: {
      found: hasAgentCard,
      status: agentCardRes.status,
      bytes: hasAgentCard ? agentCardRes.text.length : 0,
    },
  };
}
