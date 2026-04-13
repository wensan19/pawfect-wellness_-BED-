const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");
const authController = require("../controllers/authController");
const registerRollbackResolver = require("../middleware/registerRollbackResolver");
const jwtMiddleware = require("../middleware/jwtMiddleware");

// ----------------------------
// REGISTER
// ----------------------------
router.post(
  "/register",

  // validate & normalize
  validate.requireNonEmptyStringBody("username"),
  validate.requireNonEmptyStringBody("email"),
  validate.requireNonEmptyStringBody("password"),
  validate.requireNonEmptyStringBody("confirm_password"),

  validate.normalizeEmailBody("email"),
  validate.requireEmailBody("email"),
  validate.requireMinLenBody("password", 6),
  validate.requireMinLenBody("confirm_password", 6),

  // business chain
  authController.register,
  authController.hashPassword,
  authController.createUserRow,
  authController.createUserAuthRow,

  // decide rollback message WITHOUT err.code
  registerRollbackResolver.resolveRollbackResponse,

  authController.rollbackUserIfNeeded,
  authController.generateToken,
  authController.sendToken,
);

// ----------------------------
// LOGIN
// ----------------------------
router.post(
  "/login",

  validate.requireNonEmptyStringBody("login"),
  validate.requireNonEmptyStringBody("password"),
  validate.normalizeLowerTrimBody("login"),

  authController.login,
  authController.comparePassword,
  authController.generateToken,
  authController.sendToken,
);

// ----------------------------
// ME (token -> user profile)
// ----------------------------
router.get("/me", jwtMiddleware.verifyToken, (req, res) => {
  res.status(200).json({
    data: {
      user_id: res.locals.user_id,
      username: res.locals.username,
      is_admin: Boolean(res.locals.is_admin),
    },
  });
});

module.exports = router;
