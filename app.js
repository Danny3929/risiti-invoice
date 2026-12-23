import { lineTotal, totals, money, nextNumber } from './calc.js';

const KEY = 'risiti.v1';
const form = document.getElementById('editor');
const itemsBox = document.getElementById('items');
const paper = document.getElementById('paper');

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const sample = [
  { desc: 'Website redesign, 5 pages', qty: 1, price: 85000 },
  { desc: 'Product photos, edited', qty: 20, price: 750 },
  { desc: 'Hosting and domain, 1 year', qty: 1, price: 9500 },
];

function itemRow(it = { desc: '', qty: 1, price: 0 }) {
  const row = document.createElement('div');
  row.className = 'item';
  row.innerHTML = `
    <label class="desc">Description<input data-k="desc" value="${esc(it.desc)}"></label>
    <label>Qty<input data-k="qty" type="number" min="0" step="any" value="${esc(it.qty)}"></label>
    <label>Unit price<input data-k="price" type="number" min="0" step="any" value="${esc(it.price)}"></label>
    <button type="button" class="remove" aria-label="Remove ${esc(it.desc) || 'item'}">Remove</button>`;
  itemsBox.append(row);
}

function read() {
  const f = form.elements;
  const items = [...itemsBox.querySelectorAll('.item')].map((r) => ({
    desc: r.querySelector('[data-k=desc]').value,
    qty: r.querySelector('[data-k=qty]').value,
    price: r.querySelector('[data-k=price]').value,
  }));
  const data = { items };
  for (const n of ['kind', 'number', 'currency', 'date', 'due', 'from', 'fromAddr', 'to', 'toAddr', 'discountPct', 'vatMode', 'pay']) data[n] = f[n].value;
  return data;
}

function render() {
  const d = read();
  const t = totals(d.items, { discountPct: d.discountPct, vatMode: d.vatMode });
  const m = (c) => money(c, d.currency);
  const rows = d.items.filter((i) => i.desc.trim() || Number(i.price)).map((i) =>
    `<tr><td>${esc(i.desc)}</td><td class="num">${esc(i.qty)}</td><td class="num">${m(Math.round(Number(i.price || 0) * 100))}</td><td class="num">${m(lineTotal(i))}</td></tr>`).join('');
  const vatLabel = d.vatMode === 'incl' ? 'VAT 16% (included)' : 'VAT 16%';
  paper.innerHTML = `
    <header class="p-head">
      <div><p class="p-from">${esc(d.from)}</p><p class="p-addr">${esc(d.fromAddr)}</p></div>
      <div class="p-kind"><h2>${esc(d.kind)}</h2><p>${esc(d.number)}</p></div>
    </header>
    <div class="p-meta">
      <div><p class="p-label">Bill to</p><p class="p-strong">${esc(d.to)}</p><p class="p-addr">${esc(d.toAddr)}</p></div>
      <div><p class="p-label">Date</p><p>${esc(d.date)}</p><p class="p-label">${d.kind === 'Quote' ? 'Valid until' : 'Due'}</p><p>${esc(d.due)}</p></div>
    </div>
    <table class="p-items">
      <thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="4" class="empty">Add an item on the left to see it here.</td></tr>'}</tbody>
    </table>
    <dl class="p-totals">
      <div><dt>Subtotal</dt><dd>${m(t.subtotal)}</dd></div>
      ${t.discount ? `<div><dt>Discount ${esc(d.discountPct)}%</dt><dd>-${m(t.discount)}</dd></div>` : ''}
      ${d.vatMode !== 'none' ? `<div><dt>${vatLabel}</dt><dd>${m(t.vat)}</dd></div>` : ''}
      <div class="grand"><dt>Total</dt><dd>${m(t.total)}</dd></div>
    </dl>
    ${d.pay.trim() ? `<p class="p-pay"><span class="p-label">How to pay</span><br>${esc(d.pay)}</p>` : ''}`;
  localStorage.setItem(KEY, JSON.stringify(d));
}

function load(d) {
  const f = form.elements;
  for (const [k, v] of Object.entries(d)) if (k !== 'items' && f[k]) f[k].value = v;
  itemsBox.innerHTML = '';
  (d.items?.length ? d.items : [{ desc: '', qty: 1, price: 0 }]).forEach(itemRow);
}

function fresh(prevNumber) {
  const now = new Date();
  const due = new Date(now); due.setDate(due.getDate() + 14);
  return { kind: 'Invoice', number: nextNumber(prevNumber, now.getFullYear()), currency: 'KES', date: iso(now), due: iso(due), discountPct: 0, vatMode: 'add', items: sample };
}

form.addEventListener('input', render);
form.addEventListener('change', render);
itemsBox.addEventListener('click', (e) => {
  if (!e.target.matches('.remove')) return;
  e.target.closest('.item').remove();
  if (!itemsBox.children.length) itemRow();
  render();
});
document.getElementById('addItem').addEventListener('click', () => { itemRow(); itemsBox.lastElementChild.querySelector('input').focus(); render(); });
document.getElementById('print').addEventListener('click', () => window.print());
document.getElementById('newDoc').addEventListener('click', () => {
  const prev = form.elements.number.value;
  load({ ...fresh(prev), items: [{ desc: '', qty: 1, price: 0 }] });
  render();
});

let saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* corrupt save: start fresh */ }
load(saved && Array.isArray(saved.items) ? saved : fresh(''));
render();
