//=====================================================================================
// FETCH METHOD
// This function uses the fetch API to make a request to the server.
//=====================================================================================
// fetchMethod <-- Frontend calling the Backend API
// It allows your HTML page to act as a Postman function
//
// fetchMethod(url, callback, method = "GET", data = null, token = null)
//
// 1. URL      = Route Endpoint e.g. /api/pokemon
// 2. Callback = Handles the data from backend response (status + json)
// 3. Method   = GET / PUT / POST / DELETE  (DEFAULT GET)
// 4. Data     = req.body you send to backend like Postman
// 5. Token    = JWT token stored in localStorage during Login/Register
//
// NOTE: Only this file should contain .then() / .catch() for CA2 compliance.

var currentUrl = window.location.origin;

function fetchMethod(url, callback, method = "GET", data = null, token = null) {
  const headers = {};

  if (data) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  var options = {
    method: String(method || "GET").toUpperCase(),
    headers: headers,
  };

  if (options.method !== "GET" && data !== null) {
    options.body = JSON.stringify(data);
  }

  fetch(url, options)
    .then((response) => {
      if (response.status == 204) {
        callback(response.status, {});
      } else {
        response.json().then((responseData) => callback(response.status, responseData));
      }
    })
    .catch((error) => console.error(`Error from ${method} ${url}:`, error));
}
