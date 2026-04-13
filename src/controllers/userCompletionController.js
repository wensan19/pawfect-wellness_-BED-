const userCompletionModel = require("../models/userCompletionModel");
const userModel = require("../models/userModel");
const challengesModel = require("../models/challengesModel");
const dogModel = require("../models/dogModel");
const respond = require("../respond"); // ✅ add this

module.exports.checkUserExists = (req, res, next) => {
  const data = { user_id: req.body.user_id };

  userModel.selectUserById(data, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error checkUserExists");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "User not found");
    }
    req.user = results[0];
    return next();
  });
};

module.exports.checkChallengeExists = (req, res, next) => {
  const data = { challenge_id: req.params.challenge_id };

  challengesModel.selectChallengeById(data, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error checkChallengeExists");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Challenge not found");
    }
    req.challenge = results[0];
    return next();
  });
};

module.exports.requireDogIdIfCardio = (req, res, next) => {
  const category = String((req.challenge && req.challenge.category) || "")
    .trim()
    .toUpperCase();

  if (category !== "CARDIO") return next();

  if (req.body.dog_id === undefined || req.body.dog_id === null) {
    return respond.badRequest(
      res,
      "Error: dog_id is required for CARDIO challenge",
    );
  }

  return next();
};

module.exports.checkDogExistsAndOwned = (req, res, next) => {
  const category = String((req.challenge && req.challenge.category) || "")
    .trim()
    .toUpperCase();

  if (category !== "CARDIO") return next();

  const data = { dog_id: req.body.dog_id };

  dogModel.selectDogById(data, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error checkDogExistsAndOwned");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Dog not found");
    }

    const dog = results[0];
    if (Number(dog.owner_id) !== Number(req.body.user_id)) {
      return respond.forbidden(res, "Forbidden: dog not owned by user");
    }

    req.dog = dog;
    return next();
  });
};

module.exports.checkAlreadyCompleted = (req, res, next) => {
  const data = {
    user_id: req.body.user_id,
    challenge_id: req.params.challenge_id,
  };

  userCompletionModel.selectCompletionByUserAndChallenge(
    data,
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error checkAlreadyCompleted");
      }
      if (results && results.length > 0) {
        return respond.conflict(res, "Challenge already completed");
      }
      return next();
    },
  );
};

module.exports.createCompletion = (req, res, next) => {
  const data = {
    user_id: req.body.user_id,
    challenge_id: req.params.challenge_id,
  };

  userCompletionModel.insertCompletion(data, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error createCompletion");
    }
    req.complete_id = results.insertId;
    return next();
  });
};

module.exports.createCompletionMeta = (req, res, next) => {
  const data = {
    completion_id: req.complete_id,
    dog_id: req.body.dog_id || null,
    details: req.body.details || "",
  };

  userCompletionModel.insertCompletionMeta(data, (error) => {
    if (error) {
      return respond.serverError(res, error, "Error createCompletionMeta");
    }
    return next();
  });
};

module.exports.applyRewardByCategory = (req, res, next) => {
  const category = String((req.challenge && req.challenge.category) || "")
    .trim()
    .toUpperCase();

  const pointsReward =
    parseInt((req.challenge && req.challenge.points) || 0, 10) || 0;

  const xpReward =
    parseInt((req.challenge && req.challenge.xp_reward) || 0, 10) || 0;

  res.locals.reward = {
    category,
    points_awarded: category === "STRENGTH" ? pointsReward : 0,
    xp_awarded: category === "CARDIO" ? xpReward : 0,
  };

  if (category === "STRENGTH") {
    if (pointsReward <= 0) return next();

    return userModel.addPointsToUser(
      { user_id: req.body.user_id, points_to_add: pointsReward },
      (error) => {
        if (error) {
          return respond.serverError(
            res,
            error,
            "Error applyRewardByCategory(STRENGTH)",
          );
        }
        return next();
      },
    );
  }

  if (category === "CARDIO") {
    if (xpReward <= 0) return next();

    return dogModel.addXpToDogsByOwner(
      { owner_id: req.body.user_id, xp: xpReward },
      (error) => {
        if (error) {
          return respond.serverError(
            res,
            error,
            "Error applyRewardByCategory(CARDIO)",
          );
        }
        return next();
      },
    );
  }

  return next();
};

module.exports.getCreatedCompletion = (req, res, next) => {
  userCompletionModel.selectCompletionById(
    { completion_id: req.complete_id },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error getCreatedCompletion");
      }
      if (!results || results.length === 0) {
        return respond.notFound(res, "Completion not found");
      }
      res.locals.completion = results[0];
      return next();
    },
  );
};

module.exports.loadUpdatedUser = (req, res, next) => {
  userModel.selectUserById({ user_id: req.body.user_id }, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadUpdatedUser");
    }
    res.locals.updated_user = results && results[0] ? results[0] : null;
    return next();
  });
};

module.exports.loadUpdatedDogs = (req, res, next) => {
  dogModel.selectDogsByOwner(
    { owner_id: req.body.user_id },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error loadUpdatedDogs");
      }
      res.locals.updated_dogs = results || [];
      return next();
    },
  );
};

module.exports.sendCompletionResponse = (req, res) => {
  // ✅ previously returned raw object with 201; keep 201 but consistent
  return respond.created(
    res,
    {
      completion: res.locals.completion,
      reward: res.locals.reward,
      updated_user: res.locals.updated_user,
      updated_dogs: res.locals.updated_dogs,
    },
    "Completion created successfully",
  );
};

module.exports.getAttemptsByChallenge = (req, res) => {
  userCompletionModel.selectCompletionsByChallenge(
    { challenge_id: req.params.challenge_id },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error getAttemptsByChallenge");
      }
      return respond.ok(res, results, "OK");
    },
  );
};

module.exports.getCompletionsByUser = (req, res) => {
  const userIdParam = Number(req.params.user_id);
  const tokenUserId = Number(res.locals.user_id);

  if (!res.locals.is_admin && userIdParam !== tokenUserId) {
    return respond.forbidden(res, "Forbidden");
  }

  userCompletionModel.selectCompletionsByUser(
    { user_id: userIdParam },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error getCompletionsByUser");
      }
      return respond.ok(res, results, "OK");
    },
  );
};
