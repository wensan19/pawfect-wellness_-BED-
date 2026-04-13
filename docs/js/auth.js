// public/js/auth.js
// Token-only session handling (NO user_id stored, NO token decoding)

var SESSION_KEY = "session"; // ✅ consistent key
var __meCache = null;

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function setSession(token, username, is_admin) {
  var sess = {
    token: token || "",
    username: username || "",
    is_admin: is_admin === true || is_admin === 1 || is_admin === "1",
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
}

function clearSession() {
  // ✅ remove the real key
  localStorage.removeItem(SESSION_KEY);

  // ✅ cleanup old/legacy key if it exists
  localStorage.removeItem("pawfect_session_v1");

  __meCache = null;
}

function getToken() {
  var s = getSession();
  return s && s.token ? s.token : null;
}

function isLoggedIn() {
  return Boolean(getToken());
}

function getUsername() {
  var s = getSession();
  return s && s.username ? s.username : "";
}

function isAdmin() {
  var s = getSession();
  return Boolean(s && s.is_admin);
}

// Redirect if not logged in
function requireAuth(redirectUrl) {
  if (!isLoggedIn()) {
    window.location.href = redirectUrl || "/index.html";
    return false;
  }
  return true;
}

// Fetch /api/auth/me (token -> user_id) and cache in memory only
function fetchMe(callback) {
  if (__meCache) {
    callback(200, { data: __meCache });
    return;
  }

  var token = getToken();
  if (!token) {
    callback(401, { message: "No token" });
    return;
  }

  fetchMethod(
    "/api/auth/me",
    function (status, response) {
      if (status >= 200 && status < 300 && response && response.data) {
        __meCache = response.data;
      }
      callback(status, response);
    },
    "GET",
    null,
    token,
  );
}
