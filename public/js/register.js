// public/js/register.js
initNavbar("navHome");

var form = document.getElementById("registerForm");

if (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var username = (document.getElementById("username") || {}).value || "";
    var email = (document.getElementById("email") || {}).value || "";
    var password = (document.getElementById("password") || {}).value || "";
    var confirm_password = (document.getElementById("confirm_password") || {}).value || "";

    var payload = {
      username: String(username).trim(),
      email: String(email).trim(),
      password: String(password),
      confirm_password: String(confirm_password),
    };

    fetchMethod("/api/auth/register", function (status, res) {
      if (status >= 200 && status < 300) {
        setSession(res.token, res.username, res.is_admin);
        window.location.href = "/dashboard.html";
      } else {
        alert((res && (res.message || res.error)) || "Register failed");
      }
    }, "POST", payload, null);
  });
}
