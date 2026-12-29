import { runLiveAudit } from './_audit-core.js';

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin === 'null' ? '*' : origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: corsHeaders(context.request) });
}

export async function onRequest(context) {
  const { request } = context;
  const headers = corsHeaders(request);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== 'GET' && request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Use GET ?url=... or POST { "url": "..." }.' }), {
      status: 405,
      headers,
    });
  }

  let targetUrl = '';
  try {
    if (request.method === 'GET') {
      targetUrl = new URL(request.url).searchParams.get('url') || '';
    } else {
      const body = await request.json().catch(() => ({}));
      targetUrl = body?.url || '';
    }
    const result = await runLiveAudit(targetUrl);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        ...headers,
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (err) {
    const msg = err?.message || 'Audit failed.';
    const isClient = /invalid|enter a|private|standard web ports|only http|blocked automated/i.test(msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: isClient ? 400 : 502,
      headers,
    });
  }
}
