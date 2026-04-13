const consumableModel = require("../models/consumableModel");
const userModel = require("../models/userModel");
const dogModel = require("../models/dogModel");
const respond = require("../respond"); // ✅ add this

module.exports.listConsumables = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error listConsumables");
    }
    return respond.ok(res, results, "OK");
  };

  consumableModel.selectAllConsumables(callback);
};

// POST /consumables/buy body: { user_id, consumable_id, qty }
module.exports.checkBuyConsumableInputs = (req, res, next) => {
  if (
    !req.body ||
    req.body.user_id === undefined ||
    req.body.consumable_id === undefined ||
    req.body.qty === undefined
  ) {
    return respond.badRequest(
      res,
      "Error: user_id, consumable_id or qty is undefined",
    );
  }

  const userId = parseInt(req.body.user_id, 10);
  const consumableId = parseInt(req.body.consumable_id, 10);
  const qty = parseInt(req.body.qty, 10);

  if (Number.isNaN(userId) || userId <= 0) {
    return respond.badRequest(res, "Error: user_id must be a positive number");
  }
  if (Number.isNaN(consumableId) || consumableId <= 0) {
    return respond.badRequest(
      res,
      "Error: consumable_id must be a positive number",
    );
  }
  if (Number.isNaN(qty) || qty <= 0) {
    return respond.badRequest(res, "Error: qty must be a positive number");
  }

  req.userId = userId;
  req.consumableId = consumableId;
  req.qty = qty;
  return next();
};

module.exports.loadUserForBuy = (req, res, next) => {
  const data = { user_id: req.userId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadUserForBuy");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "User not found");
    }
    req.user = results[0];
    return next();
  };

  userModel.selectUserById(data, callback);
};

module.exports.loadConsumableForBuy = (req, res, next) => {
  const data = { consumable_id: req.consumableId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadConsumableForBuy");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Consumable not found");
    }
    req.item = results[0];
    req.totalPrice = req.item.price * req.qty;
    return next();
  };

  consumableModel.selectConsumableById(data, callback);
};

module.exports.checkEnoughPointsForBuy = (req, res, next) => {
  if (req.user.points < req.totalPrice) {
    return respond.forbidden(res, "Insufficient Coins");
  }
  return next();
};

module.exports.deductPointsForBuy = (req, res, next) => {
  const data = { user_id: req.userId, amount: req.totalPrice };

  const callback = (error) => {
    if (error) {
      return respond.serverError(res, error, "Error deductPointsForBuy");
    }
    return next();
  };

  userModel.deductUserPoints(data, callback);
};

module.exports.loadUserConsumableRowForBuy = (req, res, next) => {
  const data = { user_id: req.userId, consumable_id: req.consumableId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(
        res,
        error,
        "Error loadUserConsumableRowForBuy",
      );
    }
    req.userConsumableRow =
      !results || results.length === 0 ? null : results[0];
    return next();
  };

  consumableModel.selectUserConsumable(data, callback);
};

module.exports.upsertUserConsumableQtyForBuy = (req, res, next) => {
  // insert
  if (req.userConsumableRow === null) {
    const data = {
      user_id: req.userId,
      consumable_id: req.consumableId,
      qty: req.qty,
    };

    const callback = (error) => {
      if (error) {
        return respond.serverError(res, error, "Error insertUserConsumable");
      }
      return next();
    };

    return consumableModel.insertUserConsumable(data, callback);
  }

  // update
  const newQty = req.userConsumableRow.qty + req.qty;
  const data = {
    userconsume_id: req.userConsumableRow.userconsume_id,
    qty: newQty,
  };

  const callback = (error) => {
    if (error) {
      return respond.serverError(res, error, "Error updateUserConsumableQty");
    }
    return next();
  };

  return consumableModel.updateUserConsumableQty(data, callback);
};

module.exports.sendBuyConsumableResponse = (req, res) => {
  return respond.created(
    res,
    {
      consumable_id: req.consumableId,
      qty: req.qty,
      total_spent: req.totalPrice,
    },
    "Consumable purchased successfully",
  );
};

