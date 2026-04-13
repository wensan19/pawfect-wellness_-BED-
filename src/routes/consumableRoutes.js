// src/routes/consumableRoutes.js
const express = require("express");
const controller = require("../controllers/consumableController");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const validate = require("../middleware/validate");

const router = express.Router();

/**
 * Consumables API
 * - List is public
 * - Inventory is protected (user_id param must match token)
 * - Buy is protected (body user_id must match token)
 */

// GET /api/consumables (public)
router.get("/", controller.listConsumables);

// GET /api/consumables/inventory/:user_id (protected)
router.get(
  "/inventory/:user_id",
  jwtMiddleware.verifyToken,

  // validate id format first
  validate.requirePositiveIntParam("user_id"),

  // authz: param user_id must match token user_id unless admin
  jwtMiddleware.requireParamUserMatchesToken,

  controller.listUserInventory,
);

// POST /api/consumables/buy (protected)
// Body: { user_id, consumable_id, qty }
router.post(
  "/buy",
  jwtMiddleware.verifyToken,
  jwtMiddleware.attachUserIdToBody,

  // validate inputs first (prevents weird values reaching controller)  validate.requirePositiveIntBody("consumable_id"),
  validate.requirePositiveIntBody("qty"),

  // set req.userId / req.consumableId / req.qty (your controller expects these!)
  controller.checkBuyConsumableInputs,

  // authz: body user_id must match token user_id unless admin

  // business logic
  controller.loadUserForBuy,
  controller.loadConsumableForBuy,
  controller.checkEnoughPointsForBuy,
  controller.deductPointsForBuy,
  controller.loadUserConsumableRowForBuy,
  controller.upsertUserConsumableQtyForBuy,
  controller.sendBuyConsumableResponse,
);

module.exports = router;
