const express = require("express");
const controller = require("../controllers/dogController");
const consumableController = require("../controllers/consumableController");

const router = express.Router();

// GET /dogs?owner_id=1
router.get("/", controller.listDogs);

// GET /dogs/:id
router.get("/:id", controller.getDog);

// PUT /dogs/:id  to rename dog
router.put(
  "/:id",
  controller.checkRenameDogInputs,
  controller.loadDogForRename,
  controller.checkRenameDogOwner,
  controller.updateDogNickname,
  controller.sendRenamedDog
);

// POST /dogs/:dog_id/feed  to feed dog
router.post(
  "/:dog_id/feed",
  consumableController.checkFeedDogInputs,
  consumableController.loadDogForFeed,
  consumableController.checkFeedDogOwner,
  consumableController.loadConsumableForFeed,
  consumableController.loadUserConsumableForFeed,
  consumableController.decrementConsumableQtyForFeed,
  consumableController.logDogConsumableForFeed,
  consumableController.addXpToDogForFeed,
  consumableController.sendFeedDogResponse
);

module.exports = router;
