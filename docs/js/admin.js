// public/js/admin.js
initNavbar("navDash");
requireAuth("/login.html");

if (typeof isAdmin === "function" && !isAdmin()) {
  if (typeof warningModal === "function") warningModal("Admin only");
  window.location.href = "/dashboard.html";
}

var createForm = document.getElementById("adminCreateForm");
var descEl = document.getElementById("desc");
var catEl = document.getElementById("category");
var ptsEl = document.getElementById("points");
var xpEl = document.getElementById("xp");

var listEl = document.getElementById("adminChallengeList");
var refreshBtn = document.getElementById("refreshChallengesBtn");

var searchInput = document.getElementById("searchInput");
var filterCategory = document.getElementById("filterCategory");

var _all = [];

if (createForm) createForm.addEventListener("submit", onCreate);
if (refreshBtn) refreshBtn.addEventListener("click", loadChallenges);
if (searchInput) searchInput.addEventListener("input", renderFiltered);
if (filterCategory) filterCategory.addEventListener("change", renderFiltered);
if (catEl) catEl.addEventListener("change", syncRewardInputs);

syncRewardInputs();
loadChallenges();

function syncRewardInputs() {
  var cat = String((catEl && catEl.value) || "STRENGTH").toUpperCase();

  if (cat === "CARDIO") {
    if (xpEl) xpEl.disabled = false;
    if (ptsEl) {
      ptsEl.disabled = true;
      ptsEl.value = "0";
    }
  } else {
    if (ptsEl) ptsEl.disabled = false;
    if (xpEl) {
      xpEl.disabled = true;
      xpEl.value = "0";
    }
  }
}

function onCreate(e) {
  e.preventDefault();

  var description = String((descEl && descEl.value) || "").trim();
  var category = String((catEl && catEl.value) || "STRENGTH")
    .trim()
    .toUpperCase();

  if (!description) {
    if (typeof warningModal === "function")
      warningModal("Description is required");
    return;
  }

  var points = toPosInt((ptsEl && ptsEl.value) || 0);
  var xpReward = toPosInt((xpEl && xpEl.value) || 0);

  // ✅ Send BOTH naming styles to satisfy backend variations
  var payload = {
    description: description,
    category: category,

    // strength keys (some backends expect points, some expect reward_points)
    points: 0,
    reward_points: 0,

    // cardio keys
    xp_reward: 0,
    reward_xp: 0,
  };

  if (category === "CARDIO") {
    if (xpReward <= 0) {
      if (typeof warningModal === "function")
        warningModal("CARDIO requires XP > 0");
      return;
    }
    payload.xp_reward = xpReward;
    payload.reward_xp = xpReward;
    payload.points = 0;
    payload.reward_points = 0;
  } else {
    if (points <= 0) {
      if (typeof warningModal === "function")
        warningModal("STRENGTH requires points > 0");
      return;
    }
    payload.points = points;
    payload.reward_points = points;
    payload.xp_reward = 0;
    payload.reward_xp = 0;
  }

  var token = getToken();
  fetchMethod(
    "/api/challenges",
    function (status, res) {
      if (status >= 200 && status < 300) {
        if (typeof successModal === "function")
          successModal((res && res.message) || "Challenge created");

        if (descEl) descEl.value = "";
        if (ptsEl) ptsEl.value = "0";
        if (xpEl) xpEl.value = "0";

        syncRewardInputs();
        loadChallenges();
      } else {
        if (typeof warningModal === "function")
          warningModal((res && (res.message || res.error)) || "Create failed");
      }
    },
    "POST",
    payload,
    token,
  );
}

function loadChallenges() {
  if (!listEl) return;
  listEl.innerHTML = '<div class="text-muted">Loading…</div>';

  fetchMethod("/api/challenges", function (status, res) {
    if (!(status >= 200 && status < 300)) {
      listEl.innerHTML =
        '<div class="text-muted">Failed to load challenges.</div>';
      return;
    }

    _all = res && res.data ? res.data : res;
    _all = _all || [];
    renderFiltered();
  });
}

function renderFiltered() {
  if (!listEl) return;

  var q = String((searchInput && searchInput.value) || "")
    .trim()
    .toLowerCase();
  var cat = String(
    (filterCategory && filterCategory.value) || "ALL",
  ).toUpperCase();

  var rows = (_all || []).filter(function (c) {
    var d = String(c.description || c.title || "").toLowerCase();
    var cc = String(c.category || "").toUpperCase();
    var okQ = !q || d.indexOf(q) !== -1;
    var okC = cat === "ALL" || cc === cat;
    return okQ && okC;
  });

  if (!rows || rows.length === 0) {
    listEl.innerHTML = '<div class="text-muted">No matching challenges.</div>';
    return;
  }

  listEl.innerHTML = rows.map(renderRow).join("");

  qsa("[data-edit]", listEl).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-edit");
      var c = findById(id);
      if (c) promptEdit(c);
    });
  });

  qsa("[data-del]", listEl).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-del");
      if (!id) return;
      if (!window.confirm("Delete challenge #" + id + "?")) return;
      deleteChallenge(id);
    });
  });
}

