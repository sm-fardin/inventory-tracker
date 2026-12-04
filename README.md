# Inventory Tracker — stock in/out & low-stock alerts

A simple inventory tracker for a small shop: add items, record stock coming in and going out, get warned when something runs low, and see the full history. No account, no server — everything is saved in your browser.

Live site (GitHub Pages, once enabled): https://fardin6490.github.io/inventory-tracker/

## What it does

- Add an item: name, SKU, category, stock, the level that counts as low, and unit price (BDT).
- **Stock in / Stock out** — every change asks for a quantity and a reason (sale, delivery, damaged…), and is written to the history.
- **Low-stock alerts** — items at or below their alert level are listed at the top and highlighted in red.
- **Stock value** — the total value of everything in stock, in taka.
- Stock can never go below zero: the app refuses a sale bigger than what you have.

## How to run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Tests

The stock, low-stock and value logic is tested in Node (no dependencies):

```bash
node tests/test-logic.js
```

## What I learned

- Never letting stock go negative — validate before you change anything.
- Keeping a history log, so every change can be explained later.
- Separating the rules (logic.js) from the page (app.js) so the rules can be tested.

## Find me

- Portfolio: https://fardin6490.github.io/sm_fardin/
- GitHub: https://github.com/Fardin6490
