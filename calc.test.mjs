import test from 'node:test';
import assert from 'node:assert/strict';
import { toCents, lineTotal, totals, money, nextNumber } from './calc.js';

test('cents avoid float errors', () => {
  assert.equal(toCents('0.1') + toCents('0.2'), 30);
  assert.equal(toCents('1,250.50'), 125050);
  assert.equal(toCents('abc'), 0);
});

test('line total', () => {
  assert.equal(lineTotal({ qty: 3, price: '1500' }), 450000);
  assert.equal(lineTotal({ qty: 1.5, price: '200.10' }), 30015);
  assert.equal(lineTotal({ qty: -2, price: '100' }), 0);
});

test('VAT added on top (Kenya 16%)', () => {
  const t = totals([{ qty: 1, price: 10000 }], { vatMode: 'add' });
  assert.deepEqual(t, { subtotal: 1000000, discount: 0, net: 1000000, vat: 160000, total: 1160000 });
});

test('VAT already included', () => {
  const t = totals([{ qty: 1, price: 11600 }], { vatMode: 'incl' });
  assert.equal(t.net, 1000000);
  assert.equal(t.vat, 160000);
  assert.equal(t.total, 1160000);
});

test('discount then VAT, discount clamped', () => {
  const t = totals([{ qty: 2, price: 5000 }], { discountPct: 10, vatMode: 'add' });
  assert.equal(t.discount, 100000);
  assert.equal(t.total, 1044000);
  assert.equal(totals([{ qty: 1, price: 100 }], { discountPct: 150, vatMode: 'none' }).total, 0);
});

test('money format', () => {
  assert.equal(money(116000000), 'KES 1,160,000.00');
  assert.equal(money(5, 'USD'), 'USD 0.05');
});

test('next invoice number', () => {
  assert.equal(nextNumber('INV-2026-009'), 'INV-2026-010');
  assert.equal(nextNumber('Q99'), 'Q100');
  assert.equal(nextNumber('', 2027), 'INV-2027-001');
});
