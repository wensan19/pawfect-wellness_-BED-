// src/middleware/validate.js
const userModel = require("../models/userModel");

// -------------------------------------------------------------
// helpers
// -------------------------------------------------------------
function toInt(value) {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? null : n;
}

function toPositiveInt(value) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n) || n <= 0) return null;
  return n;
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// -------------------------------------------------------------
// body validators
// -------------------------------------------------------------
const requireBodyFields = (fields) => {
  return (req, res, next) => {
    if (!req.body) {
      return res
        .status(400)
        .json({ message: "Error: request body is missing" });
    }

    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      if (req.body[f] === undefined) {
        return res.status(400).json({ message: `Error: ${f} is undefined` });
      }
    }

    return next();
  };
};

const requireIntBody = (fieldName) => {
  return (req, res, next) => {
    if (!req.body || req.body[fieldName] === undefined) {
      return res
        .status(400)
        .json({ message: `Error: ${fieldName} is undefined` });
    }

    const n = toInt(req.body[fieldName]);
    if (n === null) {
      return res
        .status(400)
        .json({ message: `Error: ${fieldName} must be an integer` });
    }

    // normalize for controllers
    req.body[fieldName] = n;
    return next();
  };
};

const requirePositiveIntBody = (fieldName) => {
  return (req, res, next) => {
    if (!req.body || req.body[fieldName] === undefined) {
      return res
        .status(400)
        .json({ message: `Error: ${fieldName} is undefined` });
    }

    const n = toPositiveInt(req.body[fieldName]);
    if (n === null) {
      return res.status(400).json({
        message: `Error: ${fieldName} must be a positive integer`,
      });
    }

    req.body[fieldName] = n;
    return next();
  };
};

const requireNonEmptyStringBody = (fieldName) => {
  return (req, res, next) => {
    if (!req.body || req.body[fieldName] === undefined) {
      return res
        .status(400)
        .json({ message: `Error: ${fieldName} is undefined` });
    }

    const s = String(req.body[fieldName]).trim();
    if (!s) {
      return res
        .status(400)
        .json({ message: `Error: ${fieldName} cannot be empty` });
    }

    // normalize for controllers
    req.body[fieldName] = s;
    return next();
  };
};

// -------------------------------------------------------------
// param validators
// -------------------------------------------------------------
const requireIntParam = (paramName) => {
  return (req, res, next) => {
    const n = toInt(req.params[paramName]);
    if (n === null) {
      return res
        .status(400)
        .json({ message: `Error: ${paramName} must be an integer` });
    }
    req.params[paramName] = n; // normalize for controllers
    return next();
  };
};

const requirePositiveIntParam = (paramName) => {
  return (req, res, next) => {
    const n = toPositiveInt(req.params[paramName]);
    if (n === null) {
      return res.status(400).json({
        message: `Error: ${paramName} must be a positive integer`,
      });
    }
    req.params[paramName] = n; // normalize for controllers
    return next();
  };
};

// -------------------------------------------------------------
// normalizers + additional validators
// -------------------------------------------------------------
const normalizeEmailBody = (fieldName) => {
  return (req, res, next) => {
    const raw = req.body ? req.body[fieldName] : undefined;
    req.body[fieldName] = String(raw || "")
      .trim()
      .toLowerCase();
    return next();
  };
};

const normalizeLowerTrimBody = (fieldName) => {
  return (req, res, next) => {
    const raw = req.body ? req.body[fieldName] : undefined;
    req.body[fieldName] = String(raw || "")
      .trim()
      .toLowerCase();
    return next();
  };
};

const requireEmailBody = (fieldName) => {
  return (req, res, next) => {
    const value = req.body ? req.body[fieldName] : undefined;
    if (!isValidEmail(value)) {
      return res
        .status(400)
        .json({ message: "Error: valid email is required" });
    }
    return next();
  };
};

const requireMinLenBody = (fieldName, minLen) => {
  return (req, res, next) => {
    const value = req.body ? req.body[fieldName] : undefined;

    if (typeof value !== "string" || value.length < minLen) {
      return res.status(400).json({
        message: `Error: ${fieldName} must be at least ${minLen} characters`,
      });
    }

    return next();
  };
};

// ✅ NEW: optional reason normalizer (prevents crash)
const normalizeOptionalReasonBody = (fieldName, maxLen) => {
  return (req, res, next) => {
    if (!req.body) req.body = {};

    const raw = String(req.body[fieldName] || "").trim();

    if (!raw) {
      req.body[fieldName] = ""; // controller can default to "No reason"
      return next();
    }

    req.body[fieldName] = raw.slice(0, maxLen);
    return next();
  };
};

// -------------------------------------------------------------
// DB validators (no nested models)
// -------------------------------------------------------------
const checkUserExistsByBody = (req, res, next) => {
  if (!req.body || req.body.user_id === undefined) {
    return res.status(400).json({ message: "Error: user_id is undefined" });
  }

  const user_id = toPositiveInt(req.body.user_id);
  if (user_id === null) {
    return res
      .status(400)
      .json({ message: "Error: user_id must be a positive integer" });
  }

  const data = { user_id };

  const callback = (error, results) => {
    if (error) {
      console.error("Error checkUserExistsByBody:", error);
      return res.status(500).json({ message: "Database error" });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = results[0];
    req.body.user_id = user_id; // normalized
    return next();
  };

  userModel.selectUserById(data, callback);
};

// ✅ export as an object ONCE (prevents overwriting)
module.exports = {
  requireBodyFields,
  requireIntParam,
  requirePositiveIntParam,
  requireIntBody,
  requirePositiveIntBody,
  requireNonEmptyStringBody,
  normalizeEmailBody,
  normalizeLowerTrimBody,
  requireEmailBody,
  requireMinLenBody,
  normalizeOptionalReasonBody, // ✅ IMPORTANT
  checkUserExistsByBody,
};
