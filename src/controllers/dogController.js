const model = require("../models/dogModel");
const respond = require("../respond"); // ✅ add this

// GET /dogs?owner_id=1
module.exports.listDogs = (req, res) => {
  if (req.query.owner_id !== undefined) {
    const ownerId = parseInt(req.query.owner_id, 10);

    if (Number.isNaN(ownerId) || ownerId <= 0) {
      return respond.badRequest(
        res,
        "Error: owner_id must be a positive number",
      );
    }

    const data = { owner_id: ownerId };

    const callback = (error, results) => {
      if (error) {
        return respond.serverError(res, error, "Error listDogs");
      }
      return respond.ok(res, results, "OK");
    };

    return model.selectDogsByOwner(data, callback);
  }

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error listDogs");
    }
    return respond.ok(res, results, "OK");
  };

  return model.selectAllDogs(callback);
};

// GET /dogs/:id
module.exports.getDog = (req, res) => {
  const dogId = parseInt(req.params.id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    return respond.badRequest(res, "Error: id must be a positive number");
  }

  const data = { dog_id: dogId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error getDog");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Dog not found");
    }

    // ✅ previously returned raw object; now consistent
    return respond.ok(res, results[0], "OK");
  };

  return model.selectDogById(data, callback);
};

// PUT /dogs/:id body: { owner_id, nickname }
module.exports.checkRenameDogInputs = (req, res, next) => {
  if (
    !req.body ||
    req.body.owner_id === undefined ||
    req.body.nickname === undefined
  ) {
    return respond.badRequest(res, "Error: owner_id or nickname is undefined");
  }

  const dogId = parseInt(req.params.id, 10);
  const ownerId = parseInt(req.body.owner_id, 10);

  if (Number.isNaN(dogId) || dogId <= 0) {
    return respond.badRequest(res, "Error: id must be a positive number");
  }

  if (Number.isNaN(ownerId) || ownerId <= 0) {
    return respond.badRequest(res, "Error: owner_id must be a positive number");
  }

  req.dogId = dogId;
  req.ownerId = ownerId;
  return next();
};

module.exports.loadDogForRename = (req, res, next) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error loadDogForRename");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Dog not found");
    }
    req.dog = results[0];
    return next();
  };

  return model.selectDogById(data, callback);
};

module.exports.checkRenameDogOwner = (req, res, next) => {
  if (String(req.dog.owner_id) !== String(req.ownerId)) {
    return respond.forbidden(res, "Forbidden: not correct owner");
  }
  return next();
};

module.exports.updateDogNickname = (req, res, next) => {
  const data = {
    dog_id: req.dogId,
    owner_id: req.ownerId,
    nickname: req.body.nickname,
  };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error updateDogNickname");
    }
    if (!results || results.affectedRows === 0) {
      return respond.notFound(res, "Dog not found");
    }
    return next();
  };

  return model.updateDogNicknameByIdAndOwner(data, callback);
};

module.exports.sendRenamedDog = (req, res) => {
  const data = { dog_id: req.dogId };

  const callback = (error, results) => {
    if (error) {
      return respond.serverError(res, error, "Error sendRenamedDog");
    }
    if (!results || results.length === 0) {
      return respond.notFound(res, "Dog not found");
    }

    // ✅ previously returned raw object; now consistent
    return respond.ok(res, results[0], "Dog renamed successfully");
  };

  return model.selectDogById(data, callback);
};
