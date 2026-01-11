const challengesModel = require("../models/challengesModel");
const userCompletionModel = require("../models/userCompletionModel");

// POST /challenges
// POST /challenges
module.exports.createChallenge = (req, res) => {
  const creatorId = parseInt(req.body.user_id, 10);

  if (Number.isNaN(creatorId) || creatorId <= 0) {
    res
      .status(400)
      .json({ message: "Error: user_id must be a positive integer" });
    return;
  }

  // category is optional:
  // - if provided, must be CARDIO or STRENGTH
  // - if not provided, we infer:
  //    xp_reward > 0 => CARDIO
  //    else => STRENGTH
  let category = req.body.category;

  if (category !== undefined) {
    category = String(category).trim().toUpperCase();
  } else {
    const guessXp = parseInt(req.body.xp_reward, 10);
    if (!Number.isNaN(guessXp) && guessXp > 0) category = "CARDIO";
    else category = "STRENGTH";
  }

  let points = 0;
  let xpReward = 0;

  if (category === "CARDIO") {
    // CARDIO: requires xp_reward, points forced to 0
    xpReward = parseInt(req.body.xp_reward, 10);

    if (Number.isNaN(xpReward) || xpReward <= 0) {
      res.status(400).json({
        message:
          "Error: xp_reward must be a positive integer for CARDIO challenges",
      });
      return;
    }

    points = 0;
  } else if (category === "STRENGTH") {
    // STRENGTH: requires points, xp_reward forced to 0
    points = parseInt(req.body.points, 10);

    if (Number.isNaN(points) || points <= 0) {
      res.status(400).json({
        message:
          "Error: points must be a positive integer for STRENGTH challenges",
      });
      return;
    }

    xpReward = 0;
  } else {
    res.status(400).json({
      message: "Error: category must be CARDIO or STRENGTH",
    });
    return;
  }

  const data = {
    description: req.body.description,
    creator_id: creatorId,
    points: points,
    category: category,
    xp_reward: xpReward,
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error createChallenge:", error);
      res.status(500).json(error);
    } else {
      // If you want CA-spec strict response only, remove category/xp_reward below.
      res.status(201).json({
        challenge_id: results.insertId,
        description: data.description,
        creator_id: data.creator_id,
        points: data.points,
        category: data.category,
        xp_reward: data.xp_reward,
      });
    }
  };

  challengesModel.insertChallenge(data, callback);
};

// GET /challenges
module.exports.getAllChallenges = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      console.error("Error getAllChallenges:", error);
      res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };

  challengesModel.selectAllChallenges(callback);
};

// middleware: attach challenge
module.exports.checkChallengeExists = (req, res, next) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkChallengeExists:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Challenge not found" });
      } else {
        req.challenge = results[0];
        next();
      }
    }
  };

  challengesModel.selectChallengeById(data, callback);
};

// middleware: owner check => (403)
module.exports.checkChallengeOwner = (req, res, next) => {
  // spec: body.user_id must match creator_id of challenge
  if (req.body.user_id !== req.challenge.creator_id) {
    res.status(403).json({ message: "Forbidden: not challenge owner" });
    return;
  }
  next();
};

// PUT /challenges/:challenge_id
module.exports.updateChallenge = (req, res, next) => {
  const data = {
    challenge_id: req.params.challenge_id,
    description: req.body.description,
    points: req.body.points,
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error updateChallenge:", error);
      res.status(500).json(error);
    } else {
      if (results.affectedRows === 0) {
        res.status(404).json({ message: "Challenge not found" });
      } else {
        next();
      }
    }
  };

  challengesModel.updateChallenge(data, callback);
};

// return updated challenge
module.exports.getUpdatedChallenge = (req, res) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error getUpdatedChallenge:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Challenge not found" });
      } else {
        res.status(200).json(results[0]);
      }
    }
  };

  challengesModel.selectChallengeById(data, callback);
};

// middleware: delete completions first
module.exports.deleteChallengeCompletions = (req, res, next) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error) => {
    if (error) {
      console.error("Error deleteChallengeCompletions:", error);
      res.status(500).json(error);
    } else {
      next();
    }
  };

  userCompletionModel.deleteCompletionsByChallengeId(data, callback);
};

// DELETE /challenges/:challenge_id
module.exports.deleteChallenge = (req, res) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error deleteChallenge:", error);
      res.status(500).json(error);
    } else {
      if (results.affectedRows === 0) {
        res.status(404).json({ message: "Challenge not found" });
      } else {
        res.status(204).send();
      }
    }
  };

  challengesModel.deleteChallengeById(data, callback);
};
