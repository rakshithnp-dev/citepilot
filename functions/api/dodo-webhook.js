/**
 * CitePilot — Dodo Payments Webhook Handler (Cloudflare Pages Function, Web Crypto)
 *
 * Route: POST /api/dodo-webhook
 * Verifies Standard Webhooks HMAC-SHA256 signatures on the EXACT raw request body
 * (webhook-id.webhook-timestamp.rawBody) with 5-minute replay tolerance and
 * constant-time comparison, then optionally forwards atomically to Amplify Gen 3
 * apply_dodo_event RPC when AMPLIFY_BACKEND_URL + AMPLIFY_BACKEND_SECRET_KEY are set.
 *
 * Required Cloudflare Pages encrypted secrets / env vars (SERVER-SIDE ONLY):
 *   DODO_PAYMENTS_WEBHOOK_KEY   (or DODO_WEBHOOK_SECRET) — whsec_...
 *   DODO_PRODUCT_CORE_IDS       Comma-separated Core product IDs (monthly + yearly)
 *   DODO_PRODUCT_AGENCY_IDS     Comma-separated Agency product IDs (monthly + yearly)
 *   DODO_PRODUCT_YEARLY_IDS     Comma-separated yearly product IDs
 *   AMPLIFY_BACKEND_URL         Optional Amplify Gen 3 backend HTTPS URL
 *   AMPLIFY_BACKEND_SECRET_KEY  Optional service-role secret key (server-side ONLY)
 */

const MAX_AGE_SECONDS = 300;
const encoder = new TextEncoder();

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function timingSafeEqualBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyDodoSignatureWeb({
  rawBody,
  webhookId,
  webhookTimestamp,
  webhookSignature,
  secret,
  nowSec,
}) {
  if (!secret) throw new Error('Webhook signing secret is not configured.');
  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return { valid: false, reason: 'Missing Standard Webhooks headers.' };
  }
  const ts = Number(webhookTimestamp);
  const current = typeof nowSec === 'number' ? nowSec : Math.floor(Date.now() / 1000);
  if (!Number.isFinite(ts) || Math.abs(current - ts) > MAX_AGE_SECONDS) {
    return { valid: false, reason: 'Webhook timestamp outside 5-minute tolerance.' };
  }

  const secretKey = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  let keyBytes;
  try {
    keyBytes = base64ToBytes(secretKey);
  } catch {
    throw new Error('Invalid webhook signing secret encoding.');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const sigBuffer = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(signedContent));
  const expected = new Uint8Array(sigBuffer);

  const candidates = String(webhookSignature)
    .trim()
    .split(/\s+/)
    .filter((p) => p.startsWith('v1,'))
    .map((p) => p.slice(3));

  for (const candidate of candidates) {
    let candidateBytes;
    try {
      candidateBytes = base64ToBytes(candidate);
    } catch {
      continue;
    }
    if (timingSafeEqualBytes(candidateBytes, expected)) {
      return { valid: true };
    }
  }
  return { valid: false, reason: 'Invalid HMAC-SHA256 webhook signature.' };
}

function splitIds(val) {
  return String(val || '').split(',').map((s) => s.trim()).filter(Boolean);
}

function resolvePlan(env, productId) {
  const id = String(productId || '').trim();
  if (!id) return null;
  const agency = [
    ...splitIds(env.DODO_PRODUCT_AGENCY_IDS),
    String(env.DODO_PRODUCT_AGENCY_MONTHLY || '').trim(),
    String(env.DODO_PRODUCT_AGENCY_YEARLY || '').trim(),
  ].filter(Boolean);
  const core = [
    ...splitIds(env.DODO_PRODUCT_CORE_IDS),
    String(env.DODO_PRODUCT_CORE_MONTHLY || '').trim(),
    String(env.DODO_PRODUCT_CORE_YEARLY || '').trim(),
  ].filter(Boolean);
  if (agency.includes(id)) return 'agency';
  if (core.includes(id)) return 'core';
  return null;
}

function resolveBillingCycle(env, productId) {
  const id = String(productId || '').trim();
  if (!id) return null;
  const yearly = [
    ...splitIds(env.DODO_PRODUCT_YEARLY_IDS),
    String(env.DODO_PRODUCT_CORE_YEARLY || '').trim(),
    String(env.DODO_PRODUCT_AGENCY_YEARLY || '').trim(),
  ].filter(Boolean);
  return yearly.includes(id) ? 'yearly' : 'monthly';
}

export function mapSubscriptionStatus(eventType) {
  switch (eventType) {
    case 'subscription.active':
    case 'subscription.renewed':
    case 'subscription.plan_changed':
    case 'payment.succeeded':
      return 'active';
    case 'subscription.on_hold':
    case 'subscription.paused':
    case 'payment.failed':
      return 'on_hold';
    case 'subscription.cancelled':
    case 'refund.succeeded':
      return 'cancelled';
    case 'subscription.expired':
      return 'expired';
    default:
      return null;
  }
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestPost(context) {
  const { request, env = {} } = context;
  const rawBody = await request.text();
  const webhookId = request.headers.get('webhook-id') || '';
  const webhookTimestamp = request.headers.get('webhook-timestamp') || '';
  const webhookSignature = request.headers.get('webhook-signature') || '';
  const secret = String(env.DODO_PAYMENTS_WEBHOOK_KEY || env.DODO_WEBHOOK_SECRET || '').trim();

  let check;
  try {
    check = await verifyDodoSignatureWeb({
      rawBody,
      webhookId,
      webhookTimestamp,
      webhookSignature,
      secret,
    });
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }

  if (!check.valid) {
    return jsonResponse({ error: check.reason }, 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const eventType = String(payload?.type || '');
  const data = payload?.data || {};
  const productId = data?.product_id || data?.product_cart?.[0]?.product_id || '';
  const rpcPayload = {
    p_webhook_id: webhookId,
    p_event_type: eventType,
    p_email: data?.customer?.email || '',
    p_plan: resolvePlan(env, productId),
    p_billing_cycle: resolveBillingCycle(env, productId),
    p_status: mapSubscriptionStatus(eventType),
    p_customer_id: data?.customer?.customer_id || null,
    p_subscription_id: data?.subscription_id || null,
    p_period_end: data?.next_billing_date || null,
  };

  const backendUrl = String(env.AMPLIFY_BACKEND_URL || '').replace(/\/$/, '');
  const secretKey = String(env.AMPLIFY_BACKEND_SECRET_KEY || '').trim();
  if (backendUrl && secretKey) {
    try {
      const rpcRes = await fetch(`${backendUrl}/rest/v1/rpc/apply_dodo_event`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: secretKey,
          Authorization: `Bearer ${secretKey}`,
        },
        body: JSON.stringify(rpcPayload),
      });
      if (!rpcRes.ok) {
        return jsonResponse({ error: `Backend sync failed (HTTP ${rpcRes.status})` }, 502);
      }
      return jsonResponse({ ok: true, received: eventType }, 200);
    } catch {
      return jsonResponse({ error: 'Backend sync unavailable.' }, 502);
    }
  }

  return jsonResponse({ ok: true, mode: 'verified_no_db', received: eventType, webhook_id: webhookId }, 200);
}

export async function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context);
  return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405);
}
