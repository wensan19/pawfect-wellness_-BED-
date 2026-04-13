const express = require("express");
const router = express.Router();

// Route modules
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const challengesRoutes = require("./challengesRoutes");

const dogRoutes = require("./dogRoutes");
const shopRoutes = require("./shopRoutes");
const consumableRoutes = require("./consumableRoutes");

/**
 * API Route Groups
 * Base: /api
 */

// quick check endpoint (no DB)
router.get("/health", (req, res) => {
  return res.status(200).json({ message: "OK" });
});

// auth + users
router.use("/api/auth", authRoutes);
router.use("/api/users", userRoutes);

// challenges + requests
router.use("/api/challenges", challengesRoutes);

// gameplay
router.use("/api/dogs", dogRoutes);
router.use("/api/shop", shopRoutes);
router.use("/api/consumables", consumableRoutes);

module.exports = router;
