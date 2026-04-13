const challengesModel = require("../models/challengesModel");
const userCompletionModel = require("../models/userCompletionModel");
const respond = require("../respond"); // ✅ add this

function normalizeChallengePayload(body) {
  const b = body || {};
  let category = b.category;

  if (category !== undefined) {
    category = String(category).trim().toUpperCase();
  } else {
    const guessXp = parseInt(b.xp_reward, 10);
    if (!Number.isNaN(guessXp) && guessXp > 0) category = "CARDIO";
    else category = "STRENGTH";
  }

  let points = 0;
  let xpReward = 0;

  if (category === "CARDIO") {
    xpReward = parseInt(b.xp_reward, 10);
    if (Number.isNaN(xpReward) || xpReward <= 0) {
      return {
        ok: false,
        message:
          "Error: xp_reward must be a positive integer for CARDIO challenges",
      };
    }
    points = 0;
  } else if (category === "STRENGTH") {
    points = parseInt(b.points, 10);
    if (Number.isNaN(points) || points <= 0) {
      return {
        ok: false,
        message:
          "Error: points must be a positive integer for STRENGTH challenges",
      };
    }
    xpReward = 0;
  } else {
    return { ok: false, message: "Error: category must be CARDIO or STRENGTH" };
  }

  return { ok: true, category, points, xp_reward: xpReward };
}

// POST /challenges (logged-in)
module.exports.createChallenge = (req, res) => {
  const creatorId = parseInt(res.locals.user_id, 10);

  if (Number.isNaN(creatorId) || creatorId <= 0) {
    return respond.unauthorized(res, "Error: invalid token");
  }

  const norm = normalizeChallengePayload(req.body);
  if (!norm.ok) return respond.badRequest(res, norm.message);

  const data = {
    description: req.body.description,
    creator_id: creatorId,
    points: norm.points,
    category: norm.category,
    xp_reward: norm.xp_reward,
  };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error createChallenge");
    }

    // ✅ standard: created + data object
    return respond.created(
      res,
      {
        challenge_id: results.insertId,
        description: data.description,
        creator_id: data.creator_id,
        points: data.points,
        category: data.category,
        xp_reward: data.xp_reward,
      },
      "Challenge created successfully",
    );
  };

  challengesModel.insertChallenge(data, callback);
};

// GET /challenges
module.exports.getAllChallenges = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error getAllChallenges");
    }
    return respond.ok(res, results, "OK");
  };

  challengesModel.selectAllChallenges(callback);
};

// middleware: attach challenge
module.exports.checkChallengeExists = (req, res, next) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error checkChallengeExists");
    }

    if (!results || results.length === 0) {
      return respond.notFound(res, "Challenge not found");
    }

    req.challenge = results[0];
    return next();
  };

  challengesModel.selectChallengeById(data, callback);
};

// OWNER OR ADMIN
module.exports.checkChallengeOwnerOrAdmin = (req, res, next) => {
  const tokenUserId = Number(res.locals.user_id);
  const isAdmin = Boolean(res.locals.is_admin);
  const creatorId = Number(req.challenge && req.challenge.creator_id);

  if (isAdmin) return next();
  if (tokenUserId && creatorId && tokenUserId === creatorId) return next();

  return respond.forbidden(res, "Forbidden: not challenge owner");
};

// PUT /challenges/:challenge_id
module.exports.updateChallenge = (req, res, next) => {
  const norm = normalizeChallengePayload(req.body);
  if (!norm.ok) return respond.badRequest(res, norm.message);

  const data = {
    challenge_id: req.params.challenge_id,
    description: req.body.description,
    points: norm.points,
    category: norm.category,
    xp_reward: norm.xp_reward,
  };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error updateChallenge");
    }
    if (!results || results.affectedRows === 0) {
      return respond.notFound(res, "Challenge not found");
    }
    return next();
  };

  challengesModel.updateChallenge(data, callback);
};

// return updated challenge
module.exports.getUpdatedChallenge = (req, res) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error getUpdatedChallenge");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Challenge not found");
    }
    return respond.ok(res, results[0], "Challenge updated successfully");
  };

  challengesModel.selectChallengeById(data, callback);
};

// delete completions first
module.exports.deleteChallengeCompletions = (req, res, next) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error) => {
    if (error) {
      return respond.serverError(
        res,
        error,
        "Error deleteChallengeCompletions",
      );
    }
    return next();
  };

  userCompletionModel.deleteCompletionsByChallengeId(data, callback);
};

// DELETE /challenges/:challenge_id
module.exports.deleteChallenge = (req, res) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error deleteChallenge");
    }
    if (!results || results.affectedRows === 0) {
      return respond.notFound(res, "Challenge not found");
    }
    return respond.noContent(res);
  };

  challengesModel.deleteChallengeById(data, callback);
};
