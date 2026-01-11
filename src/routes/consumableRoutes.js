const express = require("express");
const controller = require("../controllers/consumableController");

const router = express.Router();

router.get("/", controller.listConsumables);

router.post(
  "/buy",
  controller.checkBuyConsumableInputs,
  controller.loadUserForBuy,
  controller.loadConsumableForBuy,
  controller.checkEnoughPointsForBuy,
  controller.deductPointsForBuy,
  controller.loadUserConsumableRowForBuy,
  controller.upsertUserConsumableQtyForBuy,
  controller.sendBuyConsumableResponse
);

module.exports = router;
