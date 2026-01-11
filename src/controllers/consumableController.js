const consumableModel = require("../models/consumableModel");
const userModel = require("../models/userModel");
const dogModel = require("../models/dogModel");

module.exports.listConsumables = (req, res, next) => {
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error listConsumables:", error);
      res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };

  consumableModel.selectAllConsumables(callback);
};

// to buy consumable
// POST /consumables/buy  body: { user_id, consumable_id, qty }

module.exports.checkBuyConsumableInputs = (req, res, next) => {
  if (
    !req.body ||
    req.body.user_id === undefined ||
    req.body.consumable_id === undefined ||
    req.body.qty === undefined
  ) {
    res
      .status(400)
      .json({ message: "Error: user_id, consumable_id or qty is undefined" });
    return;
  }

  const userId = parseInt(req.body.user_id, 10);
  const consumableId = parseInt(req.body.consumable_id, 10);
  const qty = parseInt(req.body.qty, 10);

  if (Number.isNaN(userId) || userId <= 0) {
    res
      .status(400)
      .json({ message: "Error: user_id must be a positive number" });
    return;
  }
  if (Number.isNaN(consumableId) || consumableId <= 0) {
    res
      .status(400)
      .json({ message: "Error: consumable_id must be a positive number" });
    return;
  }
  if (Number.isNaN(qty) || qty <= 0) {
    res.status(400).json({ message: "Error: qty must be a positive number" });
    return;
  }

  req.userId = userId;
  req.consumableId = consumableId;
  req.qty = qty;
  next();
};

module.exports.loadUserForBuy = (req, res, next) => {
  const data = { user_id: req.userId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadUserForBuy:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "User not found" });
      } else {
        req.user = results[0];
        next();
      }
    }
  };

  userModel.selectUserById(data, callback);
};

module.exports.loadConsumableForBuy = (req, res, next) => {
  const data = { consumable_id: req.consumableId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadConsumableForBuy:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Consumable not found" });
      } else {
        req.item = results[0];
        req.totalPrice = req.item.price * req.qty;
        next();
      }
    }
  };

  consumableModel.selectConsumableById(data, callback);
};

module.exports.checkEnoughPointsForBuy = (req, res, next) => {
  if (req.user.points < req.totalPrice) {
    res.status(403).json({ message: "Insufficient Coins" });
    return;
  }
  next();
};

module.exports.deductPointsForBuy = (req, res, next) => {
  const data = { user_id: req.userId, amount: req.totalPrice };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error deductPointsForBuy:", error);
      res.status(500).json(error);
    } else {
      next();
    }
  };

  userModel.deductUserPoints(data, callback);
};

module.exports.loadUserConsumableRowForBuy = (req, res, next) => {
  const data = { user_id: req.userId, consumable_id: req.consumableId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadUserConsumableRowForBuy:", error);
      res.status(500).json(error);
    } else {
      req.userConsumableRow = results.length === 0 ? null : results[0];
      next();
    }
  };

  consumableModel.selectUserConsumable(data, callback);
};

module.exports.upsertUserConsumableQtyForBuy = (req, res, next) => {
  if (req.userConsumableRow === null) {
    const data = {
      user_id: req.userId,
      consumable_id: req.consumableId,
      qty: req.qty,
    };

    const callback = (error, results, fields) => {
      if (error) {
        console.error("Error insertUserConsumable:", error);
        res.status(500).json(error);
      } else {
        next();
      }
    };

    consumableModel.insertUserConsumable(data, callback);
    return;
  }

  const newQty = req.userConsumableRow.qty + req.qty;
  const data = {
    userconsume_id: req.userConsumableRow.userconsume_id,
    qty: newQty,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error updateUserConsumableQty:", error);
      res.status(500).json(error);
    } else {
      next();
    }
  };

  consumableModel.updateUserConsumableQty(data, callback);
};

module.exports.sendBuyConsumableResponse = (req, res, next) => {
  res.status(201).json({
    message: "Consumable purchased successfully",
    consumable_id: req.consumableId,
    qty: req.qty,
    total_spent: req.totalPrice,
  });
};

// feed dog
// POST /dogs/:dog_id/feed  body: { user_id, consumable_id }

module.exports.checkFeedDogInputs = (req, res, next) => {
  if (
    !req.body ||
    req.body.user_id === undefined ||
    req.body.consumable_id === undefined
  ) {
    res
      .status(400)
      .json({ message: "Error: user_id or consumable_id is undefined" });
    return;
  }

  const dogId = parseInt(req.params.dog_id, 10);
  const userId = parseInt(req.body.user_id, 10);
  const consumableId = parseInt(req.body.consumable_id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    res
      .status(400)
      .json({ message: "Error: dog_id must be a positive number" });
    return;
  }
  if (Number.isNaN(userId) || userId <= 0) {
    res
      .status(400)
      .json({ message: "Error: user_id must be a positive number" });
    return;
  }
  if (Number.isNaN(consumableId) || consumableId <= 0) {
    res
      .status(400)
      .json({ message: "Error: consumable_id must be a positive number" });
    return;
  }

  req.dogId = dogId;
  req.userId = userId;
  req.consumableId = consumableId;
  next();
};

module.exports.loadDogForFeed = (req, res, next) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadDogForFeed:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Dog not found" });
      } else {
        req.dog = results[0];
        next();
      }
    }
  };

  dogModel.selectDogById(data, callback);
};

module.exports.checkFeedDogOwner = (req, res, next) => {
  if (req.dog.owner_id != req.userId) {
    res.status(403).json({ message: "Forbidden: not correct owner" });
    return;
  }
  next();
};

module.exports.loadConsumableForFeed = (req, res, next) => {
  const data = { consumable_id: req.consumableId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadConsumableForFeed:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Consumable not found" });
      } else {
        req.item = results[0];
        next();
      }
    }
  };

  consumableModel.selectConsumableById(data, callback);
};

module.exports.loadUserConsumableForFeed = (req, res, next) => {
  const data = { user_id: req.userId, consumable_id: req.consumableId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadUserConsumableForFeed:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0 || results[0].qty <= 0) {
        res.status(403).json({ message: "Insufficient Consumables" });
      } else {
        req.userConsumableRow = results[0];
        next();
      }
    }
  };

  consumableModel.selectUserConsumable(data, callback);
};

module.exports.decrementConsumableQtyForFeed = (req, res, next) => {
  const data = { user_id: req.userId, consumable_id: req.consumableId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error decrementConsumableQtyForFeed:", error);
      res.status(500).json(error);
    } else {
      next();
    }
  };

  consumableModel.decrementUserConsumableBy1(data, callback);
};

module.exports.logDogConsumableForFeed = (req, res, next) => {
  const data = { dog_id: req.dogId, consumable_id: req.consumableId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error logDogConsumableForFeed:", error);
      res.status(500).json(error);
    } else {
      next();
    }
  };

  consumableModel.insertDogConsumableLog(data, callback);
};

module.exports.addXpToDogForFeed = (req, res, next) => {
  const data = { dog_id: req.dogId, xp: req.item.xp };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error addXpToDogForFeed:", error);
      res.status(500).json(error);
    } else {
      next();
    }
  };

  dogModel.addXpToDog(data, callback);
};

module.exports.sendFeedDogResponse = (req, res, next) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error sendFeedDogResponse:", error);
      res.status(500).json(error);
    } else {
      res.status(200).json({
        message: "Dog fed successfully",
        dog: results[0],
        consumable: req.item.name,
        xp_added: req.item.xp,
      });
    }
  };

  dogModel.selectDogById(data, callback);
};
