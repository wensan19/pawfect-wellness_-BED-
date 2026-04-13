const userModel = require("../models/userModel");
const respond = require("../respond"); // ✅ add this

module.exports.getAllUsers = (req, res) => {
  userModel.selectAllUsers((error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error getAllUsers");
    }
    return respond.ok(res, results, "OK");
  });
};

module.exports.checkUsernameTaken = (req, res, next) => {
  userModel.selectUserByUsername(
    { username: req.body.username },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error checkUsernameTaken");
      }
      if (results && results.length > 0) {
        return respond.conflict(res, "Username already exists");
      }
      return next();
    },
  );
};

module.exports.createUser = (req, res, next) => {
  userModel.insertUser({ username: req.body.username }, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error createUser");
    }
    req.new_user_id = results.insertId;
    return next();
  });
};

module.exports.getCreatedUser = (req, res) => {
  userModel.selectUserById({ user_id: req.new_user_id }, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error getCreatedUser");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "User not found");
    }

    // ✅ Previously you returned raw object with 201.
    // Use helper so response shape is consistent.
    return respond.created(res, results[0], "User created successfully");
  });
};

module.exports.checkUserExists = (req, res, next) => {
  userModel.selectUserById(
    { user_id: req.params.user_id },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error checkUserExists");
      }
      if (!results || results.length === 0) {
        return respond.notFound(res, "User not found");
      }
      req.user = results[0];
      return next();
    },
  );
};

module.exports.returnUser = (req, res) => {
  return respond.ok(res, req.user, "OK");
};

module.exports.checkUsernameConflict = (req, res, next) => {
  userModel.selectUserByUsername(
    { username: req.body.username },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error checkUsernameConflict");
      }

      if (!results || results.length === 0) return next();

      const found = results[0];
      if (String(found.user_id) !== String(req.params.user_id)) {
        return respond.conflict(res, "Username already exists");
      }

      return next();
    },
  );
};

module.exports.blockPointsChangeUnlessAdmin = (req, res, next) => {
  const isAdmin = Boolean(res.locals.is_admin);
  const currentPoints = Number(req.user ? req.user.points : 0);
  const requestedPoints = Number(req.body ? req.body.points : 0);

  if (isAdmin) return next();

  if (requestedPoints !== currentPoints) {
    return respond.forbidden(
      res,
      "Forbidden: points can only change via game actions (completions/shop/consumables)",
    );
  }

  return next();
};

module.exports.updateUser = (req, res, next) => {
  const data = {
    user_id: req.params.user_id,
    username: req.body.username,
    points: req.body.points,
  };

  userModel.updateUser(data, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error updateUser");
    }
    if (!results || results.affectedRows === 0) {
      return respond.notFound(res, "User not found");
    }
    return next();
  });
};

module.exports.getUpdatedUser = (req, res) => {
  userModel.selectUserById(
    { user_id: req.params.user_id },
    (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error getUpdatedUser");
      }
      if (!results || results.length === 0) {
        return respond.notFound(res, "User not found");
      }
      return respond.ok(res, results[0], "User updated successfully");
    },
  );
};

module.exports.getTopLeaderboard = (req, res) => {
  let limit = 10;

  if (req.query.limit !== undefined) {
    limit = parseInt(req.query.limit, 10);

    if (Number.isNaN(limit) || limit <= 0) {
      return respond.badRequest(res, "Error: limit must be a positive number");
    }
  }

  userModel.selectTopLeaderboard({ limit }, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error getTopLeaderboard");
    }
    return respond.ok(res, results, "OK");
  });
};
