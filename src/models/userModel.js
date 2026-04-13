const pool = require("../services/db");

/**
 * USER MODEL (CA1 tables)
 * - Keep this model focused on CA1 User table + leaderboard + points updates
 * - When you need auth fields, we LEFT JOIN UserAuth (still no foreign keys)
 */

// GET /users
module.exports.selectAllUsers = (callback) => {
  const SQLSTATEMENT = `
    SELECT
      u.user_id,
      u.username,
      u.points,
      u.lifetime_points,
      u.created_at,
      ua.email,
      ua.is_admin
    FROM User u
    LEFT JOIN UserAuth ua ON ua.user_id = u.user_id
    ORDER BY u.user_id ASC;
  `;
  pool.query(SQLSTATEMENT, callback);
};

// GET /users/:user_id (used widely)
module.exports.selectUserById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      u.user_id,
      u.username,
      u.points,
      u.lifetime_points,
      u.created_at,
      ua.email,
      ua.is_admin
    FROM User u
    LEFT JOIN UserAuth ua ON ua.user_id = u.user_id
    WHERE u.user_id = ?
    LIMIT 1;
  `;
  const VALUES = [data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Used by /users POST conflict checks
module.exports.selectUserByUsername = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id
    FROM User
    WHERE LOWER(username) = LOWER(?)
    LIMIT 1;
  `;
  const VALUES = [data.username];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// POST /users (legacy CA1) + used by register
module.exports.insertUser = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO User (username, points, lifetime_points)
    VALUES (?, ?, ?);
  `;
  const VALUES = [
    data.username,
    data.points !== undefined ? data.points : 0,
    data.lifetime_points !== undefined ? data.lifetime_points : 0,
  ];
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

// Leaderboard
module.exports.selectTopLeaderboard = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, username, lifetime_points
    FROM User
    ORDER BY lifetime_points DESC, user_id ASC
    LIMIT ?;
  `;
  const VALUES = [data.limit];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Spend points (used as currency)
module.exports.deductUserPoints = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET points = points - ?
    WHERE user_id = ? AND points >= ?;
  `;
  const VALUES = [data.amount, data.user_id, data.amount];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Earn points + lifetime points
module.exports.addPointsToUser = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET points = points + ?, lifetime_points = lifetime_points + ?
    WHERE user_id = ?;
  `;
  const VALUES = [data.points_to_add, data.points_to_add, data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Used for rollback if UserAuth insert fails during register
module.exports.deleteUserById = (data, callback) => {
  const SQLSTATEMENT = `
    DELETE FROM User
    WHERE user_id = ?;
  `;
  const VALUES = [data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