// POST /dogs/:dog_id/feed body: { user_id, consumable_id }
module.exports.checkFeedDogInputs = (req, res, next) => {
  if (
    !req.body ||
    req.body.user_id === undefined ||
    req.body.consumable_id === undefined
  ) {
    return respond.badRequest(
      res,
      "Error: user_id or consumable_id is undefined",
    );
  }

  const dogId = parseInt(req.params.dog_id, 10);
  const userId = parseInt(req.body.user_id, 10);
  const consumableId = parseInt(req.body.consumable_id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    return respond.badRequest(res, "Error: dog_id must be a positive number");
  }
  if (Number.isNaN(userId) || userId <= 0) {
    return respond.badRequest(res, "Error: user_id must be a positive number");
  }
  if (Number.isNaN(consumableId) || consumableId <= 0) {
    return respond.badRequest(
      res,
      "Error: consumable_id must be a positive number",
    );
  }

  req.dogId = dogId;
  req.userId = userId;
  req.consumableId = consumableId;
  return next();
};

module.exports.loadDogForFeed = (req, res, next) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadDogForFeed");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Dog not found");
    }
    req.dog = results[0];
    return next();
  };

  dogModel.selectDogById(data, callback);
};

module.exports.checkFeedDogOwner = (req, res, next) => {
  if (String(req.dog.owner_id) !== String(req.userId)) {
    return respond.forbidden(res, "Forbidden: not correct owner");
  }
  return next();
};

module.exports.loadConsumableForFeed = (req, res, next) => {
  const data = { consumable_id: req.consumableId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadConsumableForFeed");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Consumable not found");
    }
    req.item = results[0];
    return next();
  };

  consumableModel.selectConsumableById(data, callback);
};

module.exports.loadUserConsumableForFeed = (req, res, next) => {
  const data = { user_id: req.userId, consumable_id: req.consumableId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadUserConsumableForFeed");
    }
    if (!results || results.length === 0 || results[0].qty <= 0) {
      return respond.forbidden(res, "Insufficient Consumables");
    }
    req.userConsumableRow = results[0];
    return next();
  };

  consumableModel.selectUserConsumable(data, callback);
};

module.exports.decrementConsumableQtyForFeed = (req, res, next) => {
  const data = { user_id: req.userId, consumable_id: req.consumableId };

  const callback = (error) => {
    if (error) {
      return respond.serverError(
        res,
        error,
        "Error decrementConsumableQtyForFeed",
      );
    }
    return next();
  };

  consumableModel.decrementUserConsumableBy1(data, callback);
};

module.exports.logDogConsumableForFeed = (req, res, next) => {
  const data = { dog_id: req.dogId, consumable_id: req.consumableId };

  const callback = (error) => {
    if (error) {
      return respond.serverError(res, error, "Error logDogConsumableForFeed");
    }
    return next();
  };

  consumableModel.insertDogConsumableLog(data, callback);
};

module.exports.addXpToDogForFeed = (req, res, next) => {
  const data = { dog_id: req.dogId, xp: req.item.xp };

  const callback = (error) => {
    if (error) {
      return respond.serverError(res, error, "Error addXpToDogForFeed");
    }
    return next();
  };

  dogModel.addXpToDog(data, callback);
};

module.exports.sendFeedDogResponse = (req, res) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error sendFeedDogResponse");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Dog not found");
    }

    return respond.ok(
      res,
      {
        dog: results[0],
        consumable: req.item.name,
        xp_added: req.item.xp,
      },
      "Dog fed successfully",
    );
  };

  dogModel.selectDogById(data, callback);
};

// GET /consumables/inventory/:user_id
module.exports.listUserInventory = (req, res) => {
  const userId = parseInt(req.params.user_id, 10);

  if (Number.isNaN(userId) || userId <= 0) {
    return respond.badRequest(res, "Error: user_id must be a positive number");
  }

  const data = { user_id: userId };

  consumableModel.selectUserInventoryDetailed(data, (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error listUserInventory");
    }
    return respond.ok(res, results, "OK");
  });
};
