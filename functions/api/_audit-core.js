/**
 * CitePilot Shared Live Audit Core (Zero-Dep, Runtime-Agnostic ES Module)
 * Runs identically on Cloudflare Pages Functions, AWS Lambda (Node 22), and local Node 22.
 * Includes strict SSRF protection, 13-bot robots.txt check, /llms.txt check, and
 * our deterministic 5-pillar (100 pt) AEO/GEO scoring rubric.
 */

export const AI_BOTS = [
  { token: 'Googlebot', role: 'Search + AI Overviews', recommended: 'Allow' },
  { token: 'OAI-SearchBot', role: 'ChatGPT Search Citations', recommended: 'Allow' },
  { token: 'ChatGPT-User', role: 'OpenAI Live User Fetch', recommended: 'Allow' },
  { token: 'Claude-SearchBot', role: 'Claude Search Citations', recommended: 'Allow' },
  { token: 'Claude-User', role: 'Anthropic Live User Fetch', recommended: 'Allow' },
  { token: 'PerplexityBot', role: 'Perplexity Citations', recommended: 'Allow' },
  { token: 'GPTBot', role: 'OpenAI Training Crawl', recommended: 'Policy' },
  { token: 'ClaudeBot', role: 'Anthropic Training Crawl', recommended: 'Policy' },
  { token: 'Google-Extended', role: 'Gemini Training Token', recommended: 'Policy' },
  { token: 'Applebot-Extended', role: 'Apple Training Token', recommended: 'Policy' },
  { token: 'meta-externalagent', role: 'Meta AI Crawler', recommended: 'Policy' },
  { token: 'CCBot', role: 'Common Crawl Dataset', recommended: 'Policy' },
  { token: 'Bytespider', role: 'ByteDance Crawler', recommended: 'Policy' },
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
      });
    } catch {
      blocks.push({ valid: false, type: 'Invalid JSON' });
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
      json_ld_invalid: invalidJsonLd.length,
      fluff_hits: fluffFound,
    },
    gaps: blockers.map((b) => b.text).slice(0, 6),
    blockers: blockers.slice(0, 3),
    fixLabel,
    fixCode,
  };
}

export async function runLiveAudit(rawUrl) {
  const target = normalizeTargetUrl(rawUrl);
  assertSafePublicUrl(target);
  const origin = target.origin;

  const [pageRes, robotsRes, llmsRes] = await Promise.all([
    safeFetchText(target.toString(), { timeoutMs: 9000, maxBytes: MAX_HTML_BYTES }),
    safeFetchText(`${origin}/robots.txt`, { timeoutMs: 5000, maxBytes: MAX_META_BYTES }),
    safeFetchText(`${origin}/llms.txt`, { timeoutMs: 4000, maxBytes: MAX_META_BYTES }),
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

  return {
    auditedAt: new Date().toISOString(),
    mode: 'live_http',
    ...page,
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
  };
}
