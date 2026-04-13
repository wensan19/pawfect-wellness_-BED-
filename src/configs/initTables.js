// src/configs/initTables.js
// Seeds schema + sample data (CA2 compliant: callback style, peppered bcrypt hash)

const pool = require("../services/db");
const bcrypt = require("bcrypt");
require("dotenv").config();

const saltRounds = 10;
const pepper = process.env.BCRYPT_PEPPER || "";

// ===========================
// Step 1: Hash default password with pepper
// ===========================
bcrypt.hash("123456" + pepper, saltRounds, (err, hash) => {
  if (err) {
    console.error("Error hashing password with pepper:", err);
    process.exit(1);
    return;
  }

  const SQLSTATEMENT = `
  -- ============================================================
  -- DROP TABLES (ONE BY ONE)
  -- ============================================================
  DROP TABLE IF EXISTS UserPresent;
  DROP TABLE IF EXISTS UserCompletionMeta;
  DROP TABLE IF EXISTS ChallengeRequest;
  DROP TABLE IF EXISTS UserAuth;
  DROP TABLE IF EXISTS UserCompletion;
  DROP TABLE IF EXISTS WellnessChallenge;
  DROP TABLE IF EXISTS DogConsumable;
  DROP TABLE IF EXISTS UserConsumable;
  DROP TABLE IF EXISTS Consumable;
  DROP TABLE IF EXISTS BlindBox;
  DROP TABLE IF EXISTS ShopBox;
  DROP TABLE IF EXISTS Dog;
  DROP TABLE IF EXISTS User;

  -- ============================================================
  --  CA1 TABLES (UNCHANGED)
  -- ============================================================

  CREATE TABLE User (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    points INT NOT NULL DEFAULT 0,
    lifetime_points INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE WellnessChallenge (
    challenge_id INT AUTO_INCREMENT PRIMARY KEY,
    creator_id INT NOT NULL,
    description TEXT NOT NULL,
    points INT NOT NULL DEFAULT 0,
    category VARCHAR(20) NOT NULL,
    xp_reward INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE UserCompletion (
    completion_id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id INT NOT NULL,
    user_id INT NOT NULL,
    completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ============================================================
  --  CA2 TABLES
  -- ============================================================

  CREATE TABLE UserAuth (
    auth_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_admin TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE UserCompletionMeta (
    completion_id INT PRIMARY KEY,
    dog_id INT NULL,
    details TEXT
  );

  CREATE TABLE ChallengeRequest (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    requester_id INT NOT NULL,
    description TEXT NOT NULL,
    points INT NOT NULL DEFAULT 0,
    category VARCHAR(20) NOT NULL,
    xp_reward INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    decided_by INT NULL,
    decided_at DATETIME NULL,
    decision_reason VARCHAR(255) NULL,
    approved_challenge_id INT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE Dog (
    dog_id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT NOT NULL,
    dog_num INT NOT NULL,
    nickname VARCHAR(120),
    xp INT NOT NULL DEFAULT 0
  );

  CREATE TABLE ShopBox (
    box_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INT NOT NULL
  );

  CREATE TABLE BlindBox (
    blind_id INT AUTO_INCREMENT PRIMARY KEY,
    box_id INT NOT NULL,
    dog_num INT NOT NULL,
    dog_breed VARCHAR(120) NOT NULL,
    dog_rarity VARCHAR(20) NOT NULL
  );

  CREATE TABLE UserPresent (
    present_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    box_id INT NOT NULL,
    purchased_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    opened_at DATETIME NULL
  );

  CREATE TABLE Consumable (
    consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INT NOT NULL,
    xp_gain INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE UserConsumable (
    user_consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    consumable_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    UNIQUE KEY uq_user_consumable (user_id, consumable_id)
  );

  CREATE TABLE DogConsumable (
    dog_consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    dog_id INT NOT NULL,
    consumable_id INT NOT NULL,
    used_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ============================================================
  -- SEED DATA
  -- ============================================================

  INSERT INTO User (user_id, username, points, lifetime_points) VALUES
    (1, 'admin', 500, 500),
    (2, 'alice', 200, 200),
    (3, 'ben',   120, 180),
    (4, 'chloe',  80,  80);

  INSERT INTO UserAuth (user_id, email, password_hash, is_admin) VALUES
    (1, 'admin@pawfect.local', '${hash}', 1),
    (2, 'alice@pawfect.local', '${hash}', 0),
    (3, 'ben@pawfect.local',   '${hash}', 0),
    (4, 'chloe@pawfect.local', '${hash}', 0);

  INSERT INTO WellnessChallenge (creator_id, description, points, category, xp_reward) VALUES
    (1, 'Run 2km', 200, 'CARDIO', 20),
    (1, 'Run 1km', 100, 'CARDIO', 10),
    (1, 'Leg workout (10 mins)', 40, 'STRENGTH', 0),
    (1, 'Full body workout (15 mins)', 60, 'STRENGTH', 0);

  INSERT INTO ShopBox (name, price) VALUES
    ('Basic Dog Box', 50),
    ('Rare Dog Box', 120);

  INSERT INTO BlindBox (box_id, dog_num, dog_breed, dog_rarity) VALUES
    (1, 101, 'Shiba Inu', 'COMMON'),
    (1, 102, 'Corgi', 'COMMON'),
    (1, 103, 'Beagle', 'COMMON'),
    (1, 201, 'Golden Retriever', 'RARE'),
    (1, 202, 'Border Collie', 'RARE'),
    (2, 203, 'Poodle', 'RARE'),
    (2, 204, 'Husky', 'RARE'),
    (2, 301, 'Samoyed', 'EPIC'),
    (2, 401, 'Snoopy', 'LEGENDARY');

  INSERT INTO Dog (owner_id, dog_num, nickname, xp) VALUES
    (1, 101, 'Mochi', 10),
    (1, 201, 'Sunny', 25);

  INSERT INTO Consumable (name, price, xp_gain) VALUES
    ('Chicken Leg', 30, 10),
    ('Protein Treats', 60, 100),
    ('Golden Bone', 120, 1000);
`;

  // ===========================
  // Execute SQL
  // ===========================
  pool.query(SQLSTATEMENT, (error) => {
    if (error) {
      console.error("Error creating tables or inserting data:", error);
      process.exit(1);
    } else {
      console.log("Tables and sample data created successfully!");
      process.exit(0);
    }
  });
});
