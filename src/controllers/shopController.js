// src/controllers/shopController.js
const shopModel = require("../models/shopModel");
const userModel = require("../models/userModel");
const dogModel = require("../models/dogModel");
const respond = require("../respond");

// ============================================================
// Shop boxes catalog
// ============================================================

module.exports.listBoxes = (req, res) => {
  shopModel.selectAllBoxes((error, results) => {
    if (error) return respond.serverError(res, error, "Error listBoxes");
    return respond.ok(res, results, "OK");
  });
};

module.exports.getBoxPool = (req, res) => {
  const boxId = parseInt(req.params.box_id, 10);

  if (Number.isNaN(boxId) || boxId <= 0) {
    return respond.badRequest(res, "Error: box_id must be a positive number");
  }

  shopModel.selectBoxPool({ box_id: boxId }, (error, results) => {
    if (error) return respond.serverError(res, error, "Error getBoxPool");
    return respond.ok(res, results, "OK");
  });
};

// ============================================================
// ✅ FIXED: BUY FLOW (mystery present)
// Your routes do NOT call checkBuyBoxInputs anymore,
// so loadBoxById/loadUserByIdForBox must not depend on req.boxId/req.userId.
// ============================================================

module.exports.loadBoxById = (req, res, next) => {
  // ✅ allow both styles: req.boxId (if set) OR params
  const boxId = Number.isInteger(req.boxId)
    ? req.boxId
    : parseInt(req.params.box_id, 10);

  if (Number.isNaN(boxId) || boxId <= 0) {
    return respond.badRequest(res, "Error: box_id must be a positive number");
  }

  req.boxId = boxId;

  shopModel.selectBoxById({ box_id: boxId }, (error, results) => {
    if (error) return respond.serverError(res, error, "Error loadBoxById");
    if (!results || results.length === 0)
      return respond.notFound(res, "Box not found");

    req.box = results[0];
    return next();
  });
};

module.exports.loadUserByIdForBox = (req, res, next) => {
  // ✅ always rely on JWT token user_id (prevents spoofing)
  const tokenUserId = parseInt(res.locals.user_id, 10);

  if (Number.isNaN(tokenUserId) || tokenUserId <= 0) {
    return respond.unauthorized(res, "Unauthorized");
  }

  req.userId = tokenUserId;

  userModel.selectUserById({ user_id: tokenUserId }, (error, results) => {
    if (error)
      return respond.serverError(res, error, "Error loadUserByIdForBox");
    if (!results || results.length === 0)
      return respond.notFound(res, "User not found");

    req.user = results[0];
    return next();
  });
};

module.exports.checkEnoughPointsByBox = (req, res, next) => {
  const userPoints = parseInt(req.user.points, 10);
  const boxPrice = parseInt(req.box.price, 10);

  if (Number.isNaN(userPoints) || Number.isNaN(boxPrice)) {
    return respond.serverError(res, null, "Invalid points/price");
  }

  if (userPoints < boxPrice) {
    return respond.forbidden(res, "Insufficient Coins");
  }

  return next();
};

module.exports.updatePointsByBox = (req, res, next) => {
  userModel.deductUserPoints(
    { user_id: req.userId, amount: req.box.price },
    (error, results) => {
      if (error)
        return respond.serverError(res, error, "Error updatePointsByBox");
      if (results && results.affectedRows === 0) {
        return respond.forbidden(res, "Insufficient Coins");
      }
      return next();
    },
  );
};

module.exports.createPresent = (req, res, next) => {
  // ✅ use existing shopModel UserPresent functions (already in your zip)
  shopModel.insertPresent(
    { user_id: req.userId, box_id: req.boxId },
    (error, results) => {
      if (error) return respond.serverError(res, error, "Error createPresent");

      req.presentId = results.insertId;
      return next();
    },
  );
};

