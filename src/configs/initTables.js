const pool = require("../services/db");

const PW_123456_HASH =
  "$2b$10$t8UypnrwLjKi6hFwHSSi1OvBWVN8SCcgV6tim99VUp0KE7JI7hOY6"; // bcrypt hash for "123456" as password for admin and sample users

const SQLSTATEMENT = `
  -- ============================================================
  -- DROP TABLES (ONE BY ONE)
  -- ============================================================
  DROP TABLE IF EXISTS UserPresent;
  DROP TABLE IF EXISTS UserCompletionMeta;
  DROP TABLE IF EXISTS ChallengeRequest;
  DROP TABLE IF EXISTS Review;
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

  -- ----------------------------
  -- TABLE: User
  -- ----------------------------
  CREATE TABLE User (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    points INT NOT NULL DEFAULT 0,
    lifetime_points INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ----------------------------
  -- TABLE: WellnessChallenge
  -- ----------------------------
  CREATE TABLE WellnessChallenge (
    challenge_id INT AUTO_INCREMENT PRIMARY KEY,
    creator_id INT NOT NULL,
    description TEXT NOT NULL,
    points INT NOT NULL DEFAULT 0,
    category VARCHAR(20) NOT NULL,
    xp_reward INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ----------------------------
  -- TABLE: UserCompletion
  -- ----------------------------
  CREATE TABLE UserCompletion (
    completion_id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id INT NOT NULL,
    user_id INT NOT NULL,
    completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ============================================================
  --  CA2 TABLES
  -- ============================================================

  -- ----------------------------
  -- TABLE: UserAuth
  -- ----------------------------
  CREATE TABLE UserAuth (
    auth_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_admin TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ----------------------------
  -- TABLE: UserCompletionMeta
  -- ----------------------------
  CREATE TABLE UserCompletionMeta (
    completion_id INT PRIMARY KEY,
    dog_id INT NULL,
    details TEXT
  );

  -- ----------------------------
  -- TABLE: Review
  -- ----------------------------
  CREATE TABLE Review (
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    challenge_id INT NOT NULL,
    rating INT NOT NULL,
    comment TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ----------------------------
  -- TABLE: ChallengeRequest
  -- ----------------------------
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

  -- ----------------------------
  -- TABLE: Dog
  -- ----------------------------
  CREATE TABLE Dog (
    dog_id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT NOT NULL,
    dog_num INT NOT NULL,
    nickname VARCHAR(120),
    xp INT NOT NULL DEFAULT 0
  );

  -- ----------------------------
  -- TABLE: UserPresent
  -- Stores purchased blindboxes that have NOT been opened yet.
  -- No dog is assigned until user opens in Dog House (dogs.html).
  -- NO FOREIGN KEYS (CA compliance).
  -- ----------------------------
  CREATE TABLE UserPresent (
    present_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    box_id INT NOT NULL,
    purchased_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    opened_at DATETIME NULL
  );

  -- ----------------------------
  -- TABLE: ShopBox
  -- ----------------------------
  CREATE TABLE ShopBox (
    box_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INT NOT NULL
  );

  -- ----------------------------
  -- TABLE: BlindBox
  -- ----------------------------
  CREATE TABLE BlindBox (
    blind_id INT AUTO_INCREMENT PRIMARY KEY,
    box_id INT NOT NULL,
    dog_num INT NOT NULL,
    dog_breed VARCHAR(120) NOT NULL,
    dog_rarity VARCHAR(20) NOT NULL
  );

  -- ----------------------------
  -- TABLE: Consumable
  -- ----------------------------
  CREATE TABLE Consumable (
    consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INT NOT NULL,
    xp_gain INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ----------------------------
  -- TABLE: UserConsumable
  -- ----------------------------
  CREATE TABLE UserConsumable (
    user_consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    consumable_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0
  );

  -- ----------------------------
  -- TABLE: DogConsumable
  -- ----------------------------
  CREATE TABLE DogConsumable (
    dog_consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    dog_id INT NOT NULL,
    consumable_id INT NOT NULL,
    used_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ============================================================
  -- SEED DATA
  -- ============================================================

  -- ----------------------------
  -- SEED: User
  -- ----------------------------
  INSERT INTO User (user_id, username, points, lifetime_points) VALUES
    (1, 'admin', 500, 500),
    (2, 'alice', 200, 200),
    (3, 'ben',   120, 180),
    (4, 'chloe',  80,  80);

  -- ----------------------------
  -- SEED: UserAuth
  -- ----------------------------
  INSERT INTO UserAuth (user_id, email, password_hash, is_admin) VALUES
    (1, 'admin@pawfect.local', '${PW_123456_HASH}', 1),
    (2, 'alice@pawfect.local', '${PW_123456_HASH}', 0),
    (3, 'ben@pawfect.local',   '${PW_123456_HASH}', 0),
    (4, 'chloe@pawfect.local', '${PW_123456_HASH}', 0);

  -- ----------------------------
  -- SEED: WellnessChallenge
  -- ----------------------------
  INSERT INTO WellnessChallenge (creator_id, description, points, category, xp_reward) VALUES
    (1, 'Run 2km', 0, 'CARDIO', 20),
    (1, 'Run 1km', 0, 'CARDIO', 10),
    (1, 'Leg workout (10 mins)', 40, 'STRENGTH', 0),
    (1, 'Full body workout (15 mins)', 60, 'STRENGTH', 0);

  -- ----------------------------
  -- SEED: ShopBox
  -- ----------------------------
  INSERT INTO ShopBox (name, price) VALUES
    ('Basic Dog Box', 50),
    ('Rare Dog Box', 120);

  -- ----------------------------
  -- SEED: BlindBox
  -- FIX: dog_num must be UNIQUE per breed
  -- Otherwise Dog -> BlindBox join becomes ambiguous and may display wrong breed.
  -- ----------------------------
  INSERT INTO BlindBox (box_id, dog_num, dog_breed, dog_rarity) VALUES
    (1, 101, 'Shiba Inu', 'COMMON'),
    (1, 102, 'Corgi', 'COMMON'),
    (1, 103, 'Beagle', 'COMMON'),
    (1, 201, 'Golden Retriever', 'RARE'),
    (1, 202, 'Border Collie', 'RARE'),

    -- ✅ Updated unique dog_num for Box 2 RARE dogs (no duplicates with Box 1)
    (2, 203, 'Poodle', 'RARE'),
    (2, 204, 'Huskey', 'RARE'),
    (2, 301, 'Samoyed', 'EPIC'),
    (2, 401, 'Snoopy', 'LEGENDARY');

  -- ----------------------------
  -- SEED: Dog
  -- ----------------------------
  INSERT INTO Dog (owner_id, dog_num, nickname, xp) VALUES
    (1, 101, 'Mochi', 10),
    (1, 201, 'Sunny', 25),
    (2, 102, 'Biscuit', 5);

  -- ----------------------------
  -- SEED: Consumable
  -- ----------------------------
  INSERT INTO Consumable (name, price, xp_gain) VALUES
    ('Chicken Leg', 30, 10),
    ('Protein Treats', 60, 25),
    ('Golden Bone', 120, 60);
`;

pool.query(SQLSTATEMENT, (error) => {
  if (error) {
    console.error("Error creating tables:", error);
    process.exit(1);
  } else {
    console.log("Tables created successfully");
    process.exit(0);
  }
});
