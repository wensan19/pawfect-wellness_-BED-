const userModel = require("../models/userModel");
const challengesModel = require("../models/challengesModel");
const userCompletionModel = require("../models/userCompletionModel");
const dogModel = require("../models/dogModel");

// check user exists
module.exports.checkUserExists = (req, res, next) => {
  const data = { user_id: req.body.user_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUserExists:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "User not found" });
      } else {
        req.user = results[0];
        next();
      }
    }
  };

  userModel.selectUserById(data, callback);
};

// check challenge exists and attach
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

// to prevent duplicate completion
module.exports.checkAlreadyCompleted = (req, res, next) => {
  const data = {
    challenge_id: req.params.challenge_id,
    user_id: req.body.user_id,
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkAlreadyCompleted:", error);
      res.status(500).json(error);
    } else {
      if (results.length > 0) {
        res
          .status(409)
          .json({ message: "Challenge already completed by this user" });
      } else {
        next();
      }
    }
  };

  userCompletionModel.selectCompletionByChallengeAndUser(data, callback);
};

// POST completion: insert record
module.exports.createCompletion = (req, res, next) => {
  const data = {
    challenge_id: req.params.challenge_id,
    user_id: req.body.user_id,
    dog_id: req.body.dog_id !== undefined ? req.body.dog_id : null,
    details: req.body.details,
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error createCompletion:", error);
      res.status(500).json(error);
    } else {
      req.complete_id = results.insertId;
      next();
    }
  };

  userCompletionModel.insertCompletion(data, callback);
};

// reward: always add challenge.points to user.points
module.exports.applyRewardByCategory = (req, res, next) => {
  // STRENGTH => points to user
  if (req.challenge.category === "STRENGTH") {
    const data = {
      user_id: req.body.user_id,
      points_to_add: req.challenge.points,
    };

    const callback = (error, results) => {
      if (error) {
        console.error("Error applyRewardByCategory(STRENGTH):", error);
        res.status(500).json(error);
      } else {
        if (results.affectedRows === 0) {
          res.status(404).json({ message: "User not found" });
        } else {
          next();
        }
      }
    };

    userModel.addPointsToUser(data, callback);
    return;
  }

  // CARDIO => xp to dog
  if (req.challenge.category === "CARDIO") {
    const data = {
      dog_id: req.body.dog_id,
      xp: req.challenge.xp_reward,
    };

    const callback = (error, results) => {
      if (error) {
        console.error("Error applyRewardByCategory(CARDIO):", error);
        res.status(500).json(error);
      } else {
        if (results.affectedRows === 0) {
          res.status(404).json({ message: "Dog not found" });
        } else {
          next();
        }
      }
    };

    dogModel.addXpToDog(data, callback);
    return;
  }

  res.status(500).json({ message: "Error: invalid challenge category" });
};

// return created completion
module.exports.getCreatedCompletion = (req, res) => {
  const data = { completion_id: req.complete_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error getCreatedCompletion:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Completion not found" });
      } else {
        res.status(201).json(results[0]);
      }
    }
  };

  userCompletionModel.selectCompletionById(data, callback);
};

// GET attempts list for challenge
module.exports.getAttemptsByChallenge = (req, res) => {
  const data = { challenge_id: req.params.challenge_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error getAttemptsByChallenge:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "No attempts for this challenge" });
      } else {
        res.status(200).json(results);
      }
    }
  };

  userCompletionModel.selectAttemptsByChallengeId(data, callback);
};

// CARDIO requires dog_id in body
module.exports.requireDogIdIfCardio = (req, res, next) => {
  if (req.challenge.category !== "CARDIO") {
    req.body.dog_id = null;
    next();
    return;
  }

  if (req.body.dog_id === undefined) {
    res
      .status(400)
      .json({ message: "Error: dog_id is required for CARDIO challenges" });
    return;
  }

  const dogId = parseInt(req.body.dog_id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    res
      .status(400)
      .json({ message: "Error: dog_id must be a positive integer" });
    return;
  }

  req.body.dog_id = dogId;
  next();
};

// ensure dog exists + belongs to user for CARDIO
module.exports.checkDogExistsAndOwned = (req, res, next) => {
  if (req.challenge.category !== "CARDIO") {
    next();
    return;
  }

  const data = { dog_id: req.body.dog_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkDogExistsAndOwned:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Dog not found" });
        return;
      }

      const dog = results[0];

      if (dog.owner_id !== req.body.user_id) {
        res.status(403).json({ message: "Forbidden: not correct owner" });
        return;
      }

      next();
    }
  };

  dogModel.selectDogById(data, callback);
};