module.exports.sendPresentBought = (req, res) => {
  const box = req.box || {};

  return respond.created(
    res,
    {
      present: {
        present_id: req.presentId,
        box_id: box.box_id ? box.box_id : req.boxId,
        box_name: box.name ? box.name : "Dog Box",
        box_price: box.price ? box.price : 0,
      },
    },
    "Box purchased successfully",
  );
};

// ============================================================
// List unopened presents
// ============================================================

module.exports.listMyPresents = (req, res) => {
  const userId = parseInt(res.locals.user_id, 10);

  shopModel.selectUnopenedPresentsByUser(
    { user_id: userId },
    (error, results) => {
      if (error) return respond.serverError(res, error, "Error listMyPresents");
      return respond.ok(res, results, "OK");
    },
  );
};

// ============================================================
// ✅ FIXED: OPEN PRESENT FLOW
// Your route no longer calls checkOpenPresentInputs,
// so loadPresentById must read from params and set req.userId.
// ============================================================

module.exports.loadPresentById = (req, res, next) => {
  const presentId = parseInt(req.params.present_id, 10);
  const tokenUserId = parseInt(res.locals.user_id, 10);

  if (Number.isNaN(presentId) || presentId <= 0) {
    return respond.badRequest(
      res,
      "Error: present_id must be a positive number",
    );
  }
  if (Number.isNaN(tokenUserId) || tokenUserId <= 0) {
    return respond.unauthorized(res, "Unauthorized");
  }

  req.presentId = presentId;
  req.userId = tokenUserId;

  shopModel.selectPresentById({ present_id: presentId }, (error, results) => {
    if (error) return respond.serverError(res, error, "Error loadPresentById");
    if (!results || results.length === 0)
      return respond.notFound(res, "Present not found");

    req.present = results[0];
    return next();
  });
};

module.exports.ensurePresentOwnerAndUnopened = (req, res, next) => {
  if (String(req.present.user_id) !== String(req.userId)) {
    return respond.forbidden(res, "Forbidden");
  }
  if (req.present.opened_at) {
    return respond.conflict(res, "This present is already opened");
  }
  return next();
};

module.exports.setBoxIdFromPresent = (req, res, next) => {
  req.boxId = parseInt(req.present.box_id, 10);
  return next();
};

module.exports.loadBoxPoolForOpen = (req, res, next) => {
  shopModel.selectBoxPool({ box_id: req.boxId }, (error, results) => {
    if (error)
      return respond.serverError(res, error, "Error loadBoxPoolForOpen");
    if (!results || results.length === 0)
      return respond.notFound(res, "Box pool is empty");

    req.pool = results;
    return next();
  });
};

module.exports.getRandomDog = (req, res, next) => {
  const idx = Math.floor(Math.random() * req.pool.length);
  req.picked = req.pool[idx];
  return next();
};

module.exports.createDog = (req, res, next) => {
  const dogData = {
    owner_id: req.userId,
    dog_num: req.picked.dog_num,
    nickname: null,
    xp: 0,
  };

  dogModel.insertDog(dogData, (error, results) => {
    if (error) return respond.serverError(res, error, "Error createDog");

    req.newDogId = results.insertId;
    return next();
  });
};

module.exports.markPresentOpened = (req, res, next) => {
  shopModel.markPresentOpened(
    { present_id: req.presentId },
    (error, results) => {
      if (error)
        return respond.serverError(res, error, "Error markPresentOpened");
      if (results && results.affectedRows === 0) {
        return respond.conflict(res, "This present is already opened");
      }
      return next();
    },
  );
};

module.exports.readDogById = (req, res) => {
  dogModel.selectDogById({ dog_id: req.newDogId }, (error, results) => {
    if (error) return respond.serverError(res, error, "Error readDogById");

    return respond.created(
      res,
      {
        present_id: req.presentId || null,
        dog: results && results[0] ? results[0] : null,
        breed: req.picked.dog_breed,
        rarity: req.picked.dog_rarity,
      },
      "Box opened successfully",
    );
  });
};
