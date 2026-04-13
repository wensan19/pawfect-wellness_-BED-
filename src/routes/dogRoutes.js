// src/routes/dogRoutes.js
const express = require("express");
const controller = require("../controllers/dogController");
const consumableController = require("../controllers/consumableController");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const validate = require("../middleware/validate");

const router = express.Router();

function attachOwnerIdToBody(req, res, next) {
  if (!req.body) req.body = {};
  if (
    req.body.owner_id === undefined ||
    req.body.owner_id === null ||
    req.body.owner_id === ""
  ) {
    req.body.owner_id = res.locals.user_id;
  }
  next();
}

// GET /dogs?owner_id=1 (public)
router.get("/", controller.listDogs);

// GET /dogs/:id (public)
router.get("/:id", validate.requirePositiveIntParam("id"), controller.getDog);

// PUT /dogs/:id rename (protected + owner_id must match token)
router.put(
  "/:id",
  jwtMiddleware.verifyToken,
  attachOwnerIdToBody,

  // validate inputs first
  validate.requirePositiveIntParam("id"),
  validate.requireNonEmptyStringBody("nickname"),
  controller.checkRenameDogInputs,

  // authz: owner_id in body must match token user

  // business logic
  controller.loadDogForRename,
  controller.checkRenameDogOwner,
  controller.updateDogNickname,
  controller.sendRenamedDog,
);

// POST /dogs/:dog_id/feed (protected)
router.post(
  "/:dog_id/feed",
  jwtMiddleware.verifyToken,
  attachOwnerIdToBody,

  // validate inputs first
  validate.requirePositiveIntParam("dog_id"),
  validate.requirePositiveIntBody("consumable_id"),

  // authz: user_id must match token user_id

  //  sets req.dogId / req.userId / req.consumableId
  consumableController.checkFeedDogInputs,

  // business logic
  consumableController.loadDogForFeed,
  consumableController.checkFeedDogOwner,
  consumableController.loadConsumableForFeed,
  consumableController.loadUserConsumableForFeed,
  consumableController.decrementConsumableQtyForFeed,
  consumableController.logDogConsumableForFeed,
  consumableController.addXpToDogForFeed,
  consumableController.sendFeedDogResponse,
);

module.exports = router;
