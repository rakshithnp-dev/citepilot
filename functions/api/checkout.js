/**
 * CitePilot — Dodo Payments Checkout Session Endpoint (Cloudflare Pages Function)
 *
 * Route: POST /api/checkout
 * Request JSON: { plan: "core" | "agency", cycle: "monthly" | "yearly", email?: string, name?: string }
 * Response JSON: { checkout_url: "https://..." }
 *
 * Required Cloudflare Pages encrypted secrets / env vars (SERVER-SIDE ONLY):
 *   DODO_PAYMENTS_API_KEY          Secret API key (dodo_test_... or dodo_live_...)
 *   DODO_PAYMENTS_ENVIRONMENT      "live_mode" or "test_mode" (defaults to "test_mode")
 *   DODO_PRODUCT_CORE_MONTHLY      pdt_... for Core monthly ($19/mo)
 *   DODO_PRODUCT_CORE_YEARLY       pdt_... for Core yearly ($180/yr)
 *   DODO_PRODUCT_AGENCY_MONTHLY    pdt_... for Agency monthly ($49/mo)
 *   DODO_PRODUCT_AGENCY_YEARLY     pdt_... for Agency yearly ($468/yr)
 *   PUBLIC_APP_URL                 Optional, defaults to "https://citepilot-ai.pages.dev"
 *
 * Security guarantees:
 * - API key never leaves the server and is never returned in responses or errors.
 * - Client cannot specify product_id or price; only allowlisted plan + cycle slugs map server-side.
 * - Defaults strictly to test_mode if DODO_PAYMENTS_ENVIRONMENT is missing or not "live_mode".
 */

const ALLOWED_ORIGINS = [
  'https://citepilot-ai.pages.dev',
  'https://rakshithnp-dev.github.io',
];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allow = origin && isAllowedOrigin(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
}

function resolveProductId(env, plan, cycle) {
  const keyMap = {
    'core:monthly': env.DODO_PRODUCT_CORE_MONTHLY,
    'core:yearly': env.DODO_PRODUCT_CORE_YEARLY,
    'agency:monthly': env.DODO_PRODUCT_AGENCY_MONTHLY,
    'agency:yearly': env.DODO_PRODUCT_AGENCY_YEARLY,
  };
  const id = String(keyMap[`${plan}:${cycle}`] || '').trim();
  return id.startsWith('pdt_') ? id : '';
}

function jsonResponse(body, status, headers) {
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestOptions(context) {
  const headers = corsHeaders(context.request);
  return new Response(null, { status: 204, headers });
}

export async function onRequestPost(context) {
  const { request, env = {} } = context;
  const headers = corsHeaders(request);

  const origin = request.headers.get('Origin') || '';
  if (origin && !isAllowedOrigin(origin)) {
    return jsonResponse({ error: 'Origin not allowed.' }, 403, headers);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, headers);
  }

  const plan = String(body?.plan || '').trim().toLowerCase();
  const cycle = String(body?.cycle || '').trim().toLowerCase();
  if ((plan !== 'core' && plan !== 'agency') || (cycle !== 'monthly' && cycle !== 'yearly')) {
    return jsonResponse({ error: 'Invalid plan or billing cycle.' }, 400, headers);
  }

  const apiKey = String(env.DODO_PAYMENTS_API_KEY || '').trim();
  const productId = resolveProductId(env, plan, cycle);
  if (!apiKey || !productId) {
    return jsonResponse(
      { error: 'Checkout is finishing setup. Please try again shortly.', code: 'CHECKOUT_NOT_CONFIGURED' },
      503,
      headers,
    );
  }

  const isLive = env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode';
  const baseUrl = isLive ? 'https://live.dodopayments.com' : 'https://test.dodopayments.com';
  const appUrl = String(env.PUBLIC_APP_URL || 'https://citepilot-ai.pages.dev').replace(/\/$/, '');

  const payload = {
    product_cart: [{ product_id: productId, quantity: 1 }],
    metadata: {
      plan,
      billing_cycle: cycle,
      source: 'citepilot-web',
    },
    feature_flags: {
      allow_discount_code: true,
      allow_tax_id: true,
    },
    return_url: `${appUrl}/checkout-success.html`,
  };

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 100) : '';
  if (email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return jsonResponse({ error: 'Please enter a valid email address.' }, 400, headers);
    }
    payload.customer = name ? { email, name } : { email };
  }

  try {
    const res = await fetch(`${baseUrl}/checkouts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      // Never echo upstream body/headers back to client (could leak config details).
      return jsonResponse(
        { error: 'Unable to start checkout right now. Please try again.', code: 'CHECKOUT_UPSTREAM_ERROR' },
        502,
        headers,
      );
    }

    const data = await res.json();
    const checkoutUrl = typeof data?.checkout_url === 'string' ? data.checkout_url : '';
    if (!checkoutUrl || !/^https:\/\//i.test(checkoutUrl)) {
      return jsonResponse({ error: 'Invalid checkout session response.' }, 502, headers);
    }

    return jsonResponse({ checkout_url: checkoutUrl }, 200, headers);
  } catch {
    return jsonResponse(
      { error: 'Could not reach payment provider. Please try again.', code: 'CHECKOUT_NETWORK_ERROR' },
      502,
      headers,
    );
  }
}

export async function onRequest(context) {
  if (context.request.method === 'OPTIONS') return onRequestOptions(context);
  if (context.request.method === 'POST') return onRequestPost(context);
  return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405, corsHeaders(context.request));
}
