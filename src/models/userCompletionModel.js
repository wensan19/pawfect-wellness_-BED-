const pool = require("../services/db");

/**
 * USER COMPLETION MODEL
 * - Keep CA1 UserCompletion table unchanged
 * - Store extra fields (dog_id, details) in UserCompletionMeta
 *
 * IMPORTANT:
 * - This file also includes ALIAS functions to match controller names.
 *   (Prevents "is not a function" runtime crashes)
 */

// POST completion (base table only)
module.exports.insertCompletion = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserCompletion (challenge_id, user_id)
    VALUES (?, ?);
  `;
  const VALUES = [data.challenge_id, data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Insert meta after base completion is created
module.exports.insertCompletionMeta = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserCompletionMeta (completion_id, dog_id, details)
    VALUES (?, ?, ?);
  `;
  const VALUES = [data.completion_id, data.dog_id, data.details];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// GET attempts for a challenge (all users)
module.exports.selectAttemptsByChallengeId = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT completion_id, challenge_id, user_id, completed_at
    FROM UserCompletion
    WHERE challenge_id = ?
    ORDER BY completed_at DESC;
  `;
  const VALUES = [data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// Check if this user has completed this challenge (block duplicates)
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

// GET completed challenges for a user
module.exports.selectCompletedChallengesByUser = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT challenge_id, completed_at
    FROM UserCompletion
    WHERE user_id = ?
    ORDER BY completed_at DESC;
  `;
  const VALUES = [data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// GET completion by id (include meta)
module.exports.selectCompletionById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      uc.completion_id,
      uc.challenge_id,
      uc.user_id,
      uc.completed_at,
      ucm.dog_id,
      ucm.details
    FROM UserCompletion uc
    LEFT JOIN UserCompletionMeta ucm ON ucm.completion_id = uc.completion_id
    WHERE uc.completion_id = ?
    LIMIT 1;
  `;
  const VALUES = [data.completion_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// DELETE all completions for a challenge (admin cleanup when deleting challenge)
module.exports.deleteCompletionsByChallengeId = (data, callback) => {
  const SQLSTATEMENT = `
    DELETE FROM UserCompletion
    WHERE challenge_id = ?;
  `;
  const VALUES = [data.challenge_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

/* -------------------------------------------------------
 * ALIASES (match controller function names)
 * ----------------------------------------------------- */

// Controller calls: selectCompletionByUserAndChallenge({user_id, challenge_id})
module.exports.selectCompletionByUserAndChallenge = (data, callback) => {
  return module.exports.selectCompletionByChallengeAndUser(
    { challenge_id: data.challenge_id, user_id: data.user_id },
    callback,
  );
};

// Controller calls: selectCompletionsByChallenge({challenge_id})
module.exports.selectCompletionsByChallenge = (data, callback) => {
  return module.exports.selectAttemptsByChallengeId(
    { challenge_id: data.challenge_id },
    callback,
  );
};

// Controller calls: selectCompletionsByUser({user_id})
module.exports.selectCompletionsByUser = (data, callback) => {
  return module.exports.selectCompletedChallengesByUser(
    { user_id: data.user_id },
    callback,
  );
};
