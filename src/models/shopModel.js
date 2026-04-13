const pool = require("../services/db");

module.exports.selectAllBoxes = (callback) => {
  const SQLSTATEMENT = `
    SELECT box_id, name, price
    FROM ShopBox;
  `;
  pool.query(SQLSTATEMENT, callback);
};

module.exports.selectBoxById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT box_id, name, price
    FROM ShopBox
    WHERE box_id = ?;
  `;
  const VALUES = [data.box_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectBoxPool = (data, callback) => {
  // IMPORTANT FIX:
  // BlindBox primary key is blind_id (NOT id).
  // We alias blind_id as id so the rest of your code still works.
  const SQLSTATEMENT = `
    SELECT blind_id AS id, box_id, dog_num, dog_breed, dog_rarity
    FROM BlindBox
    WHERE box_id = ?;
  `;
  const VALUES = [data.box_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

/* ============================================================
   UserPresent (Purchased-but-unopened boxes)
   ============================================================ */

module.exports.insertPresent = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserPresent (user_id, box_id)
    VALUES (?, ?);
  `;
  const VALUES = [data.user_id, data.box_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectUnopenedPresentsByUser = (data, callback) => {
  // Join to ShopBox so frontend can display name + price
  const SQLSTATEMENT = `
    SELECT
      up.present_id,
      up.box_id,
      up.purchased_at,
      sb.name  AS box_name,
      sb.price AS box_price
    FROM UserPresent up
    JOIN ShopBox sb ON sb.box_id = up.box_id
    WHERE up.user_id = ?
      AND up.opened_at IS NULL
    ORDER BY up.purchased_at DESC, up.present_id DESC;
  `;
  const VALUES = [data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectPresentById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT present_id, user_id, box_id, purchased_at, opened_at
    FROM UserPresent
    WHERE present_id = ?
    LIMIT 1;
  `;
  const VALUES = [data.present_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.markPresentOpened = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE UserPresent
    SET opened_at = CURRENT_TIMESTAMP
    WHERE present_id = ?
      AND opened_at IS NULL;
  `;
  const VALUES = [data.present_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
