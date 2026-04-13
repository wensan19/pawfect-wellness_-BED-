// public/js/leaderboard.js
initNavbar("navBoard");

var board = document.getElementById("board");
if (board) board.innerHTML = '<div class="text-muted">Loading…</div>';

fetchMethod("/api/users/leaderboard/top", function (status, res) {
  if (!board) return;
  if (!(status >= 200 && status < 300)) {
    board.innerHTML = '<div class="text-danger">Failed to load leaderboard</div>';
    return;
  }
  var rows = (res && res.data) ? res.data : res;
  if (!rows || rows.length === 0) {
    board.innerHTML = '<div class="text-muted">No data</div>';
    return;
  }

  board.innerHTML = rows
    .map(function (u, idx) {
      var name = escapeHtml(u.username || "User");
      var pts = Number(u.points || u.lifetime_points || 0);
      return (
        '<div class="card-soft p-3 mb-2 d-flex justify-content-between align-items-center">' +
        '<div><span class="badge-soft me-2">#' + (idx + 1) + '</span><span class="fw-bold">' + name + '</span></div>' +
        '<div class="fw-bold">' + pts + '</div>' +
        '</div>'
      );
    })
    .join("");
});