function renderRow(c) {
  var id = String(c.challenge_id || c.id || "");
  var desc = String(c.description || c.title || "Challenge");
  var category = String(c.category || "").toUpperCase();

  // strength possible keys
  var points = Number(
    c.points != null ? c.points : c.reward_points != null ? c.reward_points : 0,
  );

  // cardio possible keys
  var xpReward = Number(
    c.xp_reward != null
      ? c.xp_reward
      : c.reward_xp != null
        ? c.reward_xp
        : c.xp != null
          ? c.xp
          : 0,
  );

  var rewardText =
    category === "CARDIO" ? "+" + xpReward + " XP" : "+" + points + " points";

  return (
    '<div class="card-soft p-3 mb-2">' +
    '<div class="d-flex justify-content-between align-items-start gap-2">' +
    "<div>" +
    '<div class="fw-bold">' +
    escapeHtml(desc) +
    "</div>" +
    '<div class="text-muted small mt-1">#' +
    escapeHtml(id) +
    (category
      ? ' • <span class="badge-soft">' + escapeHtml(category) + "</span>"
      : "") +
    "</div>" +
    '<div class="text-muted small mt-1">' +
    escapeHtml(rewardText) +
    "</div>" +
    "</div>" +
    '<div class="d-flex gap-2">' +
    '<button class="btn btn-soft btn-sm" data-edit="' +
    escapeHtml(id) +
    '">Edit</button>' +
    '<button class="btn btn-danger-soft btn-sm" data-del="' +
    escapeHtml(id) +
    '">Delete</button>' +
    "</div>" +
    "</div>" +
    "</div>"
  );
}

function findById(id) {
  id = String(id);
  for (var i = 0; i < (_all || []).length; i++) {
    var c = _all[i];
    var cid = String(c.challenge_id || c.id || "");
    if (cid === id) return c;
  }
  return null;
}

function promptEdit(c) {
  var id = c.challenge_id || c.id;

  var oldDesc = String(c.description || c.title || "");
  var oldCat = String(c.category || "STRENGTH").toUpperCase();

  var oldPoints = Number(
    c.points != null ? c.points : c.reward_points != null ? c.reward_points : 0,
  );

  var oldXp = Number(
    c.xp_reward != null
      ? c.xp_reward
      : c.reward_xp != null
        ? c.reward_xp
        : c.xp != null
          ? c.xp
          : 0,
  );

  var newDesc = window.prompt("Edit description:", oldDesc);
  if (newDesc == null) return;
  newDesc = String(newDesc).trim();
  if (!newDesc) {
    if (typeof warningModal === "function")
      warningModal("Description cannot be empty.");
    return;
  }

  var newCat = window.prompt("Edit category (STRENGTH or CARDIO):", oldCat);
  if (newCat == null) return;
  newCat = String(newCat).trim().toUpperCase();
  if (newCat !== "STRENGTH" && newCat !== "CARDIO") {
    if (typeof warningModal === "function")
      warningModal("Category must be STRENGTH or CARDIO");
    return;
  }

  var payload = {
    description: newDesc,
    category: newCat,
    points: 0,
    reward_points: 0,
    xp_reward: 0,
    reward_xp: 0,
  };

  if (newCat === "CARDIO") {
    var x = window.prompt("Edit XP (Cardio):", String(oldXp));
    if (x == null) return;
    var xpReward = toPosInt(x);
    if (xpReward <= 0) {
      if (typeof warningModal === "function")
        warningModal("CARDIO requires XP > 0");
      return;
    }
    payload.xp_reward = xpReward;
    payload.reward_xp = xpReward;
    payload.points = 0;
    payload.reward_points = 0;
  } else {
    var p = window.prompt("Edit points (Strength):", String(oldPoints));
    if (p == null) return;
    var pts = toPosInt(p);
    if (pts <= 0) {
      if (typeof warningModal === "function")
        warningModal("STRENGTH requires points > 0");
      return;
    }
    payload.points = pts;
    payload.reward_points = pts;
    payload.xp_reward = 0;
    payload.reward_xp = 0;
  }

  var token = getToken();
  fetchMethod(
    "/api/challenges/" + id,
    function (status, res) {
      if (status >= 200 && status < 300) {
        if (typeof successModal === "function") successModal("Updated!");
        loadChallenges();
      } else {
        if (typeof warningModal === "function")
          warningModal((res && (res.message || res.error)) || "Update failed");
      }
    },
    "PUT",
    payload,
    token,
  );
}

function deleteChallenge(id) {
  var token = getToken();
  fetchMethod(
    "/api/challenges/" + id,
    function (status, res) {
      if (status >= 200 && status < 300) {
        if (typeof successModal === "function") successModal("Deleted!");
        loadChallenges();
      } else {
        if (typeof warningModal === "function")
          warningModal((res && (res.message || res.error)) || "Delete failed");
      }
    },
    "DELETE",
    {},
    token,
  );
}

function toPosInt(v) {
  var n = Number(v);
  if (!isFinite(n)) return 0;
  n = Math.floor(n);
  if (n < 0) n = 0;
  return n;
}
