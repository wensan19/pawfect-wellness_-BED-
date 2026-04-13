const authModel = require("../models/authModel");

module.exports.resolveRollbackResponse = (req, res, next) => {
  if (!res.locals._needsRollbackResponseResolve) return next();

  const reg = res.locals._register;
  if (!reg) {
    res.locals._rollbackResponse = { status: 500, message: "Database error" };
    return next();
  }

  const data = { username: reg.username, email: reg.email };

  const callback = (err, results) => {
    if (err) {
      res.locals._rollbackResponse = { status: 500, message: "Database error" };
      return next();
    }

    if (results && results.length > 0) {
      const found = results[0];
      const foundUsername = String(found.username || "").toLowerCase();
      const foundEmail = String(found.email || "").toLowerCase();

      if (foundUsername === String(reg.username || "").toLowerCase()) {
        res.locals._rollbackResponse = {
          status: 409,
          message: "Username taken",
        };
        return next();
      }

      if (foundEmail === String(reg.email || "").toLowerCase()) {
        res.locals._rollbackResponse = {
          status: 409,
          message: "Email already in use",
        };
        return next();
      }

      res.locals._rollbackResponse = {
        status: 409,
        message: "Username or email already exists",
      };
      return next();
    }

    res.locals._rollbackResponse = { status: 500, message: "Database error" };
    return next();
  };

  authModel.selectUserByUsernameOrEmail(data, callback);
};
