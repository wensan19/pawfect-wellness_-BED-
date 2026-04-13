const pool = require("../services/db");

// Consumable table columns: xp_gain (NOT xp)
module.exports.selectAllConsumables = (callback) => {
  const SQLSTATEMENT = `
    SELECT
      consumable_id,
      name,
      price,
      xp_gain AS xp
    FROM Consumable;
  `;
  pool.query(SQLSTATEMENT, callback);
};

module.exports.selectConsumableById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      consumable_id,
      name,
      price,
      xp_gain AS xp
    FROM Consumable
    WHERE consumable_id = ?;
  `;
  const VALUES = [data.consumable_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

// UserConsumable table columns: user_consumable_id, quantity (NOT userconsume_id, qty)
module.exports.selectUserConsumable = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      user_consumable_id AS userconsume_id,
      user_id,
      consumable_id,
      quantity AS qty
    FROM UserConsumable
    WHERE user_id = ? AND consumable_id = ?;
  `;
  const VALUES = [data.user_id, data.consumable_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.insertUserConsumable = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserConsumable (user_id, consumable_id, quantity)
    VALUES (?, ?, ?);
  `;
  const VALUES = [data.user_id, data.consumable_id, data.qty];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.updateUserConsumableQty = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE UserConsumable
    SET quantity = ?
    WHERE user_consumable_id = ?;
  `;
  const VALUES = [data.qty, data.userconsume_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.decrementUserConsumableBy1 = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE UserConsumable
    SET quantity = quantity - 1
    WHERE user_id = ? AND consumable_id = ? AND quantity > 0;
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

// GET /api/consumables/inventory/:user_id
module.exports.selectUserInventoryDetailed = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT
      c.consumable_id,
      c.name,
      c.price,
      c.xp_gain AS xp,
      uc.quantity AS qty
    FROM UserConsumable uc
    JOIN Consumable c ON c.consumable_id = uc.consumable_id
    WHERE uc.user_id = ?
    ORDER BY c.consumable_id ASC;
  `;
  const VALUES = [data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
