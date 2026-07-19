// Budget-Tracker CH — Cloudflare Worker (KV backend)
// Endpoints:
//   GET  /api/state          → full state JSON
//   PUT  /api/state          → replace full state
//   POST /api/transaction    → append a transaction (for iOS Shortcut)
//   GET  /api/categories     → list of {id, name, emoji}
//   GET  /api/category-names → simple string array for Shortcuts
//
// Auth: X-API-Key header → matched against API_KEY secret
// Storage: KV namespace BUDGET_STATE, key "state"

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-API-Key',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function err(msg, status = 400) {
  return json({ error: msg }, status);
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Match a transaction to a category.
// Order: 1. emoji exact, 2. name exact, 3. name contains,
//        4. alias match against categoryName + description (auto-detection),
//        5. fallback Diverses / first category
function matchCategory(state, rawCat, description) {
  const cats = state.categories || [];
  const raw = (rawCat || '').trim();

  let cat = cats.find(c => c.emoji === raw);
  if (cat) return cat;

  const cleanName = raw.replace(/^[^\p{L}]+/u, '').trim();
  if (cleanName) {
    cat = cats.find(c => c.name.toLowerCase() === cleanName.toLowerCase());
    if (cat) return cat;
    cat = cats.find(
      c => cleanName.toLowerCase().includes(c.name.toLowerCase())
        || c.name.toLowerCase().includes(cleanName.toLowerCase())
    );
    if (cat) return cat;
  }

  // Alias-based auto-detection: check categoryName AND merchant/description
  const haystack = (raw + ' ' + (description || '')).toLowerCase();
  if (haystack.trim()) {
    for (const c of cats) {
      for (const alias of (c.aliases || [])) {
        if (alias && haystack.includes(alias.toLowerCase())) return c;
      }
    }
  }

  return cats.find(c => c.name === 'Diverses') || cats[0] || null;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url    = new URL(request.url);
    const path   = url.pathname;
    const method = request.method;

    // Auth: X-API-Key header ODER ?key= query param (für simple iOS-Shortcut-GET-Aufrufe)
    const apiKey = request.headers.get('X-API-Key') || url.searchParams.get('key') || '';
    if (!apiKey || apiKey !== env.API_KEY) return err('Unauthorized', 401);

    try {
      const state = (await env.BUDGET_STATE.get('state', 'json')) || {};

      // ── GET /api/state ──────────────────────────────────────
      if (method === 'GET' && path === '/api/state') {
        return json(state);
      }

      // ── PUT /api/state ──────────────────────────────────────
      if (method === 'PUT' && path === '/api/state') {
        const body = await request.text();
        const parsed = JSON.parse(body);
        await env.BUDGET_STATE.put('state', JSON.stringify(parsed));
        return json({ ok: true });
      }

      // ── POST /api/transaction ───────────────────────────────
      // Accepts JSON body (POST) OR URL params (GET/POST) for Shortcut compatibility
      if (path === '/api/transaction' && (method === 'POST' || method === 'GET')) {
        let amount, description, categoryName, type, date;

        const qAmount = url.searchParams.get('amount');
        if (qAmount !== null) {
          amount       = qAmount;
          categoryName = url.searchParams.get('categoryName');
          description  = url.searchParams.get('description');
          type         = url.searchParams.get('type');
          date         = url.searchParams.get('date');
        } else if (method === 'POST') {
          try {
            const body = await request.json();
            ({ amount, description, categoryName, type, date } = body);
          } catch(e) { return err('Invalid JSON body'); }
        }

        // Amounts from the iOS Transaction trigger arrive as text like
        // "CHF 45.30" or "45,30 CHF" — strip everything except digits . , -
        let amt = String(amount ?? '').replace(/[^\d.,-]/g, '').replace(',', '.');
        amt = parseFloat(amt);
        if (!amt || isNaN(amt)) {
          return err('amount is required and must be a number');
        }
        amt = Math.abs(amt);

        const cat = matchCategory(state, categoryName, description);

        const tx = {
          id: uid(),
          date: date || new Date().toISOString().slice(0, 10),
          description: (description || '').trim() || 'Shortcut',
          category: cat?.id || '',
          amount: amt,
          type: type === 'income' ? 'income' : 'expense',
        };

        if (!state.transactions) state.transactions = [];
        state.transactions.push(tx);

        await env.BUDGET_STATE.put('state', JSON.stringify(state));
        return json({ ok: true, transaction: tx, category: cat ? `${cat.emoji} ${cat.name}` : null });
      }

      // ── GET /api/categories ─────────────────────────────────
      if (method === 'GET' && path === '/api/categories') {
        const cats = (state.categories || [])
          .filter(c => !c.hidden)
          .map(c => ({ id: c.id, name: c.name, emoji: c.emoji }));
        return json(cats);
      }

      // ── GET /api/category-names ─────────────────────────────
      if (method === 'GET' && path === '/api/category-names') {
        const names = (state.categories || [])
          .filter(c => !c.hidden)
          .map(c => `${c.emoji} ${c.name}`);
        return json(names);
      }

      return err('Not found', 404);
    } catch (e) {
      return err(e.message, 500);
    }
  },
};
