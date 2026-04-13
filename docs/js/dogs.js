// public/js/dogs.js
// ✅ CA2-safe: no async/await, no promises, uses fetchMethod from queryCmds.js only
// ✅ Does NOT store user_id in localStorage
// ✅ Does NOT decrypt token to extract user_id
// ✅ Uses fetchMe() (backend /me) to get user_id when needed

initNavbar("navDogs");
requireAuth("/login.html");

var refreshBtn = document.getElementById("refreshBtn");
var dogList = document.getElementById("dogList");
var treatList = document.getElementById("treatList");
var presentList = document.getElementById("presentList");
var revealArea = document.getElementById("revealArea");

if (refreshBtn) refreshBtn.addEventListener("click", loadDogsPage);

loadDogsPage();

/* ---------------------------------------------------------
  Safe helpers
--------------------------------------------------------- */
function qsaSafe(selector, root) {
  if (typeof qsa === "function") return qsa(selector, root);
  return Array.prototype.slice.call(
    (root || document).querySelectorAll(selector),
  );
}

function escapeHtmlSafe(str) {
  if (typeof escapeHtml === "function") return escapeHtml(str);
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Map dog_num -> local images
 * Keep your local images: /public/images/dogs/1.png ... 9.png
 */
function dogImgByNum(dog_num) {
  var map = {
    101: "/images/dogs/1.png",
    102: "/images/dogs/2.png",
    103: "/images/dogs/3.png",
    201: "/images/dogs/4.png",
    202: "/images/dogs/5.png",
    203: "/images/dogs/6.png",
    204: "/images/dogs/7.png",
    301: "/images/dogs/8.png",
    401: "/images/dogs/9.png",
  };

  var n = Number(dog_num || 0);
  return map[n] || "/images/dogs/1.png";
}

/* ---------------------------------------------------------
  Page load
--------------------------------------------------------- */
function loadDogsPage() {
  fetchMe(function (s, r) {
    if (s !== 200 || !r || !r.data) {
      if (typeof warningModal === "function")
        warningModal("Please login again.");
      if (typeof clearSession === "function") clearSession();
      window.location.href = "/login.html";
      return;
    }

    var uid = r.data.user_id;

    loadDogs(uid);
    loadInventory(uid);
    loadPresents();
  });
}

/* ---------------------------------------------------------
  Dogs list
--------------------------------------------------------- */
function loadDogs(uid) {
  if (dogList)
    dogList.innerHTML = '<div class="text-muted">Loading dogs…</div>';

  fetchMethod("/api/dogs?owner_id=" + uid, function (status, res) {
    if (!dogList) return;

    if (!(status >= 200 && status < 300)) {
      dogList.innerHTML = '<div class="text-danger">Failed to load dogs</div>';
      return;
    }

    var dogs = res && res.data ? res.data : res;

    if (!dogs || dogs.length === 0) {
      dogList.innerHTML =
        '<div class="text-muted">No dogs yet. Buy a box in Shop 🐾</div>';
      return;
    }

    dogList.innerHTML = dogs
      .map(function (d) {
        var id = d.dog_id || d.id;
        var nickname = d.nickname || d.name || "Dog";
        var name = escapeHtmlSafe(nickname);

        var xp = Number(d.xp || 0);
        var level = Number(d.level || 1);

        var breed = escapeHtmlSafe(d.dog_breed || d.breed || "");
        var rarity = escapeHtmlSafe(d.dog_rarity || d.rarity || "");

        var img = dogImgByNum(d.dog_num);

        return (
          '<div class="card-soft p-3 mb-2 dog-card">' +
          '<div class="d-flex gap-3 align-items-start">' +
          "<img " +
          'src="' +
          img +
          '" ' +
          'alt="' +
          (breed || "Dog") +
          '" ' +
          'style="width:72px;height:72px;object-fit:cover;border-radius:16px;" ' +
          "onerror=\"this.style.display='none'\" " +
          "/>" +
          '<div class="flex-grow-1">' +
          '<div class="fw-bold">' +
          name +
          "</div>" +
          '<div class="text-muted small">' +
          (breed ? breed : " ") +
          (breed && rarity ? " • " : "") +
          (rarity ? rarity : "") +
          "</div>" +
          '<div class="text-muted small">Dog #' +
          escapeHtmlSafe(id) +
          " • Lv " +
          escapeHtmlSafe(level) +
          " • XP " +
          escapeHtmlSafe(xp) +
          "</div>" +
          "</div>" +
          '<div class="d-flex gap-2">' +
          '<button class="btn btn-soft btn-sm" data-rename="' +
          escapeHtmlSafe(id) +
          '">Rename</button>' +
          '<button class="btn btn-pastel btn-sm" data-feed="' +
          escapeHtmlSafe(id) +
          '">Feed</button>' +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    qsaSafe("[data-rename]", dogList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dogId = btn.getAttribute("data-rename");
        var newName = window.prompt("New nickname:", "");
        if (!newName) return;
        renameDog(dogId, newName);
      });
    });

    qsaSafe("[data-feed]", dogList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dogId = btn.getAttribute("data-feed");
        feedDog(dogId);
      });
    });
  });
}

function renameDog(dogId, nickname) {
  var token = getToken();
  fetchMethod(
    "/api/dogs/" + dogId,
    function (status, res) {
      if (status >= 200 && status < 300) {
        if (typeof successModal === "function") successModal("Renamed!");
        loadDogsPage();
      } else {
        if (typeof warningModal === "function")
          warningModal((res && (res.message || res.error)) || "Rename failed");
      }
    },
    "PUT",
    { nickname: String(nickname).trim() },
    token,
  );
}

