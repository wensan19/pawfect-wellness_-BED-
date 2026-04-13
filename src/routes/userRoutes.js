const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");
const userController = require("../controllers/userController");
const completionController = require("../controllers/userCompletionController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

// Users leaderboard (public)
router.get("/leaderboard/top", userController.getTopLeaderboard);

// GET /users (public)
router.get("/", userController.getAllUsers);

// POST /users (CA1 legacy user creation - public)
router.post(
  "/",
  validate.requireNonEmptyStringBody("username"),
  userController.checkUsernameTaken,
  userController.createUser,
  userController.getCreatedUser,
);

// GET /users/:user_id/completions (protected)
router.get(
  "/:user_id/completions",
  jwtMiddleware.verifyToken,
  validate.requirePositiveIntParam("user_id"),
  jwtMiddleware.requireParamUserMatchesToken,
  completionController.getCompletionsByUser,
);

// GET /users/:user_id (public)
router.get(
  "/:user_id",
  validate.requirePositiveIntParam("user_id"),
  userController.checkUserExists,
  userController.returnUser,
);

// PUT /users/:user_id (protected; no points cheating)
router.put(
  "/:user_id",
  jwtMiddleware.verifyToken,
  validate.requirePositiveIntParam("user_id"),
  jwtMiddleware.requireParamUserMatchesTokenOrAdmin,

  // validate inputs (no need requireBodyFields since we validate each)
  validate.requireNonEmptyStringBody("username"),
  validate.requireIntBody("points"),

  // must load user before comparing points
  userController.checkUserExists,
  userController.checkUsernameConflict,

  // block points editing unless admin
  userController.blockPointsChangeUnlessAdmin,

  userController.updateUser,
  userController.getUpdatedUser,
);

module.exports = router;
