const userModel = require("../models/userModel");
const authModel = require("../models/authModel");
const bcryptMiddleware = require("../middleware/bcryptMiddleware");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const respond = require("../respond");

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// -------------------------------------------------------------
// REGISTER (step 1): validate + check duplicate username/email
// + confirm password match
// -------------------------------------------------------------
module.exports.register = (req, res, next) => {
  const username = String(req.body.username || "").trim();
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = req.body.password;
  const confirm = req.body.confirm_password;

  if (!username) {
    return respond.badRequest(res, "Error: username is required");
  }

  if (!email || !isValidEmail(email)) {
    return respond.badRequest(res, "Error: valid email is required");
  }

  if (typeof password !== "string" || password.length < 6) {
    return respond.badRequest(
      res,
      "Error: password must be at least 6 characters",
    );
  }

  if (typeof confirm !== "string" || confirm.length < 6) {
    return respond.badRequest(
      res,
      "Error: confirm_password must be at least 6 characters",
    );
  }

  if (password !== confirm) {
    return respond.badRequest(res, "Passwords do not match");
  }

  const data = { username, email };

  const callback = (err, results) => {
    if (err) {
      return respond.serverError(res, err, "Error register check");
    }

    if (results && results.length > 0) {
      const found = results[0];
      const foundUsername = String(found.username || "").toLowerCase();
      const foundEmail = String(found.email || "").toLowerCase();

      if (foundUsername && foundUsername === username.toLowerCase()) {
        return respond.conflict(res, "Username taken");
      }

      if (foundEmail && foundEmail === email.toLowerCase()) {
        return respond.conflict(res, "Email already in use");
      }

      return respond.conflict(res, "Username or email already exists");
    }

    req.body.password = password; // used by bcrypt middleware
    res.locals._register = { username, email };
    return next();
  };

  authModel.selectUserByUsernameOrEmail(data, callback);
};

// -------------------------------------------------------------
// REGISTER (step 2): create User row
// -------------------------------------------------------------
module.exports.createUserRow = (req, res, next) => {
  const reg = res.locals._register;

  if (!reg) {
    return respond.serverError(
      res,
      new Error("Register context missing"),
      "Error createUserRow",
    );
  }

  const data = { username: reg.username };

  const callback = (err, results) => {
    if (err) {
      // ✅ NO err.code allowed
      return respond.serverError(res, err, "Error create user");
    }

    res.locals._createdUserId = results.insertId;
    return next();
  };

  userModel.insertUser(data, callback);
};

// -------------------------------------------------------------
// REGISTER (step 3): create UserAuth row
// -------------------------------------------------------------
module.exports.createUserAuthRow = (req, res, next) => {
  const reg = res.locals._register;
  const user_id = res.locals._createdUserId;

  if (!reg || !user_id) {
    return respond.serverError(
      res,
      new Error("Register context missing"),
      "Error createUserAuthRow",
    );
  }

  if (!res.locals.hash) {
    return respond.serverError(
      res,
      new Error("Password hash missing"),
      "Error createUserAuthRow",
    );
  }

  const authData = {
    user_id,
    email: reg.email,
    password_hash: res.locals.hash,
    is_admin: 0,
  };

  const callback = (err) => {
    if (err) {
      // ✅ rollback kept, but NO err.code
      res.locals._rollbackUserId = user_id;
      res.locals._needsRollbackResponseResolve = true;

      console.error("Error create user auth:", err);
      return next();
    }

    // success -> prepare token payload
    res.locals.user_id = user_id;
    res.locals.username = reg.username;
    res.locals.is_admin = 0;
    res.locals.message = "Registered";
    return next();
  };

  authModel.insertUserAuth(authData, callback);
};

// -------------------------------------------------------------
// REGISTER (step 4): rollback middleware (runs only if needed)
// -------------------------------------------------------------
module.exports.rollbackUserIfNeeded = (req, res, next) => {
  const user_id = res.locals._rollbackUserId;

  if (!user_id) return next();

  const data = { user_id };

  const callback = (rbErr) => {
    if (rbErr) console.error("Rollback deleteUser failed:", rbErr);

    const payload = res.locals._rollbackResponse || {
      status: 500,
      message: "Database error",
    };

    return res.status(payload.status).json({ message: payload.message });
  };

  userModel.deleteUserById(data, callback);
};

// -------------------------------------------------------------
// LOGIN
// -------------------------------------------------------------
module.exports.login = (req, res, next) => {
  const login = String(req.body.login || "")
    .trim()
    .toLowerCase();
  const password = req.body.password;

  if (!login || typeof password !== "string") {
    return respond.badRequest(res, "Error: login and password are required");
  }

  const data = { login };

  const callback = (err, results) => {
    if (err) {
      return respond.serverError(res, err, "Error login select");
    }

    if (!results || results.length === 0) {
      return respond.unauthorized(res, "Incorrect username and/or password");
    }

    const u = results[0];
    res.locals.user_id = u.user_id;
    res.locals.username = u.username;
    res.locals.is_admin = u.is_admin;
    res.locals.hash = u.password_hash;
    res.locals.message = "Logged in";

    req.body.password = password; // bcrypt compare
    return next();
  };

  authModel.selectUserForLogin(data, callback);
};

module.exports.comparePassword = bcryptMiddleware.comparePassword;
module.exports.hashPassword = bcryptMiddleware.hashPassword;
module.exports.generateToken = jwtMiddleware.generateToken;
module.exports.sendToken = jwtMiddleware.sendToken;
