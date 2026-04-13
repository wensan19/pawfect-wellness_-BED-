// public/js/navbar.js
// Navbar init (classic scripts, no )

function initNavbar(activeId) {
  if (activeId) {
    var activeEl = document.getElementById(activeId);
    if (activeEl) activeEl.classList.add("active");
  }

  var whoEl = document.getElementById("navWhoami");
  var logoutBtn = document.getElementById("logoutBtn");

  var authEls = qsa("[data-auth-only]");
  var guestEls = qsa("[data-guest-only]");

  if (isLoggedIn()) {
    authEls.forEach(function (el) {
      el.style.display = "";
      el.classList.remove("d-none");
    });
    guestEls.forEach(function (el) {
      el.style.display = "none";
      el.classList.add("d-none");
    });

    if (whoEl) whoEl.textContent = getUsername() ? "Hi, " + getUsername() : "Logged in";
    if (logoutBtn) logoutBtn.style.display = "";
  } else {
    authEls.forEach(function (el) {
      el.style.display = "none";
      el.classList.add("d-none");
    });
    guestEls.forEach(function (el) {
      el.style.display = "";
      el.classList.remove("d-none");
    });

    if (whoEl) whoEl.textContent = "";
    if (logoutBtn) logoutBtn.style.display = "none";
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", function (e) {
      e.preventDefault();
      clearSession();
      window.location.href = "/index.html";
    });
  }
}

// Legacy name used across pages
function refreshBalance() {
  // kept for compatibility; no balance pill in UI
}
