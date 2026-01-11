const pool = require("../services/db");
const dogModel = require("../models/dogModel");

// POST completion
module.exports.insertCompletion = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserCompletion (challenge_id, user_id, dog_id, details)
    VALUES (?, ?, ?, ?);
  `;
  const VALUES = [data.challenge_id, data.user_id, data.dog_id, data.details];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// GET attempts for a challenge
module.exports.selectAttemptsByChallengeId = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT user_id, details
    FROM UserCompletion
    WHERE challenge_id = ?
    ORDER BY completion_id ASC;
  `;
  const VALUES = [data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// return created record alias completion_id -> complete_id for spec
module.exports.selectCompletionById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT completion_id AS complete_id, challenge_id, user_id, details
    FROM UserCompletion
    WHERE completion_id = ?;
  `;
  const VALUES = [data.completion_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// DELETE completions when deleting challenge
module.exports.deleteCompletionsByChallengeId = (data, callback) => {
  const SQLSTATEMENT = `
    DELETE FROM UserCompletion
    WHERE challenge_id = ?;
  `;
  const VALUES = [data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// used to prevent duplicate completion rewards
module.exports.selectCompletionByChallengeAndUser = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT completion_id
    FROM UserCompletion
    WHERE challenge_id = ? AND user_id = ?
    LIMIT 1;
  `;
  const VALUES = [data.challenge_id, data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
