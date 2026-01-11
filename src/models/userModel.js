const pool = require("../services/db");

// GET /users
module.exports.selectAllUsers = (callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, points
    FROM User
    ORDER BY user_id ASC;
  `;
  pool.query(SQLSTATEMENT, callback);
};

// POST /users
module.exports.insertUser = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO User (username)
    VALUES (?);
  `;
  const VALUES = [data.username];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// GET /users/:user_id
module.exports.selectUserById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, points
    FROM User
    WHERE user_id = ?;
  `;
  const VALUES = [data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Used for 409 check
module.exports.selectUserByUsername = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, points
    FROM User
    WHERE username = ?;
  `;
  const VALUES = [data.username];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// PUT /users/:user_id
module.exports.updateUser = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET username = ?, points = ?
    WHERE user_id = ?;
  `;
  const VALUES = [data.username, data.points, data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// completion reward: add points
module.exports.addPointsToUser = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET points = points + ?,
        lifetime_points = lifetime_points + ?
    WHERE user_id = ?;
  `;
  const VALUES = [data.points_to_add, data.points_to_add, data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.deductUserPoints = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET points = points - ?
    WHERE user_id = ? AND points >= ?;
  `;
  const VALUES = [data.amount, data.user_id, data.amount];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Leaderboard
module.exports.selectTopLeaderboard = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, lifetime_points
    FROM User
    ORDER BY lifetime_points DESC
    LIMIT ?;
  `;
  const VALUES = [data.limit];

  pool.query(SQLSTATEMENT, VALUES, callback);
};
