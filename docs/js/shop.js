// public/js/shop.js
initNavbar("navShop");
requireAuth("/login.html");

var refreshBtn = document.getElementById("refreshBtn");
var boxList = document.getElementById("boxList");
var consumableList = document.getElementById("consumableList");

if (refreshBtn) refreshBtn.addEventListener("click", loadShop);

loadShop();

function loadShop() {
  loadBoxes();
  loadConsumables();
}

function loadBoxes() {
  if (boxList)
    boxList.innerHTML = '<div class="text-muted">Loading boxes…</div>';

  fetchMethod("/api/shop/boxes", function (status, res) {
    if (!boxList) return;
    if (!(status >= 200 && status < 300)) {
      boxList.innerHTML = '<div class="text-danger">Failed to load boxes</div>';
      return;
    }

    var boxes = res && res.data ? res.data : res;
    if (!boxes || boxes.length === 0) {
      boxList.innerHTML = '<div class="text-muted">No boxes available</div>';
      return;
    }

    boxList.innerHTML = boxes
      .map(function (b) {
        var id = b.box_id || b.id;
        var name = escapeHtml(b.name || "Box");
        var price = Number(b.price || 0);

        return (
          '<div class="card-soft p-3 mb-2 d-flex justify-content-between align-items-center">' +
          '<div><div class="fw-bold">' +
          name +
          '</div><div class="text-muted small">' +
          price +
          " coins" +
          "</div></div>" +
          '<button class="btn btn-pastel btn-sm" data-buybox="' +
          id +
          '">Buy</button>' +
          "</div>"
        );
      })
      .join("");

    qsa("[data-buybox]", boxList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        buyBox(btn.getAttribute("data-buybox"));
      });
    });
  });
}

function buyBox(boxId) {
  var token = getToken();
  fetchMethod(
    "/api/shop/boxes/" + boxId + "/buy",
    function (status, res) {
      if (status >= 200 && status < 300) {
        successModal(
          (res && res.message) || "Box purchased! Open it in Dog House 🐾",
        );
      } else {
        warningModal((res && (res.message || res.error)) || "Buy failed");
      }
    },
    "POST",
    {},
    token,
  );
}

function loadConsumables() {
  if (!consumableList) return;
  consumableList.innerHTML = '<div class="text-muted">Loading items…</div>';

  fetchMethod("/api/consumables", function (status, res) {
    if (!(status >= 200 && status < 300)) {
      consumableList.innerHTML =
        '<div class="text-danger">Failed to load items</div>';
      return;
    }

    var items = res && res.data ? res.data : res;
    if (!items || items.length === 0) {
      consumableList.innerHTML = '<div class="text-muted">No items</div>';
      return;
    }

    consumableList.innerHTML = items
      .map(function (it) {
        var id = it.consumable_id || it.id;
        var name = escapeHtml(it.name || "Item");
        var price = Number(it.price || 0);
        return (
          '<div class="card-soft p-3 mb-2 d-flex justify-content-between align-items-center">' +
          '<div><div class="fw-bold">' +
          name +
          '</div><div class="text-muted small">' +
          price +
          " coins" +
          "</div></div>" +
          '<button class="btn btn-soft btn-sm" data-buyitem="' +
          id +
          '">Buy</button>' +
          "</div>"
        );
      })
      .join("");

    qsa("[data-buyitem]", consumableList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-buyitem");
        var qty = window.prompt("Quantity to buy:", "1");
        var q = Number(qty);
        if (!q || q <= 0) return;
        buyConsumable(id, q);
      });
    });
  });
}

function buyConsumable(consumableId, qty) {
  var token = getToken();
  fetchMethod(
    "/api/consumables/buy",
    function (status, res) {
      if (status >= 200 && status < 300) {
        successModal((res && res.message) || "Purchased!");
      } else {
        warningModal((res && (res.message || res.error)) || "Purchase failed");
      }
    },
    "POST",
    { consumable_id: Number(consumableId), qty: Number(qty) },
    token,
  );
}
