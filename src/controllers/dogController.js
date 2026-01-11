const model = require("../models/dogModel");

// GET /dogs?owner_id=1
module.exports.listDogs = (req, res, next) => {
  if (req.query.owner_id !== undefined) {
    const ownerId = parseInt(req.query.owner_id, 10);

    if (Number.isNaN(ownerId) || ownerId <= 0) {
      res
        .status(400)
        .json({ message: "Error: owner_id must be a positive number" });
      return;
    }

    const data = { owner_id: ownerId };

    const callback = (error, results, fields) => {
      if (error) {
        console.error("Error listDogs:", error);
        res.status(500).json(error);
      } else {
        res.status(200).json(results);
      }
    };

    model.selectDogsByOwner(data, callback);
    return;
  }

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error listDogs:", error);
      res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };

  model.selectAllDogs(callback);
};

// GET /dogs/:id
module.exports.getDog = (req, res, next) => {
  const dogId = parseInt(req.params.id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    res.status(400).json({ message: "Error: id must be a positive number" });
    return;
  }

  const data = { dog_id: dogId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error getDog:", error);
      res.status(500).json(error);
    } else {
      if (results.length === 0) {
        res.status(404).json({ message: "Dog not found" });
      } else {
        res.status(200).json(results[0]);
      }
    }
  };

  model.selectDogById(data, callback);
};

// PUT /dogs/:id  body: { owner_id, nickname }
module.exports.checkRenameDogInputs = (req, res, next) => {
  if (
    !req.body ||
    req.body.owner_id === undefined ||
    req.body.nickname === undefined
  ) {
    res
      .status(400)
      .json({ message: "Error: owner_id or nickname is undefined" });
    return;
  }

  const dogId = parseInt(req.params.id, 10);
  const ownerId = parseInt(req.body.owner_id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    res.status(400).json({ message: "Error: id must be a positive number" });
    return;
  }

  if (Number.isNaN(ownerId) || ownerId <= 0) {
    res
      .status(400)
      .json({ message: "Error: owner_id must be a positive number" });
    return;
  }

  req.dogId = dogId;
  req.ownerId = ownerId;
  next();
};

module.exports.loadDogForRename = (req, res, next) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error loadDogForRename:", error);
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

  model.selectDogById(data, callback);
};

module.exports.checkRenameDogOwner = (req, res, next) => {
  if (req.dog.owner_id != req.ownerId) {
    res.status(403).json({ message: "Forbidden: not correct owner" });
    return;
  }
  next();
};

module.exports.updateDogNickname = (req, res, next) => {
  const data = {
    dog_id: req.dogId,
    owner_id: req.ownerId,
    nickname: req.body.nickname,
  };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error updateDogNickname:", error);
      res.status(500).json(error);
    } else {
      if (results.affectedRows === 0) {
        res.status(404).json({ message: "Dog not found" });
      } else {
        next();
      }
    }
  };

  model.updateDogNicknameByIdAndOwner(data, callback);
};

module.exports.sendRenamedDog = (req, res, next) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results, fields) => {
    if (error) {
      console.error("Error sendRenamedDog:", error);
      res.status(500).json(error);
    } else {
      res.status(200).json(results[0]);
    }
  };

  model.selectDogById(data, callback);
};
