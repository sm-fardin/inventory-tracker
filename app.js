// Inventory tracker — DOM wiring. Data lives in localStorage, on this device only.
var KEY = "inventory-tracker-state-v1";
var state = load();

function load() {
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.items && s.transactions) return s;
  } catch (e) {}
  return { items: [], transactions: [] };
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render() {
  var low = lowStock(state.items);
  document.getElementById("total-items").textContent = state.items.length;
  document.getElementById("total-value").textContent = formatBDT(stockValue(state.items));
  document.getElementById("low-count").textContent = low.length;

  var alert = document.getElementById("low-alert");
  alert.innerHTML = "";
  document.getElementById("low-empty").hidden = low.length > 0;
  low.forEach(function (x) {
    var li = document.createElement("li");
    li.textContent = x.name + " — only " + x.stock + " left (alert at " + x.threshold + ").";
    alert.appendChild(li);
  });

  var tbody = document.getElementById("rows");
  tbody.innerHTML = "";
  document.getElementById("empty").hidden = state.items.length > 0;
  state.items.forEach(function (x) {
    var tr = document.createElement("tr");
    if (x.stock <= x.threshold) tr.className = "low";
    tr.innerHTML = "<td>" + esc(x.name) + "</td><td>" + esc(x.sku) + "</td><td>" + esc(x.category) + "</td><td>" + x.stock + "</td><td>" + x.threshold + "</td><td>" + formatBDT(x.price) + "</td><td>" + formatBDT(x.stock * x.price) + "</td>";
    var td = document.createElement("td");
    [["+ In", 1], ["− Out", -1]].forEach(function (pair) {
      var b = document.createElement("button");
      b.textContent = pair[0];
      b.addEventListener("click", function () { adjust(pair[1], x); });
      td.appendChild(b);
    });
    var del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "danger";
    del.addEventListener("click", function () {
      if (confirm("Delete " + x.name + "? Its history stays in the log below.")) {
        state.items = state.items.filter(function (y) { return y.id !== x.id; });
        save(); render();
      }
    });
    td.appendChild(del);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });

  var log = document.getElementById("log-rows");
  log.innerHTML = "";
  document.getElementById("log-empty").hidden = state.transactions.length > 0;
  state.transactions.slice().reverse().slice(0, 50).forEach(function (t) {
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + t.date + "</td><td>" + esc(t.itemName) + "</td><td>" + (t.delta > 0 ? "+" : "") + t.delta + "</td><td>" + esc(t.reason) + "</td>";
    log.appendChild(tr);
  });
}

function adjust(delta, item) {
  var input = prompt((delta > 0 ? "How many " + item.name + " came in?" : "How many " + item.name + " went out?") + "\nReason is asked next.");
  if (input === null) return;
  var qty = parseInt(input, 10);
  if (!qty || qty <= 0) { alert("Enter a number above 0."); return; }
  var reason = prompt("Reason (e.g. " + (delta > 0 ? "delivery" : "sale") + "):");
  if (reason === null) return;
  try {
    var r = adjustStock(state.items, state.transactions, item.id, delta * qty, reason);
    state.items = r.items;
    state.transactions = r.transactions;
    save(); render();
  } catch (e) { alert(e.message); }
}

document.getElementById("item-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var err = document.getElementById("form-error");
  try {
    var item = newItem({
      name: document.getElementById("name").value,
      sku: document.getElementById("sku").value,
      category: document.getElementById("category").value,
      stock: document.getElementById("stock").value,
      threshold: document.getElementById("threshold").value,
      price: document.getElementById("price").value,
    });
    state.items.push(item);
    save(); render();
    e.target.reset();
    err.textContent = "";
  } catch (ex) { err.textContent = ex.message; }
});
document.getElementById("clear").addEventListener("click", function () {
  if (confirm("Delete ALL items and history? This cannot be undone.")) {
    state = { items: [], transactions: [] };
    save(); render();
  }
});

render();
