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

router.get("/health", (req, res) => {
  return res.status(200).json({ message: "OK" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/challenges", challengesRoutes);
router.use("/dogs", dogRoutes);
router.use("/shop", shopRoutes);
router.use("/consumables", consumableRoutes);

module.exports = router;
