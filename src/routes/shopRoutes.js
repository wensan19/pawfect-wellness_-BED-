const express = require("express");
const controller = require("../controllers/shopController");

const router = express.Router();

router.get("/boxes", controller.listBoxes);
router.get("/boxes/:box_id/pool", controller.getBoxPool);

router.post(
  "/boxes/:box_id/open",
  controller.checkOpenBoxInputs,
  controller.loadBoxById,
  controller.loadUserByIdForBox,
  controller.checkEnoughPointsByBox,
  controller.updatePointsByBox,
  controller.loadBoxPoolForOpen,
  controller.getRandomDog,
  controller.createDog,
  controller.readDogById
);

module.exports = router;
