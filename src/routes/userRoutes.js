const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");
const userController = require("../controllers/userController");

// Users leaderboard
router.get("/leaderboard/top", userController.getTopLeaderboard);

// GET /users
router.get("/", userController.getAllUsers);

// POST /users
router.post(
  "/",
  validate.requireBodyFields(["username"]),
  validate.requireNonEmptyStringBody("username"),
  userController.checkUsernameTaken,
  userController.createUser,
  userController.getCreatedUser
);

// GET /users/:user_id
router.get(
  "/:user_id",
  validate.requireIntParam("user_id"),
  userController.checkUserExists,
  userController.returnUser
);

// PUT /users/:user_id
router.put(
  "/:user_id",
  validate.requireIntParam("user_id"),
  validate.requireBodyFields(["username", "points"]),
  validate.requireNonEmptyStringBody("username"),
  validate.requireIntBody("points"),
  userController.checkUserExists,
  userController.checkUsernameConflict,
  userController.updateUser,
  userController.getUpdatedUser
);

module.exports = router;
