const express = require("express");
const router = express.Router();

const userRoutes = require("./userRoutes");
const challengesRoutes = require("./challengesRoutes");

const dogRoutes = require("./dogRoutes");
const shopRoutes = require("./shopRoutes");
const consumableRoutes = require("./consumableRoutes");

router.use("/users", userRoutes);
router.use("/challenges", challengesRoutes);

router.use("/dogs", dogRoutes);
router.use("/shop", shopRoutes);
router.use("/consumables", consumableRoutes);

module.exports = router;
