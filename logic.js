// Inventory tracker — pure logic, no DOM. Also loaded by tests under Node.
// An item: {id, name, sku, category, stock, threshold, price}
// A transaction: {date, itemId, itemName, delta, reason}

function newItem(data) {
  if (!data.name || !String(data.name).trim()) throw new Error("item name is required");
  var stock = Number(data.stock);
  var threshold = Number(data.threshold);
  var price = Number(data.price);
  if (!Number.isFinite(stock) || stock < 0) throw new Error("stock must be 0 or more");
  if (!Number.isFinite(threshold) || threshold < 0) throw new Error("low-stock threshold must be 0 or more");
  if (!Number.isFinite(price) || price < 0) throw new Error("price must not be negative");
  return {
    id: data.id || ("item-" + Date.now().toString(36) + Math.floor(Math.random() * 1000)),
    name: String(data.name).trim(),
    sku: String(data.sku || "").trim(),
    category: String(data.category || "").trim(),
    stock: stock,
    threshold: threshold,
    price: price,
  };
}

function adjustStock(items, transactions, itemId, delta, reason, dateStr) {
  if (!Number.isFinite(delta) || delta === 0) throw new Error("change must be a non-zero number");
  if (!reason || !String(reason).trim()) throw new Error("a reason is required (e.g. sale, delivery, damaged)");
  var item = null;
  items.forEach(function (x) { if (x.id === itemId) item = x; });
  if (!item) throw new Error("unknown item");
  if (item.stock + delta < 0) throw new Error("not enough stock: only " + item.stock + " left");
  var updated = items.map(function (x) {
    return x.id === itemId ? Object.assign({}, x, { stock: x.stock + delta }) : x;
  });
  var tx = {
    date: dateStr || new Date().toISOString().slice(0, 10),
    itemId: item.id,
    itemName: item.name,
    delta: delta,
    reason: String(reason).trim(),
  };
  return { items: updated, transactions: transactions.concat([tx]) };
}

function lowStock(items) {
  return items.filter(function (x) { return x.stock <= x.threshold; });
}

function stockValue(items) {
  var total = 0;
  items.forEach(function (x) { total += x.stock * x.price; });
  return Math.round(total * 100) / 100;
}

function formatBDT(n) {
  return "৳" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

if (typeof module !== "undefined") {
  module.exports = { newItem, adjustStock, lowStock, stockValue, formatBDT };
}
