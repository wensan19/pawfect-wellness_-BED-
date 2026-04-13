// public/js/index.js
initNavbar("navHome");

// --------- Login (on index) ----------
var loginForm = document.getElementById("loginForm");
var loginInput = document.getElementById("login");
var passwordInput = document.getElementById("password");
var msg = document.getElementById("msg");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (msg) msg.textContent = "";

    var payload = {
      login: String((loginInput && loginInput.value) || "").trim(),
      password: String((passwordInput && passwordInput.value) || ""),
    };

    if (!payload.login || !payload.password) {
      if (msg) msg.textContent = "Please enter login and password.";
      return;
    }

    fetchMethod(
      "/api/auth/login",
      function (status, res) {
        if (status >= 200 && status < 300) {
          // ✅ token only (no user_id storage)
          setSession(res.token, res.username, res.is_admin);
          window.location.href = "/dashboard.html";
        } else {
          var m = (res && (res.message || res.error)) || "Login failed";
          if (msg) msg.textContent = m;
          else alert(m);
        }
      },
      "POST",
      payload,
      null,
    );
  });
}

// --------- Featured challenges ----------
var featuredEl = document.getElementById("featuredChallenges");
// index.html must have: <div id="featuredChallenges"></div>

loadFeatured();

function loadFeatured() {
  if (!featuredEl) return;

  featuredEl.innerHTML =
    '<div class="text-muted">Loading featured challenges…</div>';

  fetchMethod("/api/challenges", function (status, res) {
    if (!(status >= 200 && status < 300)) {
      featuredEl.innerHTML =
        '<div class="text-muted">Failed to load challenges.</div>';
      return;
    }

    var rows = res && res.data ? res.data : res;
    rows = rows || [];

    if (rows.length === 0) {
      featuredEl.innerHTML = '<div class="text-muted">No challenges yet.</div>';
      return;
    }

    // Pick first 3
    var featured = rows.slice(0, 3);

    featuredEl.innerHTML = featured
      .map(function (c) {
        var desc = escapeHtml(c.description || c.title || "Challenge");

        // ✅ use raw value for logic, escaped for display
        var rawCat = String(c.category || "");
        var cat = escapeHtml(rawCat);

        var pts = Number(c.points || c.reward_points || 0);
        var xp = Number(c.xp_reward || 0);

        var rewardText =
          rawCat.toUpperCase() === "CARDIO"
            ? "+" + xp + " XP"
            : "+" + pts + " points";

        return (
          '<div class="card-soft p-3 mb-2">' +
          '<div class="fw-bold">' +
          desc +
          "</div>" +
          '<div class="text-muted small mt-1">' +
          (rawCat
            ? 'Category: <span class="badge-soft">' + cat + "</span>"
            : "") +
          "</div>" +
          '<div class="text-muted small mt-2">' +
          escapeHtml(rewardText) +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  });
}
