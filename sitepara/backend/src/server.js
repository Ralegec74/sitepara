require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const { initDb, query } = require('./db');

const app = express();

app.use(cors()); // local/dev: allow any origin. Lock this down to your real domain in production.
app.use(express.json({ limit: '200kb' }));

const SHOP_NAME = process.env.SHOP_NAME || 'Para Sahloul 4';
// wa.me wants digits only (country code + number, no "+", no spaces).
const WHATSAPP_PHONE_WA = String(process.env.WHATSAPP_PHONE_WA || '21600000000').replace(/\D/g, '');

const PAYMENT_METHODS = ['boutique', 'link', 'momo'];

const CAT_LABELS = {
  soins: 'Soins de la peau',
  bebe: 'Bébé & enfant',
  vitamines: 'Vitamines & compléments',
  medicaux: 'Produits médicaux',
  hygiene: 'Hygiène & beauté'
};

function isNonEmptyString(value, maxLen) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLen;
}

function rowToProduct(row) {
  return {
    id: row.id,
    cat: row.cat,
    name: row.name,
    desc: row.desc,
    ficheTechnique: row.fiche_technique || [],
    sorts: row.sorts || []
  };
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Products (public, read-only)
// ---------------------------------------------------------------------------
app.get('/api/products', async (req, res) => {
  try {
    const result = await query(
      'SELECT id, cat, name, "desc", fiche_technique, sorts FROM products ORDER BY name ASC'
    );
    res.json({ products: result.rows.map(rowToProduct) });
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'server_error' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '');
    const result = await query(
      'SELECT id, cat, name, "desc", fiche_technique, sorts FROM products WHERE id = $1',
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'not_found' });
    }
    res.json({ product: rowToProduct(result.rows[0]) });
  } catch (err) {
    console.error('GET /api/products/:id error:', err);
    res.status(500).json({ error: 'server_error' });
  }
});

// ---------------------------------------------------------------------------
// Orders (validates everything server-side, never trusts client cart data)
// ---------------------------------------------------------------------------
app.post('/api/orders', async (req, res) => {
  try {
    const body = req.body || {};

    const buyerName = typeof body.buyerName === 'string' ? body.buyerName.trim() : '';
    const buyerPhone = typeof body.buyerPhone === 'string' ? body.buyerPhone.trim() : '';
    const buyerNotes = typeof body.buyerNotes === 'string' ? body.buyerNotes.trim() : null;
    const paymentMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod.trim() : '';
    const momoRef = typeof body.momoRef === 'string' ? body.momoRef.trim() : null;
    const paymentUrl = typeof body.paymentUrl === 'string' ? body.paymentUrl.trim() : null;
    const cartItemsRaw = Array.isArray(body.cartItems) ? body.cartItems : null;

    if (!isNonEmptyString(buyerName, 80)) {
      return res.status(400).json({ error: 'invalid_buyer_name' });
    }
    if (!isNonEmptyString(buyerPhone, 20)) {
      return res.status(400).json({ error: 'invalid_buyer_phone' });
    }
    if (buyerNotes && buyerNotes.length > 8000) {
      return res.status(400).json({ error: 'invalid_buyer_notes' });
    }
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ error: 'invalid_payment_method' });
    }
    if (!cartItemsRaw || !cartItemsRaw.length) {
      return res.status(400).json({ error: 'empty_cart' });
    }
    if (cartItemsRaw.length > 50) {
      return res.status(400).json({ error: 'too_many_items' });
    }
    if (paymentMethod === 'link' && paymentUrl && paymentUrl.length > 2048) {
      return res.status(400).json({ error: 'invalid_payment_url' });
    }
    if (paymentMethod === 'momo' && momoRef && momoRef.length > 60) {
      return res.status(400).json({ error: 'invalid_momo_ref' });
    }

    // Normalize + sanity-check shape of each cart line.
    const normalizedItems = [];
    for (const raw of cartItemsRaw) {
      if (!raw || typeof raw !== 'object') {
        return res.status(400).json({ error: 'invalid_cart_item' });
      }
      const productId = String(raw.productId || '').trim();
      const qty = Number(raw.qty);
      if (!productId) {
        return res.status(400).json({ error: 'invalid_cart_item_product_id' });
      }
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ error: 'invalid_cart_item_qty' });
      }
      normalizedItems.push({ productId, qty });
    }

    // Never trust client-supplied product names/prices: look products up server-side.
    const ids = normalizedItems.map((it) => it.productId);
    const found = await query('SELECT id, name FROM products WHERE id = ANY($1::text[])', [ids]);
    const nameById = new Map(found.rows.map((r) => [r.id, r.name]));

    const missing = ids.filter((id) => !nameById.has(id));
    if (missing.length) {
      return res.status(400).json({ error: 'unknown_product', missing });
    }

    const itemsForOrder = normalizedItems.map((it) => ({
      productId: it.productId,
      qty: it.qty,
      name: nameById.get(it.productId)
    }));

    const orderId = crypto.randomUUID();

    await query(
      `INSERT INTO orders
        (id, buyer_name, buyer_phone, buyer_notes, payment_method, payment_url, momo_ref, items, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        orderId,
        buyerName,
        buyerPhone,
        buyerNotes || null,
        paymentMethod,
        paymentMethod === 'link' ? paymentUrl || null : null,
        paymentMethod === 'momo' ? momoRef || null : null,
        JSON.stringify(itemsForOrder)
      ]
    );

    const whatsappLink = buildWhatsappLink({
      buyerName,
      buyerPhone,
      buyerNotes,
      paymentMethod,
      momoRef,
      items: itemsForOrder,
      orderId
    });

    res.json({ ok: true, orderId, whatsappLink });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    res.status(500).json({ error: 'server_error' });
  }
});

function paymentMethodLabel(method) {
  if (method === 'link') return 'Paiement via lien externe';
  if (method === 'momo') return 'Mobile Money';
  return 'Paiement en boutique';
}

function buildWhatsappLink({ buyerName, buyerPhone, buyerNotes, paymentMethod, momoRef, items, orderId }) {
  const lines = items.map((it) => `- ${it.qty} x ${it.name}`).join('\n');

  const messageParts = [
    `Nouvelle commande - ${SHOP_NAME}`,
    `Client: ${buyerName}`,
    `Téléphone: ${buyerPhone}`,
    buyerNotes ? `Notes: ${buyerNotes}` : null,
    '',
    'Produits:',
    lines,
    '',
    `Paiement: ${paymentMethodLabel(paymentMethod)}`,
    paymentMethod === 'momo' && momoRef ? `Référence MoMo: ${momoRef}` : null,
    `Commande #${orderId.slice(0, 8)}`
  ].filter((line) => line !== null);

  const message = messageParts.join('\n');
  return `https://wa.me/${WHATSAPP_PHONE_WA}?text=${encodeURIComponent(message)}`;
}

const PORT = process.env.PORT || 3001;

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Para Sahloul 4 backend listening on port ${PORT}`);
      console.log(`WhatsApp orders will be sent to: ${WHATSAPP_PHONE_WA}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
