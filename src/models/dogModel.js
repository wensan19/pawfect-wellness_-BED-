const pool = require("../services/db");

/**
 * We join Dog -> BlindBox by dog_num to get dog_breed + dog_rarity.
 * BlindBox may contain duplicates for same dog_num (because dog can appear in multiple boxes),
 * so we join with a grouped subquery to keep it 1 row per dog_num.
 */

const BREED_JOIN = `
  LEFT JOIN (
    SELECT dog_num,
           MAX(dog_breed)  AS dog_breed,
           MAX(dog_rarity) AS dog_rarity
    FROM BlindBox
    GROUP BY dog_num
  ) bb
  ON d.dog_num = bb.dog_num
`;

module.exports.selectAllDogs = (callback) => {
  const SQLSTATEMENT = `
    SELECT d.dog_id, d.owner_id, d.dog_num, d.nickname, d.xp,
           bb.dog_breed, bb.dog_rarity
    FROM Dog d
    ${BREED_JOIN};
  `;
  pool.query(SQLSTATEMENT, callback);
};

module.exports.selectDogsByOwner = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT d.dog_id, d.owner_id, d.dog_num, d.nickname, d.xp,
           bb.dog_breed, bb.dog_rarity
    FROM Dog d
    ${BREED_JOIN}
    WHERE d.owner_id = ?;
  `;
  const VALUES = [data.owner_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectDogById = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT d.dog_id, d.owner_id, d.dog_num, d.nickname, d.xp,
           bb.dog_breed, bb.dog_rarity
    FROM Dog d
    ${BREED_JOIN}
    WHERE d.dog_id = ?;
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

//////////////////////////////////////////////////////
// Add XP to ALL dogs in a user's dog house
//////////////////////////////////////////////////////
module.exports.addXpToDogsByOwner = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE Dog
    SET xp = xp + ?
    WHERE owner_id = ?;
  `;
  const VALUES = [data.xp, data.owner_id];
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
