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
  const SQLSTATEMENT = `
    SELECT id, box_id, dog_num, dog_breed, dog_rarity
    FROM BlindBox
    WHERE box_id = ?;
  `;
  const VALUES = [data.box_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
