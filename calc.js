// Invoice maths. Pure functions, shared by the page and the tests.
// Money is kept in cents (integers) so 0.1 + 0.2 problems never reach a total.

export const toCents = (v) => {
  const n = Number(String(v).replace(/,/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
};

export function lineTotal(item) {
  const qty = Number(item.qty);
  if (!Number.isFinite(qty) || qty < 0) return 0;
  return Math.round(qty * toCents(item.price));
}

// vatMode: 'none' | 'add' (prices exclude VAT) | 'incl' (prices already include VAT)
export function totals(items, { discountPct = 0, vatRate = 16, vatMode = 'add' } = {}) {
  const subtotal = items.reduce((s, it) => s + lineTotal(it), 0);
  const d = Math.min(Math.max(Number(discountPct) || 0, 0), 100);
  const discount = Math.round(subtotal * d / 100);
  const afterDiscount = subtotal - discount;
  let vat = 0, total = afterDiscount, net = afterDiscount;
  if (vatMode === 'add') { vat = Math.round(afterDiscount * vatRate / 100); total = afterDiscount + vat; }
  if (vatMode === 'incl') { net = Math.round(afterDiscount * 100 / (100 + vatRate)); vat = afterDiscount - net; }
  return { subtotal, discount, net, vat, total };
}

export function money(cents, currency = 'KES') {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  return `${sign}${currency} ${whole}.${String(abs % 100).padStart(2, '0')}`;
}

// INV-2026-001 -> INV-2026-002; keeps the prefix and the number width.
export function nextNumber(prev, year = new Date().getFullYear()) {
  const m = /^(.*?)(\d+)$/.exec(prev || '');
  if (!m) return `INV-${year}-001`;
  const n = String(Number(m[2]) + 1).padStart(m[2].length, '0');
  return m[1] + n;
}
