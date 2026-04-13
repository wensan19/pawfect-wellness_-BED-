// public/js/login.js
initNavbar("navHome");

var form = document.getElementById("loginForm");
var msg = document.getElementById("msg");

if (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (msg) msg.textContent = "";

    var login = (document.getElementById("login") || {}).value || "";
    var password = (document.getElementById("password") || {}).value || "";

    var payload = { login: String(login).trim(), password: String(password) };

    fetchMethod(
      "/api/auth/login",
      function (status, res) {
        if (status >= 200 && status < 300) {
          // Your backend returns token/username/is_admin at top-level (as shown in your JSON)
          setSession(res.token, res.username, res.is_admin);
          window.location.href = "/dashboard.html";
        } else {
          var err = (res && (res.message || res.error)) || "Login failed";
          if (msg) msg.textContent = err;
          else alert(err);
        }
      },
      "POST",
      payload,
      null,
    );
  });
}
