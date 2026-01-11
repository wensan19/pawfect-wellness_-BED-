const pool = require("../services/db");

// POST /challenges
module.exports.insertChallenge = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO WellnessChallenge (description, creator_id, points, category, xp_reward)
    VALUES (?, ?, ?, ?, ?);
  `;
  const VALUES = [
    data.description,
    data.creator_id,
    data.points,
    data.category,
    data.xp_reward,
  ];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// GET /challenges
module.exports.selectAllChallenges = (callback) => {
  const SQLSTATEMENT = `
    SELECT challenge_id, description, creator_id, points
    FROM WellnessChallenge
    ORDER BY challenge_id ASC;
  `;
  pool.query(SQLSTATEMENT, callback);
};

//  PUT/DELETE/Completion reward
module.exports.selectChallengeById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT challenge_id, description, creator_id, points, category, xp_reward
    FROM WellnessChallenge
    WHERE challenge_id = ?;
  `;
  const VALUES = [data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// PUT /challenges/:challenge_id
module.exports.updateChallenge = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE WellnessChallenge
    SET description = ?, points = ?
    WHERE challenge_id = ?;
  `;
  const VALUES = [data.description, data.points, data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// DELETE /challenges/:challenge_id
module.exports.deleteChallengeById = (data, callback) => {
  const SQLSTATEMENT = `
    DELETE FROM WellnessChallenge
    WHERE challenge_id = ?;
  `;
  const VALUES = [data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
