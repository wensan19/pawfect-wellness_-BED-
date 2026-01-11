const pool = require("../services/db");

module.exports.selectAllConsumables = (callback) => {
  const SQLSTATEMENT = `
    SELECT consumable_id, name, price, xp
    FROM Consumable;
  `;
  pool.query(SQLSTATEMENT, callback);
};

module.exports.selectConsumableById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT consumable_id, name, price, xp
    FROM Consumable
    WHERE consumable_id = ?;
  `;
  const VALUES = [data.consumable_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectUserConsumable = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT userconsume_id, user_id, consumable_id, qty
    FROM UserConsumable
    WHERE user_id = ? AND consumable_id = ?;
  `;
  const VALUES = [data.user_id, data.consumable_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.insertUserConsumable = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserConsumable (user_id, consumable_id, qty)
    VALUES (?, ?, ?);
  `;
  const VALUES = [data.user_id, data.consumable_id, data.qty];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.updateUserConsumableQty = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE UserConsumable
    SET qty = ?
    WHERE userconsume_id = ?;
  `;
  const VALUES = [data.qty, data.userconsume_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.decrementUserConsumableBy1 = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE UserConsumable
    SET qty = qty - 1
    WHERE user_id = ? AND consumable_id = ? AND qty > 0;
  `;
  const VALUES = [data.user_id, data.consumable_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.insertDogConsumableLog = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO DogConsumable (dog_id, consumable_id)
    VALUES (?, ?);
  `;
  const VALUES = [data.dog_id, data.consumable_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
