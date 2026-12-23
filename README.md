# Risiti: quotes and invoices in a minute (demo app)

Fill in the form on the left and the A4 invoice on the right updates as you type. Download PDF prints just the invoice.

**Live:** https://danny3929.github.io/risiti-invoice/

- Kenyan VAT 16%: added on top, already included, or none. Percentage discount. KES, USD or EUR.
- Money is kept in cents, so totals never pick up floating-point errors.
- Saved in the browser (localStorage), and "New" moves the number on (INV-2026-001 to INV-2026-002).
- Tests: `node --test` runs 7 checks on the maths in `calc.js`.

Names in the example are made up. Demo by Dan M.
