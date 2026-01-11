const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");
const challengesController = require("../controllers/challengesController");
const completionController = require("../controllers/userCompletionController");

// POST /challenges
router.post(
  "/",
  validate.requireBodyFields(["description", "user_id", "points"]),
  validate.requireNonEmptyStringBody("description"),
  validate.requireIntBody("user_id"),
  validate.requireIntBody("points"),
  challengesController.createChallenge
);

// GET /challenges
router.get("/", challengesController.getAllChallenges);

// PUT /challenges/:challenge_id
router.put(
  "/:challenge_id",
  validate.requireIntParam("challenge_id"),
  validate.requireBodyFields(["user_id", "description", "points"]),
  validate.requireIntBody("user_id"),
  validate.requireNonEmptyStringBody("description"),
  validate.requireIntBody("points"),
  challengesController.checkChallengeExists,
  challengesController.checkChallengeOwner,
  challengesController.updateChallenge,
  challengesController.getUpdatedChallenge
);

// DELETE /challenges/:challenge_id
router.delete(
  "/:challenge_id",
  validate.requireIntParam("challenge_id"),
  challengesController.checkChallengeExists,
  challengesController.deleteChallengeCompletions,
  challengesController.deleteChallenge
);

// POST /challenges/:challenge_id  create completion
router.post(
  "/:challenge_id",
  validate.requireIntParam("challenge_id"),
  validate.requireBodyFields(["user_id", "details"]),
  validate.requireIntBody("user_id"),
  validate.requireNonEmptyStringBody("details"),
  completionController.checkUserExists,
  completionController.checkChallengeExists,
  completionController.requireDogIdIfCardio,
  completionController.checkDogExistsAndOwned,
  completionController.checkAlreadyCompleted,
  completionController.createCompletion,
  completionController.applyRewardByCategory,
  completionController.getCreatedCompletion
);

// GET /challenges/:challenge_id  list attempts
router.get(
  "/:challenge_id",
  validate.requireIntParam("challenge_id"),
  completionController.checkChallengeExists,
  completionController.getAttemptsByChallenge
);

module.exports = router;
