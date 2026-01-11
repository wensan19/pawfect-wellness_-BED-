const pool = require("../services/db");

module.exports.selectAllDogs = (callback) => {
  const SQLSTATEMENT = `
    SELECT dog_id, owner_id, dog_num, nickname, xp
    FROM Dog;
  `;
  pool.query(SQLSTATEMENT, callback);
};

module.exports.selectDogsByOwner = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT dog_id, owner_id, dog_num, nickname, xp
    FROM Dog
    WHERE owner_id = ?;
  `;
  const VALUES = [data.owner_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectDogById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT dog_id, owner_id, dog_num, nickname, xp
    FROM Dog
    WHERE dog_id = ?;
  `;
  const VALUES = [data.dog_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.updateDogNicknameByIdAndOwner = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE Dog
    SET nickname = ?
    WHERE dog_id = ? AND owner_id = ?;
  `;
  const VALUES = [data.nickname, data.dog_id, data.owner_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.addXpToDog = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE Dog
    SET xp = xp + ?
    WHERE dog_id = ?;
  `;
  const VALUES = [data.xp, data.dog_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.insertDog = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO Dog (owner_id, dog_num, nickname, xp)
    VALUES (?, ?, ?, ?);
  `;
  const VALUES = [data.owner_id, data.dog_num, data.nickname, data.xp];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
