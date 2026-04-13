const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET;
const tokenDuration = process.env.JWT_EXPIRES_IN || "24h";
const tokenAlgorithm = process.env.JWT_ALGORITHM || "HS256";

module.exports.generateToken = (req, res, next) => {
  if (!secretKey) {
    return res.status(500).json({ error: "JWT_SECRET is missing in .env" });
  }

  const payload = {
    user_id: res.locals.user_id,
    username: res.locals.username,
    is_admin: Boolean(res.locals.is_admin),
    iat_readable: new Date().toISOString(),
  };

  jwt.sign(
    payload,
    secretKey,
    { expiresIn: tokenDuration, algorithm: tokenAlgorithm },
    (err, token) => {
      if (err) {
        console.error("Error generating token:", err);
        return res.status(500).json({ error: "Failed to generate token" });
      }
      res.locals.token = token;
      next();
    },
  );
};

module.exports.sendToken = (req, res) => {
  res.status(200).json({
    message: res.locals.message,
    token: res.locals.token,
    user_id: res.locals.user_id,
    username: res.locals.username,
    is_admin: Boolean(res.locals.is_admin),
  });
};

module.exports.verifyToken = (req, res, next) => {
  if (!secretKey) {
    return res.status(500).json({ error: "JWT_SECRET is missing in .env" });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.substring(7);

  jwt.verify(
    token,
    secretKey,
    { algorithms: [tokenAlgorithm] },
    (err, decoded) => {
      if (err) return res.status(401).json({ error: "Invalid token" });

      res.locals.user_id = decoded.user_id;
      res.locals.username = decoded.username;
      res.locals.is_admin = Boolean(decoded.is_admin);
      next();
    },
  );
};

module.exports.requireAdmin = (req, res, next) => {
  if (!res.locals.is_admin) {
    return res.status(403).json({ message: "Forbidden: admin only" });
  }
  next();
};

/**
 * ✅ Attach token user_id into body (and block spoofing)
 * - If frontend didn't send user_id -> auto-fill from token
 * - If frontend did send user_id -> MUST match token
 */
module.exports.attachUserIdToBody = (req, res, next) => {
  if (!req.body) req.body = {};

  const tokenId = res.locals.user_id;
  const bodyId = req.body.user_id;

  if (bodyId === undefined || bodyId === null || bodyId === "") {
    req.body.user_id = tokenId;
    return next();
  }

  if (String(bodyId) !== String(tokenId)) {
    return res.status(403).json({ message: "Forbidden: user_id mismatch" });
  }

  return next();
};

module.exports.requireBodyUserMatchesToken = (req, res, next) => {
  const bodyId = req.body?.user_id;

  if (!bodyId) {
    return res.status(400).json({ message: "Error: user_id is required" });
  }

  if (String(bodyId) !== String(res.locals.user_id)) {
    return res.status(403).json({ message: "Forbidden: user_id mismatch" });
  }

  next();
};

/**
 * ✅ REQUIRED by your routes:
 * userRoutes.js uses:
 * - requireParamUserMatchesToken
 * - requireParamUserMatchesTokenOrAdmin
 */
module.exports.requireParamUserMatchesToken = (req, res, next) => {
  const paramId = req.params?.user_id;

  if (!paramId) {
    return res.status(400).json({ message: "Error: user_id param required" });
  }

  if (String(paramId) !== String(res.locals.user_id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  next();
};

module.exports.requireParamUserMatchesTokenOrAdmin = (req, res, next) => {
  if (res.locals.is_admin) return next();

  const paramId = req.params?.user_id;

  if (!paramId) {
    return res.status(400).json({ message: "Error: user_id param required" });
  }

  if (String(paramId) !== String(res.locals.user_id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  next();
};

/**
 * Generic guard for any body field that must match token user_id.
 * Example usage:
 * jwtMiddleware.requireBodyFieldMatchesToken("owner_id")
 */
module.exports.requireBodyFieldMatchesToken = (fieldName) => {
  return (req, res, next) => {
    const v = req.body?.[fieldName];

    if (!v) {
      return res
        .status(400)
        .json({ message: `Error: ${fieldName} is required` });
    }

    if (String(v) !== String(res.locals.user_id)) {
      return res
        .status(403)
        .json({ message: `Forbidden: ${fieldName} mismatch` });
    }

    next();
  };
};
