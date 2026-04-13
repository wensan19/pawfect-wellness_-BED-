const express = require("express");
const controller = require("../controllers/shopController");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const validate = require("../middleware/validate");

const router = express.Router();

/**
 * Shop API
 * - Boxes catalog is public
 * - Buying/opening/listing presents is protected
 */

router.get("/boxes", controller.listBoxes);

router.get(
  "/boxes/:box_id/pool",
  validate.requirePositiveIntParam("box_id"),
  controller.getBoxPool,
);

// ============================================================
//  keep dog hidden until user opens in Dog House
// ============================================================

// Buy a box (deduct coins + create a pending present)
router.post(
  "/boxes/:box_id/buy",
  jwtMiddleware.verifyToken,
  validate.requirePositiveIntParam("box_id"),

  controller.loadBoxById,
  controller.loadUserByIdForBox,
  controller.checkEnoughPointsByBox,
  controller.updatePointsByBox,
  controller.createPresent,
  controller.sendPresentBought,
);

// List my unopened presents
router.get("/presents", jwtMiddleware.verifyToken, controller.listMyPresents);

// Open a specific present (random dog is assigned ONLY here)
router.post(
  "/presents/:present_id/open",
  jwtMiddleware.verifyToken,
  validate.requirePositiveIntParam("present_id"),

  controller.loadPresentById,
  controller.ensurePresentOwnerAndUnopened,
  controller.setBoxIdFromPresent,
  controller.loadBoxById,
  controller.loadBoxPoolForOpen,
  controller.getRandomDog,
  controller.createDog,
  controller.markPresentOpened,
  controller.readDogById,
);

// Legacy: immediate reveal (kept)
router.post(
  "/boxes/:box_id/open",
  jwtMiddleware.verifyToken,
  validate.requirePositiveIntParam("box_id"),

  controller.loadBoxById,
  controller.loadUserByIdForBox,
  controller.checkEnoughPointsByBox,
  controller.updatePointsByBox,
  controller.loadBoxPoolForOpen,
  controller.getRandomDog,
  controller.createDog,
  controller.readDogById,
);

module.exports = router;
