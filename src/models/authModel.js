const pool = require("../services/db");

// Used in register() and rollback resolver
module.exports.selectUserByUsernameOrEmail = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      u.username AS username,
      a.email AS email
    FROM User u
    LEFT JOIN UserAuth a
      ON a.user_id = u.user_id
    WHERE u.username = ? OR a.email = ?
    LIMIT 1;
  `;
  const VALUES = [data.username, data.email];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Used in createUserAuthRow()
module.exports.insertUserAuth = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserAuth (user_id, email, password_hash, is_admin)
    VALUES (?, ?, ?, ?);
  `;
  const VALUES = [data.user_id, data.email, data.password_hash, data.is_admin];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Used in login()
module.exports.selectUserForLogin = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      u.user_id,
      u.username,
      a.password_hash,
      a.is_admin
    FROM User u
    INNER JOIN UserAuth a
      ON a.user_id = u.user_id
    WHERE u.username = ? OR a.email = ?
    LIMIT 1;
  `;
  const VALUES = [data.login, data.login];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
