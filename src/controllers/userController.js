const userModel = require("../models/userModel");

// GET /users
module.exports.getAllUsers = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      console.error("Error getAllUsers:", error);
      res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };

  userModel.selectAllUsers(callback);
};

//409 if username already exists for POST /users
module.exports.checkUsernameTaken = (req, res, next) => {
  const data = { username: req.body.username };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUsernameTaken:", error);
      res.status(500).json(error);
    } else {
      if (results.length > 0) {
        res.status(409).json({ message: "Username already exists" });
      } else {
        next();
      }
    }
  };

  userModel.selectUserByUsername(data, callback);
};

// POST /users: insert user
module.exports.createUser = (req, res, next) => {
  const data = { username: req.body.username };

  const callback = (error, results) => {
    if (error) {
      console.error("Error createUser:", error);
      res.status(500).json(error);
    } else {
      req.new_user_id = results.insertId;
      next();
    }
  };

  userModel.insertUser(data, callback);
};

// POST /users: return inserted user
module.exports.getCreatedUser = (req, res) => {
  const data = { user_id: req.new_user_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error getCreatedUser:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "User not found" });
      } else {
        res.status(201).json(results[0]);
      }
    }
  };

  userModel.selectUserById(data, callback);
};

//attach user by id
module.exports.checkUserExists = (req, res, next) => {
  const data = { user_id: req.params.user_id };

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

// GET /users/:user_id (after checkUserExists)
module.exports.returnUser = (req, res) => {
  res.status(200).json(req.user);
};

// 409 if username belongs to another user
module.exports.checkUsernameConflict = (req, res, next) => {
  const data = { username: req.body.username };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUsernameConflict:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        next();
        return;
      }

      const found = results[0];
      if (found.user_id !== req.params.user_id) {
        res.status(409).json({ message: "Username already exists" });
      } else {
        next();
      }
    }
  };

  userModel.selectUserByUsername(data, callback);
};

// PUT /users/:user_id after checkUserExists + conflict check
module.exports.updateUser = (req, res, next) => {
  const data = {
    user_id: req.params.user_id,
    username: req.body.username,
    points: req.body.points,
  };

  const callback = (error, results) => {
    if (error) {
      console.error("Error updateUser:", error);
      res.status(500).json(error);
    } else {
      if (results.affectedRows === 0) {
        res.status(404).json({ message: "User not found" });
      } else {
        next();
      }
    }
  };

  userModel.updateUser(data, callback);
};

// GET updated user and return 200
module.exports.getUpdatedUser = (req, res) => {
  const data = { user_id: req.params.user_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error getUpdatedUser:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "User not found" });
      } else {
        res.status(200).json(results[0]);
      }
    }
  };

  userModel.selectUserById(data, callback);
};

//leaderboard
module.exports.getTopLeaderboard = (req, res, next) => {
  let limit = 10;
  if (req.query.limit !== undefined) {
    limit = parseInt(req.query.limit, 10);
    if (Number.isNaN(limit) || limit <= 0) {
      res
        .status(400)
        .json({ message: "Error: limit must be a positive number" });
      return;
    }
  }

  const data = { limit: limit };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getTopLeaderboard:", error);
      res.status(500).json(error);
    } else res.status(200).json(results);
  };

  userModel.selectTopLeaderboard(data, callback);
};
