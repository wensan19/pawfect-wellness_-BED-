const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");
const challengesController = require("../controllers/challengesController");
const completionController = require("../controllers/userCompletionController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

// GET all challenges (public read)
router.get("/", challengesController.getAllChallenges);

// Create challenge (admin only)
router.post(
  "/",
  jwtMiddleware.verifyToken,
  jwtMiddleware.requireAdmin,
  validate.requireNonEmptyStringBody("description"),
  challengesController.createChallenge,
);

// Update challenge (OWNER OR ADMIN)
router.put(
  "/:challenge_id",
  jwtMiddleware.verifyToken,
  validate.requirePositiveIntParam("challenge_id"),
  validate.requireNonEmptyStringBody("description"),
  challengesController.checkChallengeExists,
  challengesController.checkChallengeOwnerOrAdmin,
  challengesController.updateChallenge,
  challengesController.getUpdatedChallenge,
);

// Delete challenge (OWNER OR ADMIN)
router.delete(
  "/:challenge_id",
  jwtMiddleware.verifyToken,
  jwtMiddleware.attachUserIdToBody,
  validate.requirePositiveIntParam("challenge_id"),
  challengesController.checkChallengeExists,
  challengesController.checkChallengeOwnerOrAdmin,
  challengesController.deleteChallengeCompletions,
  challengesController.deleteChallenge,
);

// COMPLETE challenge
// CHANGE: remove "requireDogIdIfCardio" and "checkDogExistsAndOwned"
// so CARDIO completion will still work AND backend will add XP to ALL dogs by owner_id
router.post(
  "/:challenge_id",
  jwtMiddleware.verifyToken,
  jwtMiddleware.attachUserIdToBody,
  validate.requirePositiveIntParam("challenge_id"),

  // optional: validate.requireNonEmptyStringBody("details"),

  completionController.checkUserExists,
  completionController.checkChallengeExists,

  completionController.checkAlreadyCompleted,
  completionController.createCompletion,
  completionController.createCompletionMeta,
  completionController.applyRewardByCategory,

  completionController.getCreatedCompletion,
  completionController.loadUpdatedUser,
  completionController.loadUpdatedDogs,
  completionController.sendCompletionResponse,
);

module.exports = router;
