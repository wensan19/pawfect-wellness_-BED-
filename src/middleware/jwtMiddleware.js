const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET;
const tokenDuration = process.env.JWT_EXPIRES_IN || "24h";
const tokenAlgorithm = process.env.JWT_ALGORITHM || "HS256";

// Generate token (expects res.locals.user_id and res.locals.username)
module.exports.generateToken = (req, res, next) => {
  if (!secretKey) {
    return res.status(500).json({ error: "JWT_SECRET is missing in .env" });
  }

  const payload = {
    user_id: res.locals.user_id,
    username: res.locals.username,
    timestamp: new Date(),
  };

  const options = {
    algorithm: tokenAlgorithm,
    expiresIn: tokenDuration,
  };

  jwt.sign(payload, secretKey, options, (err, token) => {
    if (err) {
      console.error("Error jwt sign:", err);
      return res.status(500).json(err);
    }
    res.locals.token = token;
    next();
  });
};

// Send token response
module.exports.sendToken = (req, res) => {
  res.status(200).json({
    message: res.locals.message,
    token: res.locals.token,
    user_id: res.locals.user_id,
    username: res.locals.username,
  });
};

// Verify token middleware (put decoded values into res.locals)
module.exports.verifyToken = (req, res, next) => {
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
      if (err) {
        return res.status(401).json({ error: "Invalid token" });
      }

      res.locals.user_id = decoded.user_id;
      res.locals.username = decoded.username;
      res.locals.tokenTimestamp = decoded.timestamp;

      next();
    },
  );
};