/* ---------------------------------------------------------
  Inventory (treats)
--------------------------------------------------------- */
function loadInventory(uid) {
  if (!treatList) return;
  treatList.innerHTML = '<div class="text-muted">Loading treats…</div>';

  var token = getToken();
  fetchMethod(
    "/api/consumables/inventory/" + uid,
    function (status, res) {
      if (!(status >= 200 && status < 300)) {
        treatList.innerHTML = '<div class="text-muted">No treats yet.</div>';
        return;
      }

      var items = res && res.data ? res.data : res;

      if (!items || items.length === 0) {
        treatList.innerHTML =
          '<div class="text-muted">No treats yet. Buy in Shop 🛒</div>';
        return;
      }

      treatList.innerHTML = items
        .map(function (it) {
          var name = escapeHtmlSafe(it.name || "Item");
          var qty = Number(it.qty || it.quantity || 0);

          return (
            '<div class="d-flex justify-content-between align-items-center mb-1">' +
            "<div>" +
            name +
            "</div>" +
            '<div class="badge-soft">x' +
            escapeHtmlSafe(qty) +
            "</div>" +
            "</div>"
          );
        })
        .join("");
    },
    "GET",
    null,
    token,
  );
}

/* ---------------------------------------------------------
  Feed dog (FIXED)
  Backend expects: user_id + consumable_id
--------------------------------------------------------- */
function feedDog(dogId) {
  fetchMe(function (s, r) {
    if (s !== 200 || !r || !r.data) {
      if (typeof warningModal === "function")
        warningModal("Please login again.");
      if (typeof clearSession === "function") clearSession();
      window.location.href = "/login.html";
      return;
    }

    var uid = r.data.user_id;
    var token = getToken();

    // 1) Load inventory
    fetchMethod(
      "/api/consumables/inventory/" + uid,
      function (status, res) {
        if (!(status >= 200 && status < 300)) {
          if (typeof warningModal === "function")
            warningModal("No treats to feed.");
          return;
        }

        var items = res && res.data ? res.data : res;

        var usable = (items || []).filter(function (it) {
          return Number(it.qty || it.quantity || 0) > 0;
        });

        if (!usable || usable.length === 0) {
          if (typeof warningModal === "function")
            warningModal("No treats to feed.");
          return;
        }

        // 2) prompt pick
        var options = usable
          .map(function (it) {
            var id = it.consumable_id || it.id;
            var nm = it.name || "Item";
            var q = it.qty || it.quantity || 0;
            return id + ": " + nm + " (x" + q + ")";
          })
          .join("\n");

        var defaultPick = String(usable[0].consumable_id || usable[0].id || "");
        var pick = window.prompt(
          "Pick a consumable_id to feed:\n" + options,
          defaultPick,
        );

        var consumableId = Number(pick);
        if (!consumableId) return;

        // ✅ FIX: include user_id because backend checks req.body.user_id
        var payload = {
          user_id: uid,
          consumable_id: consumableId,
        };

        fetchMethod(
          "/api/dogs/" + dogId + "/feed",
          function (st2, r2) {
            if (st2 >= 200 && st2 < 300) {
              if (typeof successModal === "function")
                successModal((r2 && r2.message) || "Fed!");
              loadDogsPage();
            } else {
              if (typeof warningModal === "function")
                warningModal((r2 && (r2.message || r2.error)) || "Feed failed");
            }
          },
          "POST",
          payload,
          token,
        );
      },
      "GET",
      null,
      token,
    );
  });
}

/* ---------------------------------------------------------
  Presents (unopened boxes)
--------------------------------------------------------- */
function loadPresents() {
  if (!presentList) return;
  presentList.innerHTML = '<div class="text-muted">Loading presents…</div>';

  var token = getToken();
  fetchMethod(
    "/api/shop/presents",
    function (status, res) {
      if (!(status >= 200 && status < 300)) {
        presentList.innerHTML = '<div class="text-muted">No presents.</div>';
        return;
      }

      var rows = res && res.data ? res.data : res;

      if (!rows || rows.length === 0) {
        presentList.innerHTML =
          '<div class="text-muted">No presents. Buy a box in Shop 🎁</div>';
        return;
      }

      presentList.innerHTML = rows
        .map(function (p) {
          var id = p.present_id || p.id;
          var box = escapeHtmlSafe(p.box_name || p.name || "Present");

          return (
            '<div class="card-soft p-3 mb-2 d-flex justify-content-between align-items-center">' +
            '<div><div class="fw-bold">🎁 ' +
            box +
            '</div><div class="text-muted small">Present #' +
            escapeHtmlSafe(id) +
            "</div></div>" +
            '<button class="btn btn-pastel btn-sm" data-openpresent="' +
            escapeHtmlSafe(id) +
            '">Open</button>' +
            "</div>"
          );
        })
        .join("");

      qsaSafe("[data-openpresent]", presentList).forEach(function (btn) {
        btn.addEventListener("click", function () {
          openPresent(btn.getAttribute("data-openpresent"));
        });
      });
    },
    "GET",
    null,
    token,
  );
}

function openPresent(presentId) {
  var token = getToken();
  fetchMethod(
    "/api/shop/presents/" + presentId + "/open",
    function (status, res) {
      if (status >= 200 && status < 300) {
        if (typeof successModal === "function")
          successModal("Opened! Check your dog list 🐾");
        if (revealArea)
          revealArea.innerHTML =
            '<div class="text-muted">Dog added to your Dog House!</div>';
        loadDogsPage();
      } else {
        if (typeof warningModal === "function")
          warningModal((res && (res.message || res.error)) || "Open failed");
      }
    },
    "POST",
    {},
    token,
  );
}
