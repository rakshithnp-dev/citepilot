/* =====================================================================
   CITEPILOT AI BRAND LOGOS + 3D MOTION & CONVERSION INTERACTIONS
   Zero dependencies · 60fps transform/opacity only · Honors reduced motion
   ===================================================================== */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Crisp, minimal vector marks for AI search engines, personal agents & infra */
  const LOGOS = {
    openai: {
      name: 'OpenAI / ChatGPT',
      sub: 'Search & Dots',
      hue: '#10a37f',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8a4.5 4.5 0 0 1 4.1 2.7 4.5 4.5 0 0 1 3.7 6.3 4.5 4.5 0 0 1-1.9 6.2 4.5 4.5 0 0 1-5.9 3.2A4.5 4.5 0 0 1 7.9 18.5a4.5 4.5 0 0 1-3.7-6.3 4.5 4.5 0 0 1 1.9-6.2A4.5 4.5 0 0 1 12 2.8Z"/><circle cx="12" cy="12" r="2.2"/></svg>',
    },
    claude: {
      name: 'Claude',
      sub: 'Anthropic',
      hue: '#c96a42',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>',
    },
    perplexity: {
      name: 'Perplexity',
      sub: 'Citations',
      hue: '#1d7e8d',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.5v19M4.5 6.5l7.5 5 7.5-5v11l-7.5-5-7.5 5v-11Z"/><path d="M7.5 2.5v6M16.5 2.5v6"/></svg>',
    },
    gemini: {
      name: 'Gemini',
      sub: 'AI Overviews',
      hue: '#2563eb',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z"/></svg>',
    },
    grok: {
      name: 'Grok Bot',
      sub: 'xAI',
      hue: '#111312',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.5 19.5 19.5 4.5"/><circle cx="12" cy="12" r="8"/></svg>',
    },
    muse: {
      name: 'Meta Muse',
      sub: 'Personal Agent',
      hue: '#0866ff',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 13c0-3.2 2.2-5.8 4.4-5.8 1.9 0 2.9 1.6 3.6 3.2.7-1.6 1.7-3.2 3.6-3.2C17.8 7.2 20 9.8 20 13c0 2.5-1.3 4.2-2.9 4.2-1.8 0-3-1.8-5.1-5.2-2.1 3.4-3.3 5.2-5.1 5.2C5.3 17.2 4 15.5 4 13Z"/></svg>',
    },
    dots: {
      name: 'OpenAI Dots',
      sub: 'Cloud Agent',
      hue: '#047857',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="7" cy="12" r="2.6"/><circle cx="12" cy="7" r="2.6"/><circle cx="17" cy="12" r="2.6"/><circle cx="12" cy="17" r="2.6"/></svg>',
    },
    instinct: {
      name: 'Instinct',
      sub: 'Ambient Agent',
      hue: '#0f766e',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h3.5l2.5-6 4 12 2.5-6H21"/></svg>',
    },
    hark: {
      name: 'Hark Agent',
      sub: 'Web Bot Auth',
      hue: '#475569',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4.5 6.5v5.2c0 4.6 3.1 8.3 7.5 9.3 4.4-1 7.5-4.7 7.5-9.3V6.5L12 3Z"/><path d="m8.8 12 2.1 2.1 4.4-4.4"/></svg>',
    },
    apple: {
      name: 'Apple Intelligence',
      sub: 'Applebot',
      hue: '#111312',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M15.6 12.6c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.4 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.5 2 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2.1-.8-2.1-3Zm-2-6c.5-.7.9-1.6.8-2.6-.8 0-1.8.5-2.3 1.2-.5.6-.9 1.5-.8 2.5.9.1 1.8-.4 2.3-1.1Z"/></svg>',
    },
    google: {
      name: 'Google-Agent',
      sub: 'Official IP List',
      hue: '#2563eb',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 12h-7"/></svg>',
    },
    cloudflare: {
      name: 'Cloudflare',
      sub: 'Edge WAF',
      hue: '#d97706',
      svg: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M6.5 17h11a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 7.4 9.5 3.8 3.8 0 0 0 6.5 17Z"/></svg>',
    },
  };

  window.CITEPILOT_LOGOS = LOGOS;

  /* 1. Populate Kinetic AI Logo Marquee */
  const marqueeItems = ['openai', 'claude', 'perplexity', 'gemini', 'muse', 'dots', 'grok', 'google', 'instinct', 'hark', 'apple'];
  const buildTrack = () => marqueeItems.map((k) => {
    const l = LOGOS[k];
    return `<span class="ai-brand-chip" style="--brand-hue:${l.hue};">${l.svg}<span>${l.name}</span><small>${l.sub}</small></span>`;
  }).join('');
  const ta = document.getElementById('ai-logo-track-a');
  const tb = document.getElementById('ai-logo-track-b');
  if (ta && tb) {
    const html = buildTrack();
    ta.innerHTML = html;
    tb.innerHTML = html;
  }

  /* Populate 3D Layer Stack mini logos */
  const fillLayerLogos = (id, keys) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = keys.map((k) => {
      const l = LOGOS[k];
      return `<span class="agent-logo-box" style="--brand-hue:${l.hue};" title="${l.name}">${l.svg}</span>`;
    }).join('');
  };
  fillLayerLogos('s3d-logos-0', ['openai', 'claude', 'perplexity', 'gemini', 'grok', 'cloudflare']);
  fillLayerLogos('s3d-logos-1', ['openai', 'perplexity', 'gemini', 'claude']);
  fillLayerLogos('s3d-logos-2', ['muse', 'dots', 'grok', 'google', 'instinct', 'hark']);

  /* Footer infra subtle icon accent */
  const fInfra = document.getElementById('footer-infra');
  if (fInfra) {
    fInfra.innerHTML = `<span>${LOGOS.cloudflare.svg} Cloudflare Edge</span><span>&middot;</span><span>Dodo Payments MoR</span><span>&middot;</span><a href="terms.html" style="text-decoration:underline;text-underline-offset:3px;">Terms of Service</a><span>&middot;</span><a href="privacy.html" style="text-decoration:underline;text-underline-offset:3px;">Privacy Policy</a>`;
  }

  /* 2. Quick-Try 1-Click Live Audit Chips */
  document.querySelectorAll('[data-quick-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('rx-live-url');
      const go = document.getElementById('btn-rx-live-audit');
      if (!input || !go) return;
      input.value = btn.dataset.quickUrl;
      go.click();
    });
  });

  /* 3. Interactive 3D Exploded Layer Stack */
  const setLayer = (idx) => {
    document.querySelectorAll('.s3d-layer').forEach((el) => el.classList.toggle('is-active', el.dataset.layer === String(idx)));
    document.querySelectorAll('.s3d-pick').forEach((el) => el.classList.toggle('is-active', el.dataset.layerPick === String(idx)));
  };
  document.querySelectorAll('.s3d-layer').forEach((el) => {
    el.addEventListener('mouseenter', () => setLayer(el.dataset.layer));
    el.addEventListener('click', () => setLayer(el.dataset.layer));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLayer(el.dataset.layer); }
    });
  });
  document.querySelectorAll('.s3d-pick').forEach((el) => {
    el.addEventListener('mouseenter', () => setLayer(el.dataset.layerPick));
    el.addEventListener('click', () => setLayer(el.dataset.layerPick));
  });

  /* 4. Interactive Agency ROI Calculator (illustrative only) */
  const roiClients = document.getElementById('roi-clients');
  const roiPrice = document.getElementById('roi-price');
  function updateRoi() {
    if (!roiClients || !roiPrice) return;
    const c = Number(roiClients.value) || 2;
    const p = Number(roiPrice.value) || 497;
    const gross = c * p;
    const monthsCovered = Math.max(1, Math.floor(p / 49));
    document.getElementById('roi-clients-val').textContent = `${c} client${c === 1 ? '' : 's'}`;
    document.getElementById('roi-price-val').textContent = `$${p.toLocaleString()}`;
    document.getElementById('roi-total').textContent = `$${gross.toLocaleString()}`;
    document.getElementById('roi-note').textContent = `vs. $49/mo Agency license — 1 audit covers ${monthsCovered} month${monthsCovered === 1 ? '' : 's'}. Illustrative only; not guaranteed income.`;
  }
  if (roiClients && roiPrice) {
    roiClients.addEventListener('input', updateRoi);
    roiPrice.addEventListener('input', updateRoi);
    updateRoi();
  }

  /* 5. Scroll Progress Hairline + Sticky Conversion Dock */
  const progressBar = document.getElementById('scroll-progress');
  const dock = document.getElementById('sticky-dock');
  let dockDismissed = false;
  const dockClose = document.getElementById('sticky-dock-close');
  if (dockClose && dock) {
    dockClose.addEventListener('click', () => {
      dockDismissed = true;
      dock.classList.remove('is-shown');
    });
  }
  function onScroll() {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
    if (dock && !dockDismissed) {
      dock.classList.toggle('is-shown', window.scrollY > 560 && pct < 96);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 6. Billing Toggle Micro-Crossfade */
  document.querySelectorAll('.bill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.price-big').forEach((el) => {
        el.classList.add('is-swap');
        setTimeout(() => el.classList.remove('is-swap'), 170);
      });
    });
  });

  /* 7. Scroll Reveal Choreography */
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
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  /* 8. Pointer-Driven 3D Tilt + Moving Specular Sheen (Desktop pointers only) */
  const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!prefersReduced && hasFinePointer) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 6;
        const ry = (px - 0.5) * 6;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    /* Subtle Hero 3D Perspective (pauses when interacting with inputs/textareas) */
    const rx = document.getElementById('rx-widget');
    if (rx) {
      rx.addEventListener('mousemove', (e) => {
        if (e.target.closest('input, textarea, button, pre')) {
          rx.style.transform = '';
          return;
        }
        const r = rx.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        rx.style.transform = `rotateX(${((0.5 - py) * 2.2).toFixed(2)}deg) rotateY(${((px - 0.5) * 2.2).toFixed(2)}deg)`;
      });
      rx.addEventListener('mouseleave', () => {
        rx.style.transform = '';
      });
    }
  }

  /* 9. Smooth Score Numeral Counter Tween (MutationObserver on #rx-score-num) */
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
        const dur = 420;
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
