/* =====================================================================
   CITEPILOT — OFFICIAL BRAND LOGOS + CALM INTERACTIONS
   SVGs sourced verbatim from simple-icons & @lobehub/icons-static-svg
   (also stored in /assets/logos/*.svg). Zero hand-drawn fake icons.
   ===================================================================== */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LOGOS = {
    openai: {
      name: 'ChatGPT',
      sub: 'ChatGPT & Dots',
      hue: '#10A37F',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>",
    },
    dots: {
      name: 'ChatGPT Dots',
      sub: 'Cloud Agent',
      hue: '#0F766E',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>",
    },
    claude: {
      name: 'Claude',
      sub: 'Anthropic',
      hue: '#D97757',
      svg: '<img class="official-raster" src="assets/logos/claude-color.svg" alt="Claude" />',
    },
    perplexity: {
      name: 'Perplexity',
      sub: 'AI Search',
      hue: '#22B8CD',
      svg: '<img class="official-raster" src="assets/logos/perplexity-color.svg" alt="Perplexity" />',
    },
    gemini: {
      name: 'Gemini',
      sub: 'AI Overviews',
      hue: '#4285F4',
      svg: '<img class="official-raster" src="assets/logos/gemini-color.svg" alt="Gemini" />',
    },
    google: {
      name: 'Google-Agent',
      sub: 'Google',
      hue: '#4285F4',
      svg: '<img class="official-raster" src="assets/logos/google-color.svg" alt="Google-Agent" />',
    },
    meta: {
      name: 'Meta',
      sub: 'Meta Crawler',
      hue: '#0467DF',
      svg: '<img class="official-raster" src="assets/logos/meta-color.svg" alt="Meta" />',
    },
    muse: {
      name: 'Meta Muse',
      sub: 'Meta',
      hue: '#0064E0',
      svg: '<img class="official-raster" src="assets/logos/meta-muse.png" alt="Meta Muse" />',
    },
    grok: {
      name: 'Grok Bot',
      sub: 'xAI',
      hue: '#111312',
      svg: '<img class="official-raster official-app-icon" src="assets/logos/grok-bot.png" alt="Grok Bot" />',
    },
    xai: {
      name: 'xAI',
      sub: 'xAI-SearchBot',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6.469 8.776L16.512 23h-4.464L2.005 8.776H6.47zm-.004 7.9l2.233 3.164L6.467 23H2l4.465-6.324zM22 2.582V23h-3.659V7.764L22 2.582zM22 1l-9.952 14.095-2.233-3.163L17.533 1H22z\"></path></svg>",
    },
    apple: {
      name: 'Apple',
      sub: 'Applebot',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701\"/></svg>",
    },
    cloudflare: {
      name: 'Cloudflare',
      sub: 'Edge WAF',
      hue: '#F38020',
      svg: '<img class="official-raster" src="assets/logos/cloudflare-color.svg" alt="Cloudflare" />',
    },
    deepseek: {
      name: 'DeepSeek',
      sub: 'Global LLM',
      hue: '#4D6BFE',
      svg: '<img class="official-raster" src="assets/logos/deepseek-color.svg" alt="DeepSeek" />',
    },
    qwen: {
      name: 'Qwen',
      sub: 'Alibaba',
      hue: '#615CED',
      svg: '<img class="official-raster" src="assets/logos/qwen-color.svg" alt="Qwen" />',
    },
    copilot: {
      name: 'Copilot',
      sub: 'Microsoft',
      hue: '#0078D4',
      svg: '<img class="official-raster" src="assets/logos/copilot-color.svg" alt="Microsoft Copilot" />',
    },
    mistral: {
      name: 'Mistral',
      sub: 'Le Chat',
      hue: '#FA520F',
      svg: '<img class="official-raster" src="assets/logos/mistral-color.svg" alt="Mistral" />',
    },
    kimi: {
      name: 'Kimi',
      sub: 'Moonshot AI',
      hue: '#111312',
      svg: '<img class="official-raster" src="assets/logos/kimi-color.svg" alt="Kimi" />',
    },
    doubao: {
      name: 'Doubao',
      sub: 'ByteDance',
      hue: '#2563EB',
      svg: '<img class="official-raster" src="assets/logos/doubao-color.svg" alt="Doubao" />',
    },
    cohere: {
      name: 'Cohere',
      sub: 'Command',
      hue: '#39594D',
      svg: '<img class="official-raster" src="assets/logos/cohere-color.svg" alt="Cohere" />',
    },
    instinct: {
      name: 'Instinct',
      sub: 'Spear Street',
      hue: '#111312',
      svg: '<img class="official-raster" src="assets/logos/instinct.png" alt="Instinct" />',
    },
    hark: {
      name: 'Hark Agent',
      sub: 'Hark Labs',
      hue: '#111312',
      svg: '<img class="official-raster" src="assets/logos/hark.png" alt="Hark Agent" />',
    },
  };

  window.CITEPILOT_LOGOS = LOGOS;

  /* 1. Seamless Sideways Official Full-Color AI Models & Personal Agents Marquee (17 brands) */
  const rowKeys = [
    'openai', 'claude', 'gemini', 'deepseek', 'qwen', 'perplexity', 'copilot',
    'mistral', 'kimi', 'doubao', 'cohere', 'muse', 'dots', 'grok', 'google',
    'instinct', 'hark',
  ];
  const buildLogoRow = () => rowKeys.map((k) => {
    const l = LOGOS[k];
    return '<span class="official-brand-item" style="--brand-hue:' + l.hue + ';">' + l.svg + '<span>' + l.name + '</span></span>';
  }).join('');
  const rowEl = document.getElementById('official-logo-row');
  const rowElB = document.getElementById('official-logo-row-b');
  const rowMarkup = buildLogoRow();
  if (rowEl) rowEl.innerHTML = rowMarkup;
  if (rowElB) rowElB.innerHTML = rowMarkup;

  /* 2. Populate 3-Layer Stack with real official color logos */
  const fillLayerLogos = (id, keys) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = keys.map((k) => {
      const l = LOGOS[k];
      return '<span class="agent-logo-box" style="--brand-hue:' + l.hue + ';" title="' + l.name + '">' + l.svg + '</span>';
    }).join('');
  };
  fillLayerLogos('s3d-logos-0', ['openai', 'claude', 'perplexity', 'gemini', 'copilot', 'mistral', 'deepseek', 'cohere', 'cloudflare']);
  fillLayerLogos('s3d-logos-1', ['openai', 'claude', 'gemini', 'deepseek', 'qwen', 'perplexity', 'kimi', 'doubao']);
  fillLayerLogos('s3d-logos-2', ['muse', 'dots', 'grok', 'google', 'instinct', 'hark']);

  /* 3. Footer infra badge (official Cloudflare mark) + Free Tool tab deep-linking */
  const cfMark = document.getElementById('footer-cf-mark');
  if (cfMark) {
    cfMark.innerHTML = LOGOS.cloudflare.svg + ' Cloudflare Edge';
  }
  const openFreeTool = (tool, scroll) => {
    const btn = document.querySelector('.tab-btn[data-tool="' + tool + '"]');
    if (!btn) return;
    btn.click();
    if (scroll) {
      const sec = document.getElementById('tools');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  document.querySelectorAll('[data-open-tool]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const tool = link.dataset.openTool;
      if (!tool || !document.querySelector('.tab-btn[data-tool="' + tool + '"]')) return;
      e.preventDefault();
      openFreeTool(tool, true);
    });
  });
  const initTool = new URLSearchParams(window.location.search).get('tool');
  if (initTool) {
    setTimeout(() => openFreeTool(initTool, window.location.hash === '#tools'), 60);
  }

  /* 4. Quick-Try 1-Click Live Audit Chips */
  document.querySelectorAll('[data-quick-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('rx-live-url');
      const go = document.getElementById('btn-rx-live-audit');
      if (!input || !go) return;
      input.value = btn.dataset.quickUrl;
      go.click();
    });
  });

  /* 5. Interactive 3-Layer Stack — click any card or button to bring it to the front */
  const SLOT_ORDER = {
    '0': { '0': 'front', '1': 'mid', '2': 'back' },
    '1': { '1': 'front', '2': 'mid', '0': 'back' },
    '2': { '2': 'front', '1': 'mid', '0': 'back' },
  };
  const setLayer = (idx) => {
    const key = String(idx);
    const map = SLOT_ORDER[key] || SLOT_ORDER['2'];
    document.querySelectorAll('.s3d-layer').forEach((el) => {
      const id = el.dataset.layer;
      const active = id === key;
      el.dataset.slot = map[id] || 'back';
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('.s3d-pick').forEach((el) => {
      const active = el.dataset.layerPick === key;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };
  setLayer('2');
  document.querySelectorAll('.s3d-layer').forEach((el) => {
    el.addEventListener('click', () => setLayer(el.dataset.layer));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLayer(el.dataset.layer); }
    });
  });
  document.querySelectorAll('.s3d-pick').forEach((el) => {
    el.addEventListener('click', () => setLayer(el.dataset.layerPick));
  });

  /* 6. Agency ROI Calculator (illustrative only) */
  const roiClients = document.getElementById('roi-clients');
  const roiPrice = document.getElementById('roi-price');
  function updateRoi() {
    if (!roiClients || !roiPrice) return;
    const c = Number(roiClients.value) || 2;
    const p = Number(roiPrice.value) || 497;
    const gross = c * p;
    const monthsCovered = Math.max(1, Math.floor(p / 49));
    document.getElementById('roi-clients-val').textContent = c + ' client' + (c === 1 ? '' : 's');
    document.getElementById('roi-price-val').textContent = '$' + p.toLocaleString();
    document.getElementById('roi-total').textContent = '$' + gross.toLocaleString();
    document.getElementById('roi-note').textContent = 'vs. $49/mo Agency license — 1 audit covers ' + monthsCovered + ' month' + (monthsCovered === 1 ? '' : 's') + '. Illustrative only; not guaranteed income.';
  }
  if (roiClients && roiPrice) {
    roiClients.addEventListener('input', updateRoi);
    roiPrice.addEventListener('input', updateRoi);
    updateRoi();
  }

  /* 7. Minimal 2px Scroll Progress Hairline */
  const progressBar = document.getElementById('scroll-progress');
  function onScroll() {
    if (!progressBar) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    progressBar.style.width = pct.toFixed(1) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 8. Billing Toggle Crossfade */
  document.querySelectorAll('.bill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.price-big').forEach((el) => {
        el.classList.add('is-swap');
        setTimeout(() => el.classList.remove('is-swap'), 160);
      });
    });
  });

  /* 9. Subtle Scroll Reveal */
  document.querySelectorAll('.band .section-head, .bench-kpis, .table-card, .tool-card, .showcase-grid, .pricing-grid, .guarantee-bar, .honesty-grid, .faq-list').forEach((el) => {
    el.classList.add('reveal');
  });
  if (prefersReduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  /* 10. Score Counter Tween (MutationObserver on #rx-score-num) */
  if (!prefersReduced) {
    const scoreEl = document.getElementById('rx-score-num');
    let rafId = null;
    let lastVal = Number(scoreEl?.textContent || 0);
    if (scoreEl && 'MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        const target = Number(scoreEl.textContent);
        if (!Number.isFinite(target) || target === lastVal) return;
        const start = lastVal;
        lastVal = target;
        if (rafId) cancelAnimationFrame(rafId);
        mo.disconnect();
        const t0 = performance.now();
        const dur = 360;
        const step = (now) => {
          const k = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - k, 3);
          scoreEl.textContent = String(Math.round(start + (target - start) * ease));
          if (k < 1) rafId = requestAnimationFrame(step);
          else {
            scoreEl.textContent = String(target);
            mo.observe(scoreEl, { childList: true, characterData: true, subtree: true });
          }
        };
        rafId = requestAnimationFrame(step);
      });
      mo.observe(scoreEl, { childList: true, characterData: true, subtree: true });
    }
  }
})();
