const userModel = require("../models/userModel");

const requireBodyFields = (fields) => {
  return (req, res, next) => {
    if (!req.body) {
      res.status(400).json({ message: "Error: request body is missing" });
      return;
    }

    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      if (req.body[f] === undefined) {
        res.status(400).json({ message: `Error: ${f} is undefined` });
        return;
      }
    }

    next();
  };
};

const requireIntParam = (paramName) => {
  return (req, res, next) => {
    if (req.params[paramName] === undefined) {
      res.status(400).json({ message: `Error: ${paramName} is undefined` });
      return;
    }

    const value = parseInt(req.params[paramName], 10);

    if (Number.isNaN(value) || value <= 0) {
      res
        .status(400)
        .json({ message: `Error: ${paramName} must be a positive integer` });
      return;
    }

    req.params[paramName] = value;
    next();
  };
};

const requireIntBody = (fieldName) => {
  return (req, res, next) => {
    if (!req.body || req.body[fieldName] === undefined) {
      res.status(400).json({ message: `Error: ${fieldName} is undefined` });
      return;
    }

    const value = parseInt(req.body[fieldName], 10);

    if (Number.isNaN(value) || value < 0) {
      res
        .status(400)
        .json({ message: `Error: ${fieldName} must be an integer (>= 0)` });
      return;
    }

    req.body[fieldName] = value;
    next();
  };
};

const requirePositiveIntBody = (fieldName) => {
  return (req, res, next) => {
    if (!req.body || req.body[fieldName] === undefined) {
      res.status(400).json({ message: `Error: ${fieldName} is undefined` });
      return;
    }

    const value = parseInt(req.body[fieldName], 10);

    if (Number.isNaN(value) || value <= 0) {
      res
        .status(400)
        .json({ message: `Error: ${fieldName} must be a positive integer` });
      return;
    }

    req.body[fieldName] = value;
    next();
  };
};

const requireNonEmptyStringBody = (fieldName) => {
  return (req, res, next) => {
    if (!req.body || req.body[fieldName] === undefined) {
      res.status(400).json({ message: `Error: ${fieldName} is undefined` });
      return;
    }

    if (typeof req.body[fieldName] !== "string") {
      res.status(400).json({ message: `Error: ${fieldName} must be a string` });
      return;
    }

    if (req.body[fieldName].trim().length === 0) {
      res.status(400).json({ message: `Error: ${fieldName} cannot be empty` });
      return;
    }

    req.body[fieldName] = req.body[fieldName].trim();
    next();
  };
};

const checkUserExistsByBody = (req, res, next) => {
  const userId = parseInt(req.body.user_id, 10);

  if (Number.isNaN(userId) || userId <= 0) {
    res
      .status(400)
      .json({ message: "Error: user_id must be a positive number" });
    return;
  }

  const data = { user_id: userId };

  const callback = (error, results) => {
    if (error) {
      res.status(500).json(error);
      return;
    }

    if (results.length === 0) {
      res.status(404).json({ message: "Error: user_id not found" });
      return;
    }

    next();
  };

  userModel.selectUserById(data, callback);
};

// export ALL functions together (prevents accidental overwrites)
module.exports = {
  requireBodyFields,
  requireIntParam,
  requireIntBody,
  requirePositiveIntBody,
  requireNonEmptyStringBody,
  checkUserExistsByBody,
};
