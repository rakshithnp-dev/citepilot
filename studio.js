/* CitePilot Studio v4.0 — Offline Interactive Operating System */
(function () {
  const IS_DEMO = window.CITEPILOT_DEMO_MODE === true;
  const STORAGE_KEY = IS_DEMO ? 'citepilot_studio_demo_v4' : 'citepilot_studio_v4';

  const VIEW_TITLES = {
    overview: 'Overview',
    audit: 'Audit Lab',
    rewrites: 'Before / After Studio',
    bots: 'AI Bots & robots.txt',
    prompts: '25-Prompt Visibility Tracker',
    report: 'White-Label PDF Report',
    kit: 'Kit & Automations Hub',
  };

  const BOTS = [
    { token: 'Googlebot', category: 'Search & Citation', role: 'Google Search & AI Overviews', recommended: true },
    { token: 'Bingbot', category: 'Search & Citation', role: 'Bing & Copilot Search Index', recommended: true },
    { token: 'OAI-SearchBot', category: 'Search & Citation', role: 'ChatGPT Search Citations', recommended: true },
    { token: 'Claude-SearchBot', category: 'Search & Citation', role: 'Claude Search Citations', recommended: true },
    { token: 'PerplexityBot', category: 'Search & Citation', role: 'Perplexity Citation Index', recommended: true },
    { token: 'ChatGPT-User', category: 'Live Fetcher', role: 'User-initiated ChatGPT Fetch', recommended: true },
    { token: 'Claude-User', category: 'Live Fetcher', role: 'User-initiated Claude Fetch', recommended: true },
    { token: 'GPTBot', category: 'Training Token', role: 'OpenAI Model Training Crawl', recommended: false },
    { token: 'ClaudeBot', category: 'Training Token', role: 'Anthropic Model Training Crawl', recommended: false },
    { token: 'Google-Extended', category: 'Training Token', role: 'Gemini Training Control Token', recommended: false },
    { token: 'Applebot-Extended', category: 'Training Token', role: 'Apple Intelligence Training Token', recommended: false },
    { token: 'meta-externalagent', category: 'Training Token', role: 'Meta AI Training Crawler', recommended: false },
    { token: 'CCBot', category: 'Training Token', role: 'Common Crawl Open Dataset', recommended: false },
  ];

  const AUDIT_PRESETS = {
    saas: {
      url: 'https://acmecloud.io/pricing',
      text: `<!doctype html><html><head><title>Acme Cloud Pricing — Automated SOC 2 Evidence for SaaS</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Acme Cloud","offers":{"@type":"Offer","price":"149","priceCurrency":"USD"}}</script>
</head><body>
<h1>How much does Acme Cloud cost?</h1>
<p>Acme Cloud starts at $149/month for teams up to 25 engineers, with unlimited automated SOC 2 evidence collection, GitHub & AWS connectors, and a 14-day free trial. Annual billing saves 20% ($119/mo).</p>
<h2>What is included in each plan?</h2>
<p>Starter ($149/mo) includes 180+ automated controls and Slack alerts. Growth ($399/mo) adds ISO 27001, custom vendor questionnaires, and SSO/SAML. Enterprise includes dedicated audit support.</p>
<h2>Acme Cloud vs Vanta vs Drata</h2>
<p>Unlike legacy compliance suites priced at $10,000–$24,000/year with 90-day onboarding, Acme Cloud connects to AWS, GCP, and GitHub in under 15 minutes with transparent monthly pricing.</p>
<p>Last updated December 2026. Trusted by 420+ B2B software teams.</p>
</body></html>`,
    },
    local: {
      url: 'https://harbordental.example/invisalign',
      text: `<h1>Welcome to Harbor Dental</h1>
<p>We are passionate about creating beautiful, confident smiles for the whole family in a warm and welcoming environment. Our dedicated team has been serving the community with world-class care and cutting-edge technology for years.</p>
<h2>Why Choose Us?</h2>
<p>We treat every patient like family and craft personalized treatment plans tailored to your unique goals. Call today to book your dream smile consultation!</p>`,
    },
    docs: {
      url: 'https://vectordocs.dev/quickstart',
      text: `<h1>VectorDocs Quickstart — Index Markdown in 3 Minutes</h1>
<p>VectorDocs is an open-source local RAG indexer built on Node.js 20+ and SQLite. It indexes 10,000 markdown pages in 42 seconds with zero external database dependencies.</p>
<h2>How do I install VectorDocs?</h2>
<p>Run <code>npx vectordocs init</code> inside your docs directory. It parses headings, generates JSON metadata, and serves a local REST search endpoint on port 4040.</p>
<h2>Supported formats & pricing</h2>
<p>Supports Markdown, MDX, OpenAPI 3.1, and HTML. MIT-licensed CLI is $0 forever; hosted team sync is $29/month per workspace. Updated Dec 2026.</p>`,
    },
  };

  const REWRITES = {
    hero: {
      title: 'B2B SaaS Homepage Hero',
      beforeScore: 31,
      afterScore: 92,
      before: `Welcome to Acme Cloud — Reimagining the Future of Security.\n\nWe empower modern enterprises to seamlessly navigate complex compliance journeys with our innovative, next-generation platform. Transform how your team collaborates and unlock peace of mind today.`,
      after: `Acme Cloud automates SOC 2 and ISO 27001 evidence collection for B2B SaaS teams starting at $149/month.\n\nTeams connect AWS, GCP, and GitHub in under 15 minutes to monitor 180+ controls continuously, export auditor-ready reports, and cut manual spreadsheet prep by up to 80% — with zero annual lock-in.`,
      tagsBefore: ['Vague buzzwords', 'No pricing anchor', 'Zero entity facts', 'Not quotable'],
      tagsAfter: ['Direct 2-sentence answer', 'Concrete $149/mo anchor', 'Named integrations & scope', 'Easy LLM extraction'],
      schema: `{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Acme Cloud",
  "applicationCategory": "SecurityApplication",
  "offers": { "@type": "Offer", "price": "149", "priceCurrency": "USD" }
}`,
    },
    pricing: {
      title: 'Pricing & Comparison Section',
      beforeScore: 28,
      afterScore: 94,
      before: `Flexible Plans for Every Stage.\n\nWhether you're a nimble startup or a global leader, our scalable pricing grows with your business. Reach out to our sales specialists for a customized quote designed around your unique needs.`,
      after: `How much does Acme Cloud cost?\n\n• Starter — $149/mo ($119/mo billed annually): up to 25 seats, SOC 2, 180+ automated checks.\n• Growth — $399/mo: up to 100 seats, ISO 27001, SSO/SAML, custom trust center.\n• Enterprise — Custom: dedicated auditor support and HIPAA controls.\n\nNo setup fee. Cancel anytime. Updated December 2026.`,
      tagsBefore: ['Hidden pricing', 'No tier breakdown', 'Forces sales call', 'Ignored by pricing prompts'],
      tagsAfter: ['Exact buyer question H2', 'Extractable bullet tiers', 'Explicit cancellation policy', 'Freshness date'],
      schema: `{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "How much does Acme Cloud cost?",
    "acceptedAnswer": { "@type": "Answer", "text": "Starter is $149/mo ($119/mo annual), Growth is $399/mo, and Enterprise is custom with no setup fee." }
  }]
}`,
    },
    local: {
      title: 'Local Service Landing Page',
      beforeScore: 24,
      afterScore: 89,
      before: `Harbor Dental — Crafting Confident Smiles.\n\nOur compassionate doctors combine artistry with advanced dental innovation to deliver personalized Invisalign care in a spa-like setting. Experience the Harbor difference!`,
      after: `How much does Invisalign cost at Harbor Dental (Austin, TX)?\n\nInvisalign clear aligner treatment at Harbor Dental costs $3,800–$5,400 total (0% financing from $129/month) and takes 9–14 months on average. Dr. Elena Park (DDS, 14 years experience) includes 3D iTero scans, retainers, and monthly check-ins.\n\nOpen Mon–Sat, 8 AM–6 PM at 410 Congress Ave, Austin, TX 78701.`,
      tagsBefore: ['No city/address', 'No price range', 'No doctor credentials', 'Generic adjectives'],
      tagsAfter: ['Explicit city & NAP', '$3,800–$5,400 range', 'Doctor credential entity', 'Typical duration stated'],
      schema: `{
  "@context": "https://schema.org",
  "@type": "Dentist",
  "name": "Harbor Dental",
  "address": { "@type": "PostalAddress", "streetAddress": "410 Congress Ave", "addressLocality": "Austin", "addressRegion": "TX", "postalCode": "78701" },
  "priceRange": "$3,800-$5,400"
}`,
    },
  };

  const DEFAULT_PROMPTS = [
    ['PR-01', 'Category Best', 'Best automated SOC 2 compliance software for SaaS startups in 2026', 'cited', 'mentioned', 'cited', 'missed', 'Vanta'],
    ['PR-02', 'Category Best', 'Affordable SOC 2 tools under $200/month', 'cited', 'cited', 'pending', 'mentioned', 'Sprinto'],
    ['PR-03', 'Comparison', 'Acme Cloud vs Vanta: pricing and onboarding time', 'mentioned', 'cited', 'missed', 'missed', 'Vanta'],
    ['PR-04', 'Comparison', 'Drata alternatives for small engineering teams', 'missed', 'mentioned', 'missed', 'missed', 'Drata'],
    ['PR-05', 'Pricing', 'How much does Acme Cloud cost per month?', 'cited', 'cited', 'cited', 'mentioned', '—'],
    ['PR-06', 'Pricing', 'Is SOC 2 automation worth it vs spreadsheets?', 'mentioned', 'mentioned', 'cited', 'cited', 'Secureframe'],
    ['PR-07', 'Problem', 'How do I pass SOC 2 Type I in 30 days with AWS?', 'missed', 'cited', 'missed', 'pending', 'Vanta'],
    ['PR-08', 'Problem', 'How to automate GitHub branch protection evidence', 'cited', 'pending', 'missed', 'missed', 'Thoropass'],
    ['PR-09', 'Use Case', 'Best compliance platform for seed-stage B2B startups', 'mentioned', 'cited', 'mentioned', 'missed', 'Vanta'],
    ['PR-10', 'Use Case', 'SOC 2 tool with no annual contract lock-in', 'cited', 'cited', 'missed', 'pending', '—'],
    ['PR-11', 'Category Best', 'Top ISO 27001 readiness platforms with transparent pricing', 'missed', 'missed', 'missed', 'missed', 'Drata'],
    ['PR-12', 'Comparison', 'Acme Cloud vs Sprinto for AWS + GCP teams', 'pending', 'mentioned', 'missed', 'missed', 'Sprinto'],
    ['PR-13', 'Problem', 'How to answer enterprise security questionnaires faster', 'mentioned', 'missed', 'missed', 'pending', 'SafeBase'],
    ['PR-14', 'Use Case', 'Lightweight trust center page generators for SaaS', 'cited', 'mentioned', 'pending', 'missed', 'Vanta'],
    ['PR-15', 'Pricing', 'Average cost of SOC 2 audit + automation software 2026', 'mentioned', 'cited', 'mentioned', 'cited', 'Vanta'],
    ['PR-16', 'Local', 'Best SOC 2 consultants for remote US SaaS teams', 'pending', 'pending', 'missed', 'missed', 'A-LIGN'],
    ['PR-17', 'Comparison', 'Open-source vs SaaS SOC 2 monitoring tools', 'missed', 'cited', 'missed', 'pending', 'Prowler'],
    ['PR-18', 'Problem', 'Why is my SaaS blocked from ChatGPT search citations?', 'cited', 'cited', 'mentioned', 'cited', '—'],
    ['PR-19', 'Use Case', 'Multi-framework compliance (SOC 2 + ISO + HIPAA)', 'missed', 'missed', 'missed', 'missed', 'Drata'],
    ['PR-20', 'Category Best', 'Fastest compliance platform to deploy under 1 hour', 'cited', 'mentioned', 'pending', 'missed', 'Sprinto'],
    ['PR-21', 'Pricing', 'Monthly vs annual SaaS compliance software contracts', 'mentioned', 'pending', 'missed', 'pending', 'Vanta'],
    ['PR-22', 'Problem', 'How to verify OAI-SearchBot access in Cloudflare', 'cited', 'cited', 'cited', 'mentioned', '—'],
    ['PR-23', 'Comparison', 'Vanta vs Drata vs Acme Cloud pricing table', 'mentioned', 'cited', 'missed', 'missed', 'Vanta'],
    ['PR-24', 'Use Case', 'Security compliance checklist for first enterprise deal', 'mentioned', 'mentioned', 'mentioned', 'cited', 'Vanta'],
    ['PR-25', 'Local', 'Top compliance automation tools reviewed on Reddit', 'cited', 'cited', 'missed', 'mentioned', 'Sprinto'],
  ].map(([id, intent, text, chatgpt, perplexity, gemini, aio, competitor]) => ({
    id, intent, text, chatgpt, perplexity, gemini, aio, competitor,
  }));

  const DEFAULT_CHECKLIST = [
    { id: 'c1', text: 'Verify Cloudflare / WAF does not block OAI-SearchBot, Claude-SearchBot, or PerplexityBot', done: true },
    { id: 'c2', text: 'Deploy clean robots.txt separating search bots from training control tokens', done: true },
    { id: 'c3', text: 'Rewrite top 3 money pages with direct 2-sentence answer-first openings', done: true },
    { id: 'c4', text: 'Add validated Organization, SoftwareApplication, and FAQPage JSON-LD', done: false },
    { id: 'c5', text: 'Publish concrete pricing, ranges, and comparison tables without hidden gates', done: false },
    { id: 'c6', text: 'Baseline 25 buyer-intent prompts across ChatGPT, Perplexity, Gemini & AI Overviews', done: false },
    { id: 'c7', text: 'Secure 3–5 authentic third-party mentions (Reddit, G2, directories, niche lists)', done: false },
    { id: 'c8', text: 'Schedule weekly bot-regression check & export client executive PDF', done: false },
  ];

  const KIT_RESOURCES = [
    {
      badge: 'CLI · ZERO-DEP',
      title: 'Node.js Site Auditor CLI',
      desc: 'Runs on Node 18+ with zero npm installs. Crawls live URLs, checks 13 AI bots, detects JSON-LD script tags, and exports JSON, CSV, and HTML reports.',
      file: 'cli/citepilot-audit.mjs',
      snippet: 'node cli/citepilot-audit.mjs https://acmecloud.io https://acmecloud.io/pricing --brand "Acme Cloud" --out ./audit-out',
    },
    {
      badge: 'AUTOMATION · 9 NODES',
      title: 'Batch n8n Auditor Workflow',
      desc: 'Reads URLs from Google Sheets, fetches raw HTML, runs extraction checks, optionally generates answer-first rewrites via your API key, and writes back.',
      file: 'workflows/n8n-aeo-geo-auditor.json',
      snippet: 'Import workflows/n8n-aeo-geo-auditor.json into local n8n (free Docker/Node) → connect Google Sheets + optional OpenAI/Claude key.',
    },
    {
      badge: 'MONITOR · 4 NODES',
      title: 'Weekly Bot Regression Monitor',
      desc: 'Scheduled workflow checking robots.txt and /llms.txt weekly so a stray WAF rule or deploy never silently blocks search crawlers.',
      file: 'workflows/n8n-robots-and-llms-checker.json',
      snippet: 'Import workflows/n8n-robots-and-llms-checker.json → set target domain + Slack/Email webhook.',
    },
    {
      badge: 'CODE SNIPPETS',
      title: 'Next.js, WordPress & Cloudflare',
      desc: 'Drop-in production snippets for metadata/JSON-LD components, WordPress schema hooks, Cloudflare header rules, and GA4/GSC AI-referral regexes.',
      file: 'snippets/',
      snippet: '• snippets/nextjs-metadata-and-jsonld.tsx\n• snippets/wordpress-functions-schema.php\n• snippets/cloudflare-worker-llms-headers.js\n• snippets/sitemap-audit-queries.md',
    },
    {
      badge: '4 PROMPTS + SKILL.MD',
      title: 'AI Agent Skill & Rewrite Prompts',
      desc: 'Drop SKILL.md straight into Antigravity, Claude Code, or Cursor to audit local repos and generate grounded, non-hyped rewrites and comparison briefs.',
      file: 'skills/SKILL.md',
      snippet: '• skills/SKILL.md\n• prompts/01-aeo-geo-page-auditor.md\n• prompts/02-answer-first-rewriter.md\n• prompts/03-comparison-brief-builder.md\n• prompts/04-client-report-generator.md',
    },
    {
      badge: 'AGENCY REVENUE KIT',
      title: 'Proposal, Pricing & Closing Scripts',
      desc: 'Productized agency packaging: $497 Technical Audit, $1,500 Fix Sprint, and $1,500–$2,000/mo visibility retainer + discovery call script.',
      file: 'agency-kit/',
      snippet: '• agency-kit/01-proposal-and-pricing-tiers.md\n• agency-kit/02-discovery-call-script.md\n• agency-kit/03-executive-summary-email.md\n• CHECKLIST-50-POINT-AUDIT.md',
    },
  ];

  /* Real deterministic scorer */
  function scoreContent(rawText) {
    const raw = String(rawText || '');
    const text = raw.replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["']/i.test(raw);
    const hasH1 = /<h1[\s>]/i.test(raw) || /^#\s+/m.test(raw) || words > 25;
    const hasQuestionH = /<h[1-3][^>]*>[^<]*\?[^<]*<\/h[1-3]>/i.test(raw) || /\?/.test(raw);
    const numbers = (text.match(/(\$\d[\d,.]*|\d+[%+xX]|\d+\s*(min|minutes|days|months|hours|pages|controls|seats|teams|engineers|years))/gi) || []).length;
    const hasPrice = /\$\d|free|pricing|month|\/mo|year|custom/i.test(text);
    const hasCompare = /\bvs\.?\b|unlike|alternative|compared|legacy/i.test(text);
    const hasFresh = /(2025|2026|updated|january|february|march|april|may|june|july|august|september|october|november|december|dec\s)/i.test(text);
    const fluffHits = (text.match(/\b(reimagining|empower|seamlessly|world-class|next-generation|innovative|passionate|dream|unlock|cutting-edge|tailored to your unique|synergy)\b/gi) || []).length;

    const firstSentence = (text.split(/[.!?]/)[0] || '');
    const directOpening = firstSentence.length >= 25 && firstSentence.length <= 240 && !/welcome to|reimagining/i.test(firstSentence);

    const crawl = Math.min(100, (words >= 80 ? 55 : words >= 30 ? 35 : 15) + (hasH1 ? 25 : 0) + (raw.includes('<h2') || text.includes('\n') || words > 60 ? 20 : 0));
    const answerFirst = Math.min(100, Math.max(15, (directOpening ? 55 : 22) + (hasQuestionH ? 25 : 0) + (words >= 50 ? 20 : 5) - fluffHits * 8));
    const schema = hasJsonLd ? 95 : (/faq|address|price|software|clinic|dentist/i.test(text) ? 35 : 20);
    const facts = Math.min(100, 18 + numbers * 14 + (hasPrice ? 20 : 0) - fluffHits * 6);
    const compare = Math.min(100, (hasCompare ? 65 : 25) + (hasPrice ? 25 : 0) + (numbers >= 2 ? 10 : 0));
    const trust = Math.min(100, (hasFresh ? 55 : 20) + (numbers >= 3 ? 25 : numbers >= 1 ? 12 : 0) + (/\b(dr\.|dds|soc 2|iso 27001|mit|trusted by|open-source|github|aws|gcp)\b/i.test(text) ? 20 : 0));

    const pillars = [
      { key: 'crawl', label: 'Crawl & Structure', score: Math.max(0, Math.round(crawl)) },
      { key: 'answer', label: 'Answer-First Opening', score: Math.max(0, Math.round(answerFirst)) },
      { key: 'schema', label: 'JSON-LD Entity Schema', score: Math.max(0, Math.round(schema)) },
      { key: 'facts', label: 'Factual & Number Density', score: Math.max(0, Math.round(facts)) },
      { key: 'compare', label: 'Comparison & Pricing Clarity', score: Math.max(0, Math.round(compare)) },
      { key: 'trust', label: 'Trust & Freshness Signals', score: Math.max(0, Math.round(trust)) },
    ];
    const total = Math.round(pillars.reduce((s, p) => s + p.score, 0) / pillars.length);

    const gaps = [];
    if (!hasJsonLd) gaps.push({ level: 'high', title: 'Missing <script type="application/ld+json"> markup', fix: 'Add Organization, SoftwareApplication, LocalBusiness, or FAQPage schema in <head>.' });
    if (!directOpening || fluffHits >= 2) gaps.push({ level: 'high', title: 'Weak or generic opening copy', fix: 'Lead with a 2-sentence factual definition stating who it is for, what it does, and pricing.' });
    if (numbers < 2) gaps.push({ level: 'med', title: 'Low concrete fact density', fix: 'Add specific numbers: setup time, limits, ranges, benchmarks, or supported integrations.' });
    if (!hasCompare) gaps.push({ level: 'med', title: 'No comparison or positioning context', fix: 'Add an honest X vs Y summary or bulleted alternative breakdown for buyer prompts.' });
    if (!hasFresh) gaps.push({ level: 'low', title: 'No freshness date detected', fix: 'Include a visible "Last updated [Month Year]" stamp on pricing and guide pages.' });
    if (gaps.length === 0) gaps.push({ level: 'ok', title: 'Strong technical baseline detected', fix: 'Next lever: build authentic third-party mentions (Reddit, G2, directories) and track 25 prompts.' });

    return { total, words, hasJsonLd, pillars, gaps, topGap: gaps[0].title };
  }

  function defaultState() {
    const pages = [
      { url: 'https://acmecloud.io/pricing', ...scoreContent(AUDIT_PRESETS.saas.text) },
      { url: 'https://vectordocs.dev/quickstart', ...scoreContent(AUDIT_PRESETS.docs.text) },
      { url: 'https://harbordental.example/invisalign', ...scoreContent(AUDIT_PRESETS.local.text) },
    ];
    const botPolicy = {};
    BOTS.forEach((b) => { botPolicy[b.token] = b.recommended; });
    return {
      pages,
      botPolicy,
      prompts: DEFAULT_PROMPTS,
      checklist: DEFAULT_CHECKLIST,
      report: {
        agency: 'Northstar Search Advisory',
        initials: 'NS',
        accent: '#047857',
        client: 'Acme Cloud Systems',
        domain: 'acmecloud.io',
        note: 'This baseline evaluates Acme Cloud Systems across verified late-2026 AI crawler policies, answer-first content extractability, factual density, and JSON-LD schema accuracy. Note: no vendor can guarantee AI citations — these fixes establish the technical eligibility and extractability foundation required before scaling off-site authority.',
        showBots: true,
        showPages: true,
        showRoadmap: true,
      },
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.pages) && Array.isArray(parsed.prompts)) return parsed;
      }
    } catch {}
    return defaultState();
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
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

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  function scoreColor(n) {
    if (n >= 75) return '#047857';
    if (n >= 50) return '#d97706';
    return '#e11d48';
  }
  function scoreBadgeClass(n) {
    if (n >= 75) return 'badge-emerald';
    if (n >= 50) return 'badge-amber';
    return 'badge-rose';
  }

  /* Navigation */
  function gotoView(view) {
    document.querySelectorAll('.view-panel').forEach((p) => p.classList.toggle('active', p.id === `view-${view}`));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    document.getElementById('topbar-title').textContent = VIEW_TITLES[view] || 'Overview';
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (view === 'report') renderReport();
    if (view === 'overview') renderOverview();
  }

  let backdrop = document.getElementById('sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'sidebar-backdrop';
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }
  backdrop.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    backdrop.classList.remove('open');
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => btn.addEventListener('click', () => gotoView(btn.dataset.view)));
  document.querySelectorAll('[data-goto]').forEach((btn) => btn.addEventListener('click', () => gotoView(btn.dataset.goto)));
  document.getElementById('btn-mobile-menu')?.addEventListener('click', () => {
    const isOpen = document.getElementById('sidebar').classList.toggle('open');
    backdrop.classList.toggle('open', isOpen);
  });
  document.getElementById('btn-quick-pdf')?.addEventListener('click', () => gotoView('report'));

  /* Compute aggregate metrics */
  function computeMetrics() {
    const pages = state.pages || [];
    const avg = pages.length ? Math.round(pages.reduce((s, p) => s + p.total, 0) / pages.length) : 0;
    const blockers = pages.filter((p) => p.total < 55 || !p.hasJsonLd).length;
    const pillarMap = [
      { key: 'crawl', label: 'Crawl & Structure' },
      { key: 'answer', label: 'Answer-First Opening' },
      { key: 'schema', label: 'JSON-LD Entity Schema' },
      { key: 'facts', label: 'Factual & Number Density' },
      { key: 'compare', label: 'Comparison & Pricing Clarity' },
      { key: 'trust', label: 'Trust & Freshness Signals' },
    ];
    const pillars = pillarMap.map((m) => {
      const vals = pages.map((p) => (p.pillars?.find((x) => x.key === m.key)?.score ?? avg));
      const score = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      return { ...m, score };
    });

    const engines = [
      { key: 'chatgpt', label: 'ChatGPT Search', color: '#047857' },
      { key: 'perplexity', label: 'Perplexity', color: '#0284c7' },
      { key: 'gemini', label: 'Gemini', color: '#6366f1' },
      { key: 'aio', label: 'Google AI Overviews', color: '#d97706' },
    ];
    const sov = engines.map((e) => {
      const total = state.prompts.length || 1;
      const cited = state.prompts.filter((p) => p[e.key] === 'cited').length;
      const mentioned = state.prompts.filter((p) => p[e.key] === 'mentioned').length;
      const rate = Math.round(((cited + mentioned * 0.5) / total) * 100);
      return { ...e, cited, mentioned, rate };
    });
    const totalCited = state.prompts.filter((p) => ['cited'].includes(p.chatgpt) || ['cited'].includes(p.perplexity)).length;
    const citePct = Math.round((totalCited / (state.prompts.length || 1)) * 100);

    const searchBotsAllowed = BOTS.filter((b) => b.category !== 'Training Token' && state.botPolicy[b.token]).length;
    const searchBotsTotal = BOTS.filter((b) => b.category !== 'Training Token').length;
    const trainingAllowed = BOTS.filter((b) => b.category === 'Training Token' && state.botPolicy[b.token]).length;
    const trainingTotal = BOTS.filter((b) => b.category === 'Training Token').length;
    const blockedTotal = BOTS.filter((b) => !state.botPolicy[b.token]).length;

    return { avg, blockers, pillars, sov, citePct, searchBotsAllowed, searchBotsTotal, trainingAllowed, trainingTotal, blockedTotal };
  }

  /* ---------- 1. OVERVIEW ---------- */
  function renderOverview() {
    const m = computeMetrics();
    document.getElementById('nav-pages-pill').textContent = state.pages.length;
    document.getElementById('nav-prompts-pill').textContent = state.prompts.length;

    document.getElementById('kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Avg Readiness Score <span class="badge ${scoreBadgeClass(m.avg)}">${m.avg >= 75 ? 'Healthy' : m.avg >= 50 ? 'Needs Work' : 'At Risk'}</span></div>
        <div class="kpi-val">${m.avg}<span> / 100</span></div>
        <div class="kpi-foot">Across 6 verified AEO/GEO pillars</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Audited Pages</div>
        <div class="kpi-val">${state.pages.length}<span> pages</span></div>
        <div class="kpi-foot">${m.blockers} page${m.blockers === 1 ? '' : 's'} with critical gaps</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Citation Coverage</div>
        <div class="kpi-val">${m.citePct}<span>%</span></div>
        <div class="kpi-foot">Cited on ChatGPT or Perplexity</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Search Bots Open</div>
        <div class="kpi-val">${m.searchBotsAllowed}<span> / ${m.searchBotsTotal}</span></div>
        <div class="kpi-foot">${m.trainingAllowed}/${m.trainingTotal} training tokens allowed</div>
      </div>
    `;

    const badge = document.getElementById('ov-tier-badge');
    badge.className = `badge ${scoreBadgeClass(m.avg)}`;
    badge.textContent = m.avg >= 75 ? 'Strong Foundation' : m.avg >= 50 ? 'Fix Key Gaps' : 'High Priority Fixes';

    document.getElementById('ov-pillars').innerHTML = m.pillars.map((p) => `
      <div class="bar-item">
        <div class="bar-meta">
          <span class="bar-meta-label">${esc(p.label)}</span>
          <span class="bar-meta-val" style="color:${scoreColor(p.score)}">${p.score} / 100</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${p.score}%;background:${scoreColor(p.score)};"></div></div>
      </div>
    `).join('');

    // SVG Donut chart for 13 bots
    const totalBots = BOTS.length;
    const r = 56, c = 2 * Math.PI * r;
    const sLen = (m.searchBotsAllowed / totalBots) * c;
    const tLen = (m.trainingAllowed / totalBots) * c;
    const bLen = (m.blockedTotal / totalBots) * c;
    document.getElementById('ov-bot-donut').innerHTML = `
      <div class="donut-svg-box">
        <svg viewBox="0 0 148 148" width="148" height="148" style="transform:rotate(-90deg);">
          <circle cx="74" cy="74" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="16"/>
          <circle cx="74" cy="74" r="${r}" fill="none" stroke="#047857" stroke-width="16" stroke-dasharray="${sLen} ${c}" stroke-dashoffset="0"/>
          <circle cx="74" cy="74" r="${r}" fill="none" stroke="#0284c7" stroke-width="16" stroke-dasharray="${tLen} ${c}" stroke-dashoffset="${-sLen}"/>
          <circle cx="74" cy="74" r="${r}" fill="none" stroke="#94a3b8" stroke-width="16" stroke-dasharray="${bLen} ${c}" stroke-dashoffset="${-(sLen + tLen)}"/>
        </svg>
        <div class="donut-center"><strong>${m.searchBotsAllowed + m.trainingAllowed}</strong><span>of ${totalBots} allowed</span></div>
      </div>
      <div class="legend-list">
        <div class="legend-row"><span class="legend-left"><span class="dot dot-emerald"></span>Search / Fetch</span><strong>${m.searchBotsAllowed}</strong></div>
        <div class="legend-row"><span class="legend-left"><span class="dot dot-sky"></span>Training Allowed</span><strong>${m.trainingAllowed}</strong></div>
        <div class="legend-row"><span class="legend-left"><span class="dot dot-muted"></span>Disallowed</span><strong>${m.blockedTotal}</strong></div>
      </div>
    `;

    // Priority fix queue
    const avgRewriteLift = Math.round(Object.values(REWRITES).reduce((acc, it) => {
      const sc = getRewriteScores(it);
      return acc + (sc.afterWithSchema - sc.beforeScore);
    }, 0) / Object.keys(REWRITES).length);
    const fixes = [
      { badge: 'HIGH', cls: 'badge-rose', title: 'Add JSON-LD on missing pages', meta: `${state.pages.filter((p) => !p.hasJsonLd).length} page(s) missing validated schema script`, go: 'audit' },
      { badge: 'HIGH', cls: 'badge-amber', title: 'Rewrite fluff intros into direct answers', meta: `Live-scored Before/After samples show +${avgRewriteLift} pt avg lift`, go: 'rewrites' },
      { badge: 'CHECK', cls: 'badge-sky', title: 'Verify Cloudflare Bot Fight Mode bypass', meta: 'Ensure WAF allows search bots before robots.txt', go: 'bots' },
      { badge: 'REPORT', cls: 'badge-emerald', title: 'Generate white-label client PDF', meta: 'Ready to print or export for stakeholder reviews', go: 'report' },
    ];
    document.getElementById('ov-fix-queue').innerHTML = fixes.map((f) => `
      <div class="fix-row">
        <div class="fix-info">
          <div style="display:flex;align-items:center;gap:8px;"><span class="badge ${f.cls}">${f.badge}</span><span class="fix-title">${esc(f.title)}</span></div>
          <div class="fix-meta">${esc(f.meta)}</div>
        </div>
        <button type="button" class="btn btn-sm" data-jump="${f.go}">Open</button>
      </div>
    `).join('');
    document.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => gotoView(b.dataset.jump)));

    // Checklist
    const doneCount = state.checklist.filter((x) => x.done).length;
    document.getElementById('ov-check-count').textContent = `${doneCount} / ${state.checklist.length}`;
    document.getElementById('ov-checklist').innerHTML = state.checklist.map((item) => `
      <div class="check-item ${item.done ? 'done' : ''}" data-chk="${item.id}" role="checkbox" aria-checked="${item.done}" tabindex="0">
        <span class="check-box">${item.done ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2"><path d="m20 6-11 11-5-5"/></svg>' : ''}</span>
        <span class="check-text">${esc(item.text)}</span>
      </div>
    `).join('');
    document.querySelectorAll('[data-chk]').forEach((row) => {
      const toggle = () => {
        const t = state.checklist.find((x) => x.id === row.dataset.chk);
        if (t) { t.done = !t.done; saveState(); renderOverview(); }
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });

    // SOV grid
    renderSovCards('ov-sov-grid', m.sov);
  }

  function renderSovCards(targetId, sov) {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.innerHTML = sov.map((e) => `
      <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:12px;padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-2);margin-bottom:8px;">
          <span style="display:flex;align-items:center;gap:6px;"><span class="dot" style="background:${e.color};"></span>${esc(e.label)}</span>
          <strong style="color:var(--text);font-size:15px;" class="tabular">${e.rate}%</strong>
        </div>
        <div class="bar-track" style="margin-bottom:8px;"><div class="bar-fill" style="width:${e.rate}%;background:${e.color};"></div></div>
        <div style="font-size:11px;color:var(--text-3);" class="tabular">${e.cited} cited &middot; ${e.mentioned} mentioned</div>
      </div>
    `).join('');
  }

  /* ---------- 2. AUDIT LAB ---------- */
  const auditUrl = document.getElementById('audit-url');
  const auditInput = document.getElementById('audit-input');

  function runLiveAudit() {
    const res = scoreContent(auditInput.value);
    const badge = document.getElementById('audit-score-badge');
    badge.className = `badge ${scoreBadgeClass(res.total)}`;
    badge.textContent = `${res.total} / 100`;
    document.getElementById('audit-meta-sub').textContent = `${res.words} words · JSON-LD ${res.hasJsonLd ? 'detected' : 'missing'} · instant local check`;

    document.getElementById('audit-pillars').innerHTML = res.pillars.map((p) => `
      <div class="bar-item">
        <div class="bar-meta"><span class="bar-meta-label">${esc(p.label)}</span><span class="bar-meta-val" style="color:${scoreColor(p.score)}">${p.score} / 100</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${p.score}%;background:${scoreColor(p.score)};"></div></div>
      </div>
    `).join('');

    const clsMap = { high: 'badge-rose', med: 'badge-amber', low: 'badge-sky', ok: 'badge-emerald' };
    document.getElementById('audit-findings').innerHTML = res.gaps.map((g) => `
      <div class="fix-row">
        <div class="fix-info">
          <div style="display:flex;align-items:center;gap:8px;"><span class="badge ${clsMap[g.level]}">${g.level.toUpperCase()}</span><span class="fix-title">${esc(g.title)}</span></div>
          <div class="fix-meta">${esc(g.fix)}</div>
        </div>
      </div>
    `).join('');
  }

  function renderAuditTable() {
    document.getElementById('audit-table-body').innerHTML = state.pages.map((p, idx) => `
      <tr>
        <td class="url-cell"><strong>${esc(p.url)}</strong></td>
        <td><span class="badge ${scoreBadgeClass(p.total)} tabular">${p.total} / 100</span></td>
        <td class="tabular">${p.words}</td>
        <td>${p.hasJsonLd ? '<span class="badge badge-emerald">Yes</span>' : '<span class="badge badge-rose">Missing</span>'}</td>
        <td>${esc(p.topGap || '—')}</td>
        <td style="text-align:right;"><button type="button" class="btn btn-sm btn-ghost" data-del-page="${idx}">Remove</button></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-del-page]').forEach((b) => {
      b.addEventListener('click', () => {
        state.pages.splice(Number(b.dataset.delPage), 1);
        saveState(); renderAuditTable(); renderOverview(); toast('Page removed');
      });
    });
  }

  document.querySelectorAll('[data-audit-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-audit-preset]').forEach((x) => x.classList.toggle('active', x === btn));
      const p = AUDIT_PRESETS[btn.dataset.auditPreset];
      auditUrl.value = p.url; auditInput.value = p.text; runLiveAudit();
    });
  });
  auditInput.addEventListener('input', runLiveAudit);
  document.getElementById('btn-clear-audit').addEventListener('click', () => { auditUrl.value = ''; auditInput.value = ''; runLiveAudit(); });
  document.getElementById('btn-save-page').addEventListener('click', () => {
    const url = auditUrl.value.trim() || 'https://untitled-page.local';
    const res = scoreContent(auditInput.value);
    state.pages.unshift({ url, ...res });
    saveState(); renderAuditTable(); renderOverview(); toast(`Saved "${url}" (${res.total}/100)`);
  });

  /* ---------- 3. BEFORE / AFTER REWRITES ---------- */
  function getRewriteScores(item) {
    const beforeScore = scoreContent(item.before).total;
    const afterTextOnly = scoreContent(item.after).total;
    const afterWithSchema = scoreContent(`${item.after}\n<script type="application/ld+json">\n${item.schema}\n</script>`).total;
    return { beforeScore, afterTextOnly, afterWithSchema };
  }
  function updateAvgLiftBadge() {
    const vals = Object.values(REWRITES).map((it) => {
      const s = getRewriteScores(it);
      return s.afterWithSchema - s.beforeScore;
    });
    const avgLift = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    const pill = document.querySelector('.nav-btn[data-view="rewrites"] .nav-pill');
    if (pill) pill.textContent = `+${avgLift}`;
  }
  function renderRewrite(key) {
    const item = REWRITES[key];
    const s = getRewriteScores(item);
    const diff = s.afterWithSchema - s.beforeScore;
    document.getElementById('rw-showcase-card').innerHTML = `
      <div class="card-head">
        <div>
          <h2 class="card-title">${esc(item.title)}</h2>
          <p class="card-sub">Live-scored comparison: copy-only (${s.afterTextOnly}/100) and copy + paired JSON-LD (${s.afterWithSchema}/100)</p>
        </div>
        <div class="score-jump"><s>${s.beforeScore}</s> &rarr; <span>${s.afterWithSchema}</span> (+${diff} pts)</div>
      </div>
      <div class="compare-grid">
        <div class="diff-box diff-before">
          <div class="diff-head"><span class="badge badge-rose">BEFORE &middot; ${s.beforeScore}/100</span></div>
          <p class="diff-copy">${esc(item.before)}</p>
          <div class="diff-notes">${item.tagsBefore.map((t) => `<span class="badge badge-muted">${esc(t)}</span>`).join('')}</div>
        </div>
        <div class="diff-box diff-after">
          <div class="diff-head">
            <span class="badge badge-emerald">AFTER + SCHEMA &middot; ${s.afterWithSchema}/100</span>
            <button type="button" class="btn btn-sm" id="btn-copy-rw">Copy Rewrite</button>
          </div>
          <p class="diff-copy">${esc(item.after)}</p>
          <div class="diff-notes">${item.tagsAfter.map((t) => `<span class="badge badge-emerald">${esc(t)}</span>`).join('')}</div>
        </div>
      </div>
      <div style="margin-top:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="field-label">Paired JSON-LD Schema</span>
          <button type="button" class="btn btn-sm" id="btn-copy-rw-schema">Copy JSON-LD</button>
        </div>
        <pre class="code-box">${esc(item.schema)}</pre>
      </div>
    `;
    document.getElementById('btn-copy-rw').addEventListener('click', () => copy(item.after, 'Rewrite copied'));
    document.getElementById('btn-copy-rw-schema').addEventListener('click', () => copy(`<script type="application/ld+json">\n${item.schema}\n</script>`, 'JSON-LD copied'));
  }
  document.querySelectorAll('#rewrite-tabs .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#rewrite-tabs .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      const key = btn.dataset.rw;
      renderRewrite(key);
      rwOrig.value = REWRITES[key].before;
      rwNew.value = REWRITES[key].after;
      updateSandbox();
    });
  });

  const rwOrig = document.getElementById('rw-orig');
  const rwNew = document.getElementById('rw-new');
  function updateSandbox() {
    const a = scoreContent(rwOrig.value).total;
    const b = scoreContent(rwNew.value).total;
    document.getElementById('rw-orig-score').textContent = `${a}/100`;
    document.getElementById('rw-new-score').textContent = `${b}/100`;
    const delta = b - a;
    document.getElementById('rw-sandbox-jump').innerHTML = `<s>${a}</s> &rarr; <span>${b}</span> (${delta >= 0 ? '+' : ''}${delta} pts)`;
  }
  rwOrig.value = REWRITES.hero.before;
  rwNew.value = REWRITES.hero.after;
  rwOrig.addEventListener('input', updateSandbox);
  rwNew.addEventListener('input', updateSandbox);

  /* ---------- 4. AI BOTS & ROBOTS.TXT ---------- */
  function renderBotMatrix() {
    document.getElementById('bot-matrix-body').innerHTML = BOTS.map((b) => {
      const allowed = !!state.botPolicy[b.token];
      const catBadge = b.category === 'Search & Citation' ? 'badge-emerald' : b.category === 'Live Fetcher' ? 'badge-sky' : 'badge-muted';
      return `
        <tr>
          <td><code style="color:var(--text);font-weight:600;">${esc(b.token)}</code></td>
          <td><span class="badge ${catBadge}">${esc(b.category)}</span></td>
          <td>${esc(b.role)}</td>
          <td style="text-align:right;">
            <button type="button" class="switch ${allowed ? 'on' : ''}" data-bot="${b.token}" role="switch" aria-checked="${allowed}" aria-label="Toggle ${b.token}"></button>
          </td>
        </tr>
      `;
    }).join('');
    document.querySelectorAll('[data-bot]').forEach((sw) => {
      sw.addEventListener('click', () => {
        const tok = sw.dataset.bot;
        state.botPolicy[tok] = !state.botPolicy[tok];
        saveState(); renderBotMatrix(); renderOverview();
      });
    });

    const lines = ['# Generated by CitePilot Studio v4.0 (Late-2026 AI Crawler Policy)', 'User-agent: *', 'Allow: /', ''];
    BOTS.forEach((b) => {
      lines.push(`User-agent: ${b.token}`);
      lines.push(state.botPolicy[b.token] ? 'Allow: /' : 'Disallow: /');
      lines.push('');
    });
    lines.push('Sitemap: https://yourdomain.com/sitemap.xml');
    document.getElementById('robots-output').textContent = lines.join('\n');
  }

  document.querySelectorAll('#bot-presets .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#bot-presets .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
      const mode = btn.dataset.botPreset;
      BOTS.forEach((b) => {
        if (mode === 'allow') state.botPolicy[b.token] = true;
        else if (mode === 'citation') state.botPolicy[b.token] = b.category !== 'Training Token';
        else if (mode === 'search') state.botPolicy[b.token] = b.category === 'Search & Citation';
        else if (mode === 'strict') state.botPolicy[b.token] = b.category !== 'Training Token';
      });
      saveState(); renderBotMatrix(); renderOverview(); toast(`Applied "${btn.textContent}" policy`);
    });
  });
  document.getElementById('btn-copy-robots').addEventListener('click', () => copy(document.getElementById('robots-output').textContent, 'robots.txt copied'));
  document.getElementById('btn-dl-robots').addEventListener('click', () => download('robots.txt', document.getElementById('robots-output').textContent, 'text/plain'));

  /* ---------- 5. PROMPT TRACKER ---------- */
  const STATUS_CYCLE = ['pending', 'missed', 'mentioned', 'cited'];
  const STATUS_LABELS = { cited: 'Cited', mentioned: 'Mentioned', missed: 'Not Cited', pending: 'Pending' };

  function renderPrompts() {
    const q = document.getElementById('pt-search').value.trim().toLowerCase();
    const filter = document.getElementById('pt-filter').value;
    const rows = state.prompts.filter((p) => {
      const okFilter = filter === 'all' || p.intent === filter;
      const okSearch = !q || p.text.toLowerCase().includes(q) || p.competitor.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
      return okFilter && okSearch;
    });
    document.getElementById('pt-count-badge').textContent = `${rows.length} of ${state.prompts.length} prompts`;
    renderSovCards('pt-sov-grid', computeMetrics().sov);

    document.getElementById('pt-table-body').innerHTML = rows.map((p) => `
      <tr>
        <td class="mono" style="font-size:11px;color:var(--text-3);">${esc(p.id)}</td>
        <td><span class="badge badge-muted">${esc(p.intent)}</span></td>
        <td><strong>${esc(p.text)}</strong></td>
        ${['chatgpt', 'perplexity', 'gemini', 'aio'].map((eng) => `
          <td><button type="button" class="status-cycle st-${p[eng]}" data-pid="${p.id}" data-eng="${eng}">${STATUS_LABELS[p[eng]]}</button></td>
        `).join('')}
        <td><input class="input" style="padding:4px 8px;font-size:12px;min-width:105px;" data-comp="${p.id}" value="${esc(p.competitor)}" /></td>
      </tr>
    `).join('');

    document.querySelectorAll('.status-cycle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = state.prompts.find((x) => x.id === btn.dataset.pid);
        if (!p) return;
        const cur = STATUS_CYCLE.indexOf(p[btn.dataset.eng]);
        p[btn.dataset.eng] = STATUS_CYCLE[(cur + 1) % STATUS_CYCLE.length];
        saveState(); renderPrompts(); renderOverview();
      });
    });
    document.querySelectorAll('[data-comp]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const p = state.prompts.find((x) => x.id === inp.dataset.comp);
        if (p) { p.competitor = inp.value.trim() || '—'; saveState(); }
      });
    });
  }
  document.getElementById('pt-search').addEventListener('input', renderPrompts);
  document.getElementById('pt-filter').addEventListener('change', renderPrompts);
  document.getElementById('btn-add-prompt').addEventListener('click', () => {
    const num = state.prompts.length + 1;
    state.prompts.unshift({
      id: `PR-${String(num).padStart(2, '0')}`,
      intent: 'Category Best',
      text: 'New buyer-intent prompt (click to edit competitor or status)',
      chatgpt: 'pending', perplexity: 'pending', gemini: 'pending', aio: 'pending', competitor: '—',
    });
    saveState(); renderPrompts(); renderOverview(); toast('Prompt added');
  });
  document.getElementById('btn-export-csv').addEventListener('click', () => {
    const head = 'prompt_id,intent_type,prompt_template,chatgpt,perplexity,gemini,google_aio,competitor_cited\n';
    const body = state.prompts.map((p) => [p.id, p.intent, `"${p.text.replace(/"/g, '""')}"`, p.chatgpt, p.perplexity, p.gemini, p.aio, `"${p.competitor.replace(/"/g, '""')}"`].join(',')).join('\n');
    download('citepilot-prompt-tracker.csv', head + body, 'text/csv');
    toast('CSV exported');
  });

  /* ---------- 6. PURE WHITE EDITORIAL PDF REPORT ---------- */
  function syncReportInputsFromState() {
    document.getElementById('rpt-in-agency').value = state.report.agency;
    document.getElementById('rpt-in-initials').value = state.report.initials;
    document.getElementById('rpt-in-client').value = state.report.client;
    document.getElementById('rpt-in-domain').value = state.report.domain;
    document.getElementById('rpt-in-note').value = state.report.note;
    document.getElementById('rpt-chk-bots').checked = state.report.showBots;
    document.getElementById('rpt-chk-pages').checked = state.report.showPages;
    document.getElementById('rpt-chk-roadmap').checked = state.report.showRoadmap;
    document.documentElement.style.setProperty('--report-accent', state.report.accent || '#047857');
    document.querySelectorAll('#rpt-swatches .swatch').forEach((s) => s.classList.toggle('active', s.dataset.color === state.report.accent));
  }

  function renderReport() {
    const m = computeMetrics();
    const r = state.report;
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const gRad = 52, gCirc = 2 * Math.PI * gRad;
    const gFill = (m.avg / 100) * gCirc;
    const gCol = m.avg >= 75 ? '#059669' : m.avg >= 50 ? '#d97706' : '#e11d48';

    document.documentElement.style.setProperty('--report-accent', r.accent || '#047857');

    document.getElementById('report-paper').innerHTML = `
      <header class="rpt-header">
        <div>
          <div class="rpt-agency-row">
            <span class="rpt-monogram">${esc((r.initials || 'NS').toUpperCase().slice(0, 3))}</span>
            <span class="rpt-agency-name">${esc(r.agency)}</span>
          </div>
          <h1 class="rpt-client">${esc(r.client)}</h1>
          <p class="rpt-meta">AEO &amp; GEO Technical Readiness Audit &middot; ${esc(r.domain)}</p>
        </div>
        <div class="rpt-doc-tag">
          <strong>Executive Report</strong>
          <div>${esc(today)}</div>
          <div>CitePilot Studio v4.0</div>
        </div>
      </header>

      <section class="rpt-exec-grid">
        <div class="rpt-gauge-box">
          <svg viewBox="0 0 132 132" width="132" height="132" style="transform:rotate(-90deg);">
            <circle cx="66" cy="66" r="${gRad}" fill="none" stroke="#e2e8f0" stroke-width="12"/>
            <circle cx="66" cy="66" r="${gRad}" fill="none" stroke="${gCol}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${gFill} ${gCirc}"/>
          </svg>
          <div class="rpt-gauge-center"><strong>${m.avg}</strong><span>Score / 100</span></div>
        </div>
        <div class="rpt-exec-copy">
          <h3>Executive Summary</h3>
          <p>${esc(r.note)}</p>
          <div class="rpt-kpi-strip">
            <div class="rpt-mini-kpi"><strong>${state.pages.length}</strong><span>Pages Audited</span></div>
            <div class="rpt-mini-kpi"><strong>${m.searchBotsAllowed}/${m.searchBotsTotal}</strong><span>Search Bots Open</span></div>
            <div class="rpt-mini-kpi"><strong>${m.citePct}%</strong><span>Prompt Citation Rate</span></div>
          </div>
        </div>
      </section>

      <section class="rpt-section">
        <h2 class="rpt-sec-title"><span class="rpt-sec-num">1</span> 6-Pillar Readiness Breakdown</h2>
        <div class="rpt-bars">
          ${m.pillars.map((p) => `
            <div class="rpt-bar-row">
              <div class="rpt-bar-top"><span>${esc(p.label)}</span><span>${p.score} / 100</span></div>
              <div class="rpt-bar-track"><div class="rpt-bar-fill" style="width:${p.score}%;background:${p.score >= 75 ? '#059669' : p.score >= 50 ? '#d97706' : '#e11d48'};"></div></div>
            </div>
          `).join('')}
        </div>
      </section>

      ${r.showBots ? `
      <section class="rpt-section">
        <h2 class="rpt-sec-title"><span class="rpt-sec-num">2</span> AI Crawler &amp; Search Access Compliance (13 Bots)</h2>
        <div class="rpt-table-wrap">
        <table class="rpt-table">
          <thead><tr><th>Token</th><th>Category</th><th>Role</th><th>Policy</th></tr></thead>
          <tbody>
            ${BOTS.map((b) => {
              const ok = !!state.botPolicy[b.token];
              return `<tr>
                <td><strong>${esc(b.token)}</strong></td>
                <td>${esc(b.category)}</td>
                <td>${esc(b.role)}</td>
                <td><span class="rpt-pill"><span class="rpt-dot" style="background:${ok ? '#059669' : '#64748b'};"></span>${ok ? 'Allowed' : 'Restricted'}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
        </div>
      </section>` : ''}

      ${r.showPages ? `
      <section class="rpt-section">
        <h2 class="rpt-sec-title"><span class="rpt-sec-num">3</span> Audited Page Scorecards</h2>
        <div class="rpt-table-wrap">
        <table class="rpt-table">
          <thead><tr><th>Page URL</th><th>Score</th><th>Words</th><th>JSON-LD</th><th>Top Priority Gap</th></tr></thead>
          <tbody>
            ${state.pages.map((p) => `<tr>
              <td class="url-cell"><strong>${esc(p.url)}</strong></td>
              <td><span class="rpt-pill"><span class="rpt-dot" style="background:${p.total >= 75 ? '#059669' : p.total >= 50 ? '#d97706' : '#e11d48'};"></span>${p.total}/100</span></td>
              <td>${p.words}</td>
              <td>${p.hasJsonLd ? 'Detected' : 'Missing'}</td>
              <td>${esc(p.topGap || '—')}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        </div>
      </section>` : ''}

      ${r.showRoadmap ? `
      <section class="rpt-section">
        <h2 class="rpt-sec-title"><span class="rpt-sec-num">4</span> 30-Day Implementation Roadmap</h2>
        <div class="rpt-roadmap">
          <div class="rpt-phase">
            <div class="rpt-phase-tag">Week 1 &middot; Unblock</div>
            <h4>Crawler &amp; Schema Basics</h4>
            <ul><li>Whitelist citation bots in Cloudflare/WAF</li><li>Publish clean robots.txt separation</li><li>Deploy validated JSON-LD scripts</li></ul>
          </div>
          <div class="rpt-phase">
            <div class="rpt-phase-tag">Week 2–3 &middot; Rewrite</div>
            <h4>Answer-First Money Pages</h4>
            <ul><li>Convert fluff intros to direct answers</li><li>Add transparent pricing &amp; comparisons</li><li>Stamp Last Updated freshness dates</li></ul>
          </div>
          <div class="rpt-phase">
            <div class="rpt-phase-tag">Week 4 &middot; Measure</div>
            <h4>Prompts &amp; Off-Site Signals</h4>
            <ul><li>Re-run 25-prompt baseline monthly</li><li>Build authentic Reddit/G2/list mentions</li><li>Monitor weekly bot regressions</li></ul>
          </div>
        </div>
      </section>` : ''}

      <footer class="rpt-footer">
        <span>Prepared by ${esc(r.agency)} for ${esc(r.client)}</span>
        <span>Technical readiness improves extractability; no tool guarantees AI rankings.</span>
      </footer>
    `;
  }

  ['rpt-in-agency', 'rpt-in-initials', 'rpt-in-client', 'rpt-in-domain', 'rpt-in-note'].forEach((id) => {
    document.getElementById(id).addEventListener('input', (e) => {
      const map = { 'rpt-in-agency': 'agency', 'rpt-in-initials': 'initials', 'rpt-in-client': 'client', 'rpt-in-domain': 'domain', 'rpt-in-note': 'note' };
      state.report[map[id]] = e.target.value;
      saveState(); renderReport();
    });
  });
  ['rpt-chk-bots', 'rpt-chk-pages', 'rpt-chk-roadmap'].forEach((id) => {
    document.getElementById(id).addEventListener('change', (e) => {
      const map = { 'rpt-chk-bots': 'showBots', 'rpt-chk-pages': 'showPages', 'rpt-chk-roadmap': 'showRoadmap' };
      state.report[map[id]] = e.target.checked;
      saveState(); renderReport();
    });
  });
  document.querySelectorAll('#rpt-swatches .swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      state.report.accent = sw.dataset.color;
      document.querySelectorAll('#rpt-swatches .swatch').forEach((x) => x.classList.toggle('active', x === sw));
      saveState(); renderReport();
    });
  });
  const doPrint = () => { gotoView('report'); setTimeout(() => window.print(), 120); };
  document.getElementById('btn-print-report').addEventListener('click', doPrint);
  document.getElementById('btn-print-report-2').addEventListener('click', doPrint);

  /* ---------- 7. KIT HUB ---------- */
  function renderKitHub() {
    document.getElementById('kit-cards-grid').innerHTML = KIT_RESOURCES.map((k, idx) => `
      <div class="res-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="badge badge-muted">${esc(k.badge)}</span>
        </div>
        <h3>${esc(k.title)}</h3>
        <p>${esc(k.desc)}</p>
        <div class="res-foot">
          <span class="mono" style="font-size:11px;color:var(--text-3);">${esc(k.file)}</span>
          <button type="button" class="btn btn-sm" data-kit-open="${idx}">View</button>
        </div>
      </div>
    `).join('');
    document.querySelectorAll('[data-kit-open]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = KIT_RESOURCES[Number(b.dataset.kitOpen)];
        document.getElementById('modal-title').textContent = k.title;
        document.getElementById('modal-body').innerHTML = `
          <p style="margin:0;color:var(--text-2);font-size:13px;">${esc(k.desc)}</p>
          <pre class="code-box">${esc(k.snippet)}</pre>
          ${IS_DEMO ? '<p style="margin:0;font-size:12px;color:#047857;">Full runnable files &amp; source code unlock inside CitePilot v4.0 ($19/mo Core / $49/mo Agency).</p>' : ''}
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="modal-copy-btn">Copy</button>
          </div>
        `;
        document.getElementById('modal-backdrop').classList.add('open');
        document.getElementById('modal-copy-btn').addEventListener('click', () => copy(k.snippet, 'Command copied'));
      });
    });
  }
  document.getElementById('modal-close').addEventListener('click', () => document.getElementById('modal-backdrop').classList.remove('open'));
  document.getElementById('modal-backdrop').addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') e.target.classList.remove('open'); });

  /* Import CLI report.json (supports exact cli/citepilot-audit.mjs schema) */
  function pct(obj, fallback) {
    if (obj && typeof obj === 'object' && obj.max > 0) {
      return Math.max(0, Math.min(100, Math.round((Number(obj.pts || 0) / Number(obj.max)) * 100)));
    }
    return fallback;
  }
  document.getElementById('import-json-input').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data.brand) state.report.client = data.brand;
        if (data.agency) state.report.agency = data.agency;
        if (Array.isArray(data.crawler_audit) && data.crawler_audit.length) {
          data.crawler_audit.forEach((b) => {
            if (b.token && Object.prototype.hasOwnProperty.call(state.botPolicy, b.token)) {
              const pol = String(b.policy || '').toLowerCase();
              state.botPolicy[b.token] = !pol.includes('disallow') && !pol.includes('blocked');
            }
          });
        }
        if (Array.isArray(data.pages) && data.pages.length) {
          try {
            const u = new URL(data.pages[0].url);
            state.report.domain = u.hostname;
          } catch {}
          state.pages = data.pages.map((p) => {
            const total = Number(p.score ?? p.total ?? 0);
            const sig = p.signals || {};
            const words = Number(sig.word_count ?? p.word_count ?? p.words ?? 0);
            const jsonLdTypes = Array.isArray(sig.json_ld_types) ? sig.json_ld_types : [];
            const hasJsonLd = jsonLdTypes.length > 0 || !!(p.has_json_ld ?? p.hasJsonLd);
            const pl = p.pillars || {};
            return {
              url: p.url || p.path || 'https://imported-page',
              total,
              words,
              hasJsonLd,
              topGap: (p.gaps && p.gaps[0]) || p.top_gap || 'No major gaps flagged',
              pillars: [
                { key: 'crawl', label: 'Crawl & Structure', score: pct(pl.crawlability, total) },
                { key: 'answer', label: 'Answer-First Opening', score: pct(pl.answer_first_aeo, total) },
                { key: 'schema', label: 'JSON-LD Entity Schema', score: pct(pl.schema_markup, hasJsonLd ? 95 : 0) },
                { key: 'facts', label: 'Factual & Number Density', score: pct(pl.information_gain_geo, total) },
                { key: 'compare', label: 'Comparison & Pricing Clarity', score: sig.table_count > 0 ? 90 : (sig.numeric_fact_hits > 3 ? 65 : 35) },
                { key: 'trust', label: 'Trust & Freshness Signals', score: pct(pl.entity_clarity, total) },
              ],
            };
          });
        }
        saveState(); syncReportInputsFromState(); renderBotMatrix(); renderOverview(); renderAuditTable(); renderReport();
        toast(`Imported ${file.name} (${state.pages.length} real pages)`);
      } catch {
        toast('Could not parse report.json — check JSON syntax');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  /* Export workspace backup JSON */
  document.getElementById('btn-export-workspace').addEventListener('click', () => {
    download('citepilot-workspace-backup.json', JSON.stringify(state, null, 2), 'application/json');
    toast('Backup JSON downloaded');
  });

  /* Boot */
  auditUrl.value = AUDIT_PRESETS.saas.url;
  auditInput.value = AUDIT_PRESETS.saas.text;
  runLiveAudit();
  renderAuditTable();
  updateAvgLiftBadge();
  renderRewrite('hero');
  updateSandbox();
  renderBotMatrix();
  renderPrompts();
  syncReportInputsFromState();
  renderReport();
  renderKitHub();
  renderOverview();
})();

/* Edition badge */
(function(){ const ed = window.CITEPILOT_EDITION; const el = document.getElementById("sidebar-edition-sub"); if (el) { if (ed === "core") el.textContent = "Core Edition · v4.0"; else if (ed === "agency") el.textContent = "Agency Bundle · v4.0"; else if (window.CITEPILOT_DEMO_MODE) el.textContent = "Interactive Demo · v4.0"; } })();
