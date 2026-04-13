// public/js/dashboard.js
initNavbar("navDash");
requireAuth("/index.html");

var pointsEl = document.getElementById("points");
var uidEl = document.getElementById("uid");
var listEl = document.getElementById("list");
var refreshBtn = document.getElementById("refreshBtn");

var adminLink = document.getElementById("adminLink");

if (refreshBtn) refreshBtn.addEventListener("click", loadAll);

loadAll();

function loadAll() {
  fetchMe(function (s, r) {
    if (s !== 200 || !r || !r.data) {
      warningModal("Please login again.");
      clearSession();
      window.location.href = "/login.html";
      return;
    }

    // ✅ show admin console button if admin
    if (adminLink) {
      if (isAdmin && typeof isAdmin === "function" && isAdmin()) {
        adminLink.classList.remove("d-none");
        adminLink.style.display = "";
      } else {
        adminLink.classList.add("d-none");
        adminLink.style.display = "none";
      }
    }

    var uid = r.data.user_id;
    if (uidEl) uidEl.textContent = String(uid);

    loadProfile(uid, function () {
      loadChallenges(uid);
    });
  });
}

function loadProfile(uid, done) {
  fetchMethod("/api/users/" + uid, function (status, res) {
    if (status >= 200 && status < 300) {
      var user = res && res.data ? res.data : res;
      var money = Number(user && user.points ? user.points : 0);
      if (pointsEl) pointsEl.textContent = "$" + money;
    } else {
      if (pointsEl) pointsEl.textContent = "—";
    }
    if (typeof done === "function") done();
  });
}

function loadChallenges(uid) {
  if (!listEl) return;
  listEl.innerHTML = '<div class="text-muted">Loading challenges…</div>';

  // 1) get challenges (public)
  fetchMethod("/api/challenges", function (s1, challengesRes) {
    if (!(s1 >= 200 && s1 < 300)) {
      warningModal(
        (challengesRes && (challengesRes.message || challengesRes.error)) ||
          "Failed to load challenges",
      );
      listEl.innerHTML = "";
      return;
    }

    var challenges =
      challengesRes && challengesRes.data ? challengesRes.data : challengesRes;

    // 2) get my completions (protected)
    var token = getToken();
    fetchMethod(
      "/api/users/" + uid + "/completions",
      function (s2, compRes) {
        var completedRows = [];
        if (s2 >= 200 && s2 < 300) {
          completedRows = compRes && compRes.data ? compRes.data : compRes;
        }

        var completedSet = new Set(
          (completedRows || []).map(function (r) {
            return Number(r.challenge_id || r.id || r.challengeId);
          }),
        );

        if (!challenges || challenges.length === 0) {
          listEl.innerHTML =
            '<div class="card-soft p-3">' +
            '<div class="fw-bold">No challenges yet 🐾</div>' +
            '<div class="text-muted small mt-1">Wait for new challenges to be created.</div>' +
            "</div>";
          return;
        }

        // show incomplete first
        var sorted = (challenges || []).slice().sort(function (a, b) {
          var aId = Number(a.challenge_id || a.id);
          var bId = Number(b.challenge_id || b.id);
          var aDone = completedSet.has(aId);
          var bDone = completedSet.has(bId);
          if (aDone === bDone) return 0;
          return aDone ? 1 : -1;
        });

        listEl.innerHTML = sorted
          .map(function (c) {
            return renderChallengeCard(c, completedSet);
          })
          .join("");

        qsa("[data-complete]", listEl).forEach(function (btn) {
          btn.addEventListener("click", function () {
            completeChallenge(
              uid,
              btn.getAttribute("data-complete"),
              btn.getAttribute("data-category"),
            );
          });
        });
      },
      "GET",
      null,
      token,
    );
  });
}

function renderChallengeCard(c, completedSet) {
  var id = Number(c.challenge_id || c.id);
  var desc = c.description || c.title || "Challenge";
  var category = c.category || "General";
  var done = completedSet.has(id);

  var catUpper = String(category || "").toUpperCase();

  // ✅ Fix reward display:
  // STRENGTH: points
  // CARDIO: xp_reward / reward_xp / xp
  var points = Number(c.reward_points || c.points || 0);
  var xp = Number(c.xp_reward || c.reward_xp || c.xp || 0);

  var rewardText =
    catUpper === "CARDIO"
      ? '<div class="fw-bold">+' +
        escapeHtml(String(xp)) +
        '</div><div class="text-muted small">xp</div>'
      : '<div class="fw-bold">+' +
        escapeHtml(String(points)) +
        '</div><div class="text-muted small">points</div>';

  var btnHtml = done
    ? '<button class="btn btn-success-soft btn-sm" disabled>Completed</button>'
    : '<button class="btn btn-pastel btn-sm" data-complete="' +
      escapeHtml(String(id)) +
      '" data-category="' +
      escapeHtml(String(category)) +
      '">Complete</button>';

  return (
    '<div class="card-soft p-3 mb-2">' +
    '<div class="d-flex justify-content-between align-items-start gap-2">' +
    "<div>" +
    '<div class="fw-bold">' +
    escapeHtml(desc) +
    "</div>" +
    '<div class="text-muted small mt-1">Category: <span class="badge-soft">' +
    escapeHtml(category) +
    "</span></div>" +
    "</div>" +
    '<div class="text-end">' +
    rewardText +
    "</div>" +
    "</div>" +
    '<div class="mt-2 d-flex gap-2">' +
    btnHtml +
    "</div>" +
    "</div>"
  );
}

function completeChallenge(uid, challengeId, category) {
  var details = window.prompt("Tell us what you did (details):", "");
  if (!details) return;

  var token = getToken();

  // ✅ CHANGE: No more dog_id selection.
  // Backend will add CARDIO xp to ALL dogs by owner_id.
  var data = { details: String(details).trim() };

  postCompletion(challengeId, data, token);
}

function postCompletion(challengeId, data, token) {
  fetchMethod(
    "/api/challenges/" + challengeId,
    function (status, res) {
      if (status >= 200 && status < 300) {
        successModal((res && res.message) || "Completed!");
        loadAll();
      } else {
        warningModal((res && (res.message || res.error)) || "Complete failed");
      }
    },
    "POST",
    data,
    token,
  );
}
