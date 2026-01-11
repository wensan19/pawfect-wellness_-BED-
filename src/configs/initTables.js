const pool = require("../services/db");

const SQLSTATEMENT = `
    DROP TABLE IF EXISTS User, WellnessChallenge, UserCompletion,
    DogConsumable, UserConsumable, Consumable,
    BlindBox, ShopBox, Dog;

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

    CREATE TABLE Dog (
    dog_id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT NOT NULL,
    dog_num INT NOT NULL,
    nickname VARCHAR(120),
    xp INT NOT NULL DEFAULT 0
    );

    CREATE TABLE UserCompletion (
    completion_id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id INT NOT NULL,
    user_id INT NOT NULL,
    completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dog_id INT NULL,
    details TEXT
    );

    CREATE TABLE ShopBox (
    box_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    price INT NOT NULL
    );

    CREATE TABLE BlindBox (
    id INT AUTO_INCREMENT PRIMARY KEY,
    box_id INT NOT NULL,
    dog_num INT NOT NULL,
    dog_breed VARCHAR(120) NOT NULL,
    dog_rarity VARCHAR(20) NOT NULL
    );

    CREATE TABLE Consumable (
    consumable_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    price INT NOT NULL,
    xp INT NOT NULL DEFAULT 0
    );

    CREATE TABLE UserConsumable (
    userconsume_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    consumable_id INT NOT NULL,
    qty INT NOT NULL DEFAULT 0
    );

    CREATE TABLE DogConsumable (
    dogconsume_id INT AUTO_INCREMENT PRIMARY KEY,
    dog_id INT NOT NULL,
    consumable_id INT NOT NULL,
    used_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );


    INSERT INTO User (username, points, lifetime_points) VALUES
        ('alice', 200, 200),
        ('ben', 120, 180),
        ('chloe', 80, 80);

    INSERT INTO WellnessChallenge (creator_id, description, points, category, xp_reward) VALUES
        (1, 'Walk 1 km', 0, 'CARDIO', 15),
        (1, 'Cycle 2 km', 0, 'CARDIO', 25),
        (2, 'Hand workout (10 mins)', 30, 'STRENGTH', 0),
        (2, 'Leg workout (10 mins)', 40, 'STRENGTH', 0),
        (3, 'Full body workout (15 mins)', 60, 'STRENGTH', 0);

    INSERT INTO ShopBox (name, price) VALUES
        ('Basic Dog Box', 50),
        ('Rare Dog Box', 120);

    INSERT INTO BlindBox (box_id, dog_num, dog_breed, dog_rarity) VALUES
        (1, 101, 'Shiba Inu', 'COMMON'),
        (1, 102, 'Corgi', 'COMMON'),
        (1, 103, 'Beagle', 'COMMON'),
        (1, 201, 'Golden Retriever', 'RARE'),
        (1, 202, 'Border Collie', 'RARE'),

        (2, 201, 'Golden Retriever', 'RARE'),
        (2, 202, 'Border Collie', 'RARE'),
        (2, 301, 'Samoyed', 'EPIC'),
        (2, 302, 'Husky', 'EPIC'),
        (2, 401, 'Snoopy', 'LEGENDARY');

    INSERT INTO Consumable (name, price, xp) VALUES
        ('Kibble', 10, 2),
        ('Chicken Treat', 20, 5),
        ('Premium Meal', 50, 15);

    INSERT INTO Dog (owner_id, dog_num, nickname, xp) VALUES
        (1, 101, 'Mochi', 10),
        (1, 201, 'Sunny', 25),
        (2, 102, 'Biscuit', 5);

    INSERT INTO UserCompletion (challenge_id, user_id, dog_id, details) VALUES
        (1, 1, 1, 'Walked around the park'),
        (3, 1, NULL, 'Did hand workout at home'),
        (2, 2, 3, 'Cycled near the river');

    INSERT INTO UserConsumable (user_id, consumable_id, qty) VALUES
        (1, 1, 5),
        (1, 2, 2),
        (2, 1, 3);

    INSERT INTO DogConsumable (dog_id, consumable_id) VALUES
        (1, 2),
        (3, 1);
`;

pool.query(SQLSTATEMENT, (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Tables created successfully:", results);
  }
  process.exit();
});
