const bcrypt = require("bcrypt");
require("dotenv").config();

const saltRounds = 10;

// PEPPER: extra secret for password security
const pepper = process.env.BCRYPT_PEPPER || "";

function hasNumber(pw) {
  return /\d/.test(String(pw || ""));
}

module.exports.comparePassword = (req, res, next) => {
  if (typeof req.body.password !== "string" || req.body.password.length === 0) {
    return res.status(400).json({ message: "Error: password is required" });
  }

  if (!res.locals.hash || typeof res.locals.hash !== "string") {
    return res.status(401).json({
      message:
        "This account has no password set (password_hash missing). Please register a new account.",
    });
  }

  bcrypt.compare(req.body.password + pepper, res.locals.hash, (err, isMatch) => {
    if (err) return res.status(500).json({ message: "bcrypt compare failed" });
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Incorrect username and/or password" });
    }
    next();
  });
};

module.exports.hashPassword = (req, res, next) => {
  const pw = req.body.password;

  if (typeof pw !== "string" || pw.length < 6) {
    return res
      .status(400)
      .json({ message: "Error: password must be at least 6 characters" });
  }
  if (!hasNumber(pw)) {
    return res
      .status(400)
      .json({ message: "Error: password must contain at least 1 number" });
  }

  bcrypt.hash(pw + pepper, saltRounds, (err, hash) => {
    if (err) return res.status(500).json({ message: "bcrypt hash failed" });
    res.locals.hash = hash;
    next();
  });
};
