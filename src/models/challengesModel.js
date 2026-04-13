const pool = require("../services/db");

module.exports.getAll = (callback) => {
  const SQL = `
    SELECT challenge_id, creator_id, description, points, category, xp_reward, created_at
    FROM WellnessChallenge
    ORDER BY challenge_id ASC;
  `;
  pool.query(SQL, callback);
};

module.exports.getById = (challenge_id, callback) => {
  const SQL = `
    SELECT challenge_id, creator_id, description, points, category, xp_reward
    FROM WellnessChallenge
    WHERE challenge_id = ?
    LIMIT 1;
  `;
  pool.query(SQL, [challenge_id], callback);
};

module.exports.create = (data, callback) => {
  const SQL = `
    INSERT INTO WellnessChallenge (creator_id, description, points, category, xp_reward)
    VALUES (?, ?, ?, ?, ?);
  `;
  pool.query(
    SQL,
    [
      data.creator_id,
      data.description,
      data.points,
      data.category,
      data.xp_reward,
    ],
    callback,
  );
};

module.exports.update = (challenge_id, data, callback) => {
  const SQL = `
    UPDATE WellnessChallenge
    SET description=?, points=?, category=?, xp_reward=?
    WHERE challenge_id=?;
  `;
  pool.query(
    SQL,
    [
      data.description,
      data.points,
      data.category,
      data.xp_reward,
      challenge_id,
    ],
    callback,
  );
};

module.exports.remove = (challenge_id, callback) => {
  const SQL = `DELETE FROM WellnessChallenge WHERE challenge_id=?;`;
  pool.query(SQL, [challenge_id], callback);
};

// --- aliases your controllers expect ---
module.exports.selectAllChallenges = (callback) =>
  module.exports.getAll(callback);

module.exports.selectChallengeById = (data, callback) =>
  module.exports.getById(data.challenge_id, callback);

module.exports.insertChallenge = (data, callback) =>
  module.exports.create(data, callback);

module.exports.updateChallenge = (data, callback) =>
  module.exports.update(data.challenge_id, data, callback);

module.exports.deleteChallengeById = (data, callback) =>
  module.exports.remove(data.challenge_id, callback);
