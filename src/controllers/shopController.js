const shopModel = require("../models/shopModel");
const userModel = require("../models/userModel");
const dogModel = require("../models/dogModel");

module.exports.listBoxes = (req, res, next) => {
  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error listBoxes:", error);
      res.status(500).json(error);
    } else res.status(200).json(results);
  };

  shopModel.selectAllBoxes(callback);
};

module.exports.getBoxPool = (req, res, next) => {
  const boxId = parseInt(req.params.box_id, 10);

  if (Number.isNaN(boxId) || boxId <= 0) {
    res
      .status(400)
      .json({ message: "Error: box_id must be a positive number" });
    return;
  }

  const data = { box_id: boxId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getBoxPool:", error);
      res.status(500).json(error);
    } else res.status(200).json(results);
  };

  shopModel.selectBoxPool(data, callback);
};

//open box
module.exports.checkOpenBoxInputs = (req, res, next) => {
  if (!req.body || req.body.user_id === undefined) {
    res.status(400).json({ message: "Error: user_id is undefined" });
    return;
  }

  const boxId = parseInt(req.params.box_id, 10);
  const userId = parseInt(req.body.user_id, 10);

  if (Number.isNaN(boxId) || boxId <= 0) {
    res
      .status(400)
      .json({ message: "Error: box_id must be a positive number" });
    return;
  }
  if (Number.isNaN(userId) || userId <= 0) {
    res
      .status(400)
      .json({ message: "Error: user_id must be a positive number" });
    return;
  }

  req.boxId = boxId;
  req.userId = userId;
  next();
};

module.exports.loadBoxById = (req, res, next) => {
  const data = { box_id: req.boxId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadBoxById:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0)
        res.status(404).json({ message: "Box not found" });
      else {
        req.box = results[0];
        next();
      }
    }
  };

  shopModel.selectBoxById(data, callback);
};

module.exports.loadUserByIdForBox = (req, res, next) => {
  const data = { user_id: req.userId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadUserByIdForBox:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0)
        res.status(404).json({ message: "User not found" });
      else {
        req.user = results[0];
        next();
      }
    }
  };

  userModel.selectUserById(data, callback);
};

module.exports.checkEnoughPointsByBox = (req, res, next) => {
  if (req.user.points < req.box.price) {
    res.status(403).json({ message: "Insufficient Coins" });
    return;
  }
  next();
};

module.exports.updatePointsByBox = (req, res, next) => {
  const data = { user_id: req.userId, amount: req.box.price };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error updatePointsByBox:", error);
      res.status(500).json(error);
    } else next();
  };

  userModel.deductUserPoints(data, callback);
};

module.exports.loadBoxPoolForOpen = (req, res, next) => {
  const data = { box_id: req.boxId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadBoxPoolForOpen:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0)
        res.status(404).json({ message: "Box pool is empty" });
      else {
        req.pool = results;
        next();
      }
    }
  };

  shopModel.selectBoxPool(data, callback);
};

module.exports.getRandomDog = (req, res, next) => {
  const idx = Math.floor(Math.random() * req.pool.length);
  req.picked = req.pool[idx];
  next();
};

module.exports.createDog = (req, res, next) => {
  const dogData = {
    owner_id: req.userId,
    dog_num: req.picked.dog_num,
    nickname: null,
    xp: 0,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error createDog:", error);
      res.status(500).json(error);
    } else {
      req.newDogId = results.insertId;
      next();
    }
  };

  dogModel.insertDog(dogData, callback);
};

module.exports.readDogById = (req, res, next) => {
  const data = { dog_id: req.newDogId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error readDogById:", error);
      res.status(500).json(error);
    } else {
      res.status(201).json({
        message: "Box opened successfully",
        dog: results[0],
        breed: req.picked.dog_breed,
        rarity: req.picked.dog_rarity,
      });
    }
  };

  dogModel.selectDogById(data, callback);
};
