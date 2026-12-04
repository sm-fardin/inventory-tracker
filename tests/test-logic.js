var assert = require("assert");
var L = require("../logic.js");

var nb = L.newItem({ name: "Notebook", sku: "NB-01", category: "Stationery", stock: 50, threshold: 10, price: 3.5 });
var st = L.newItem({ name: "Stapler", sku: "ST-01", category: "Stationery", stock: 8, threshold: 10, price: 8 });
assert.strictEqual(nb.stock, 50);
assert.throws(function () { L.newItem({ name: "X", stock: -1, threshold: 0, price: 1 }); }, /stock must/);
assert.throws(function () { L.newItem({ name: "", stock: 1, threshold: 0, price: 1 }); }, /name is required/);

// Stock out (sale)
var r = L.adjustStock([nb, st], [], nb.id, -2, "sale", "2026-12-04");
assert.strictEqual(r.items[0].stock, 48);
assert.strictEqual(r.transactions.length, 1);
assert.strictEqual(r.transactions[0].delta, -2);
assert.strictEqual(r.transactions[0].reason, "sale");
assert.strictEqual(nb.stock, 50, "original items are not mutated");

// Stock in (delivery)
r = L.adjustStock(r.items, r.transactions, st.id, 20, "delivery", "2026-12-04");
assert.strictEqual(r.items[1].stock, 28);

// Cannot go below zero, and a reason is required
assert.throws(function () { L.adjustStock([nb], [], nb.id, -100, "sale"); }, /not enough stock/);
assert.throws(function () { L.adjustStock([nb], [], nb.id, -1, ""); }, /reason is required/);
assert.throws(function () { L.adjustStock([nb], [], nb.id, 0, "sale"); }, /non-zero/);

// Low stock + value
assert.deepStrictEqual(L.lowStock([nb, st]).map(function (x) { return x.name; }), ["Stapler"]);
assert.strictEqual(L.stockValue([nb, st]), 50 * 3.5 + 8 * 8);

console.log("inventory-tracker logic: all tests passed");
