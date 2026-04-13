# Pawfect Wellness Challenge (CA2)

Pawfect Wellness is a gamified Wellness Challenge Web Application where users complete challenges to earn points and unlock fun features (dogs, blind boxes, consumables, and a leaderboard). The frontend follows the _Lab 7_ structure and uses the provided fetchMethod (`queryCmds.js`) to talk to the backend.

---

## CA2 Features (What is implemented)

- Registration + Login
  - JWT session stored in frontend (`localStorage.token`)
  - Password hashing with bcrypt + `BCRYPT_PEPPER` in backend

- Wellness Challenge Management
  - View challenges
  - Admin can create / update / delete challenges
  - Users can complete challenges (creates completion + awards points)

- Progress + Points
  - View your completions
  - Leaderboard using `lifetime_points`

- Gamification (Pawfect Theme)
  - Shop: buy/open dog blind boxes
  - Dogs: unlock dogs, rename your own dogs
  - Consumables: buy consumables, view inventory
  - Feed dogs using consumables to gain dog XP

---

## Tech Stack

- Backend: Node.js, Express, MySQL (mysql2)
- Auth: JWT (`Authorization: Bearer <token>`), bcrypt + `BCRYPT_PEPPER`
- Frontend: Vanilla HTML/CSS/JS (Lab 7 DOMContentLoaded + fetchMethod format)
- Tooling: dotenv, nodemon

---

## Setup (Local)

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure `.env` (DB + JWT + bcrypt pepper)

   Create a `.env` file in the project root:

   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=YOUR_PASSWORD
   DB_DATABASE=CA2_WENSAN

   JWT_SECRET=secret
   JWT_EXPIRES_IN=7d
   JWT_ALGORITHM=HS256

   BCRYPT_PEPPER=ca2_pepper
   ```

   Notes:
   - `JWT_SECRET` must exist or login/register will fail.
   - `BCRYPT_PEPPER` must be set **before** seeding tables because seeded passwords are hashed with pepper.

3. Initialize database + tables:

   ```bash
   npm run init_tables
   ```

   Known issue (createSchema.js):
   - `src/configs/createSchema.js` contains `connection.release()` but `connection` is not defined.

   Workaround (no code changes needed):
   1. Create the database manually:

   ```sql
   CREATE DATABASE IF NOT EXISTS CA2_WENSAN;
   ```

   2. Run only initTables:

   ```bash
   node src/configs/initTables.js
   ```

4. Start server:

   ```bash
   npm run dev
   ```

5. Open:
   - http://localhost:3000

---

## Seeded Test Accounts (after initTables)

All seeded accounts use:

**Password:** `123456`

| Username | Email               | Role  |
| -------- | ------------------- | ----- |
| admin    | admin@pawfect.local | Admin |
| alice    | alice@pawfect.local | User  |
| ben      | ben@pawfect.local   | User  |
| chloe    | chloe@pawfect.local | User  |

---

## Frontend Pages + Scripts

- `public/index.html` -> entry page (redirects based on token)
- `public/login.html` -> login workflow (store token)
- `public/register.html` -> register workflow (store token)
- `public/dashboard.html` -> challenges overview + points
- `public/shop.html` -> blind boxes + consumables shop
- `public/dogs.html` -> dog house (view dogs, rename, feed)
- `public/leaderboard.html` -> leaderboard view
- `public/admin.html` -> admin challenge management (admin only)

---

## Shared Frontend Modules (Lab 7 style)

- `public/js/queryCmds.js` -> `fetchMethod(url, callback, method, data, token)` (required format)
- `public/js/api.js` -> small API helpers (uses fetchMethod)
- `public/js/auth.js` -> token/session helpers + guards
- `public/js/navbar.js` -> navbar injection + balance refresh
- `public/js/modal.js` -> success/warning modal UI

---

## Storage (Frontend)

- JWT token: `localStorage.token`

---

# API Reference

All routes are prefixed with `/api`.

Protected routes require headers:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

Standard response format (most endpoints):

```json
{ "message": "string", "data": ... }
```

Exceptions:

1. `DELETE /api/challenges/:challenge_id` returns `204 No Content`.
2. Auth endpoints return token fields directly (see below).

---

## Health Check

### GET /health

Response:

```json
{ "message": "OK" }
```

---

## Auth

### POST /api/auth/register

Body:

```json
{
  "username": "demo",
  "email": "demo@mail.com",
  "password": "123456",
  "confirm_password": "123456"
}
```

Response:

```json
{
  "message": "Registered",
  "token": "<jwt>",
  "user_id": 5,
  "username": "demo",
  "is_admin": false
}
```

---

### POST /api/auth/login

Body (login can be username OR email):

```json
{ "login": "admin", "password": "123456" }
```

Response:

```json
{
  "message": "Logged in",
  "token": "<jwt>",
  "user_id": 1,
  "username": "admin",
  "is_admin": true
}
```

---

### GET /api/auth/me (JWT)

Response:

```json
{
  "data": {
    "user_id": 1,
    "username": "admin",
    "is_admin": true
  }
}
```

---

## Users

### GET /api/users (Public)

Response:

```json
{
  "message": "OK",
  "data": [
    { "user_id": 1, "username": "admin", "points": 500, "lifetime_points": 500 }
  ]
}
```

---

### GET /api/users/:user_id (Public)

Response:

```json
{
  "message": "OK",
  "data": {
    "user_id": 1,
    "username": "admin",
    "points": 500,
    "lifetime_points": 500
  }
}
```

---

### POST /api/users (Public)

Body:

```json
{ "username": "newUser" }
```

Response:

```json
{
  "message": "Created",
  "data": {
    "user_id": 10,
    "username": "newUser",
    "points": 0,
    "lifetime_points": 0
  }
}
```

---

### PUT /api/users/:user_id (JWT: user matches token OR admin)

Body:

```json
{ "username": "alice_new", "points": 200 }
```

Response:

```json
{
  "message": "OK",
  "data": {
    "user_id": 2,
    "username": "alice_new",
    "points": 200,
    "lifetime_points": 200
  }
}
```

---

### GET /api/users/:user_id/completions (JWT: param must match token)

Response:

```json
{
  "message": "OK",
  "data": [
    {
      "completion_id": 1,
      "user_id": 2,
      "challenge_id": 1,
      "details": "Morning run",
      "completed_at": "2026-02-05 12:00:00"
    }
  ]
}
```

---

### GET /api/users/leaderboard/top?limit=10 (Public)

Response:

```json
{
  "message": "OK",
  "data": [{ "user_id": 1, "username": "admin", "lifetime_points": 500 }]
}
```

---

## Challenges

### GET /api/challenges (Public)

Response:

```json
{
  "message": "OK",
  "data": [
    {
      "challenge_id": 1,
      "creator_id": 1,
      "description": "Walk 5,000 steps",
      "points": 20,
      "category": "CARDIO",
      "xp_reward": 10
    }
  ]
}
```

---

### POST /api/challenges (Admin only)

Body:

```json
{
  "description": "Walk 10 minutes",
  "points": 30,
  "category": "CARDIO",
  "xp_reward": 10
}
```

Response:

```json
{
  "message": "Created",
  "data": {
    "challenge_id": 10,
    "creator_id": 1,
    "description": "Walk 10 minutes",
    "points": 30,
    "category": "CARDIO",
    "xp_reward": 10
  }
}
```

---

### PUT /api/challenges/:challenge_id (JWT: owner OR admin)

Body:

```json
{ "description": "Walk 8,000 steps", "points": 30 }
```

Response:

```json
{
  "message": "OK",
  "data": {
    "challenge_id": 1,
    "description": "Walk 8,000 steps",
    "points": 30
  }
}
```

---

### DELETE /api/challenges/:challenge_id (JWT: owner OR admin)

Response: `204 No Content`

---

### POST /api/challenges/:challenge_id (Complete) (JWT)

Body (optional):

```json
{ "details": "After school" }
```

Response (example):

```json
{
  "message": "OK",
  "data": {
    "completion": {
      "completion_id": 12,
      "user_id": 2,
      "challenge_id": 1,
      "details": "After school",
      "completed_at": "2026-02-05 12:00:00"
    },
    "updated_user": {
      "user_id": 2,
      "points": 230,
      "lifetime_points": 230
    },
    "updated_dogs": [{ "dog_id": 1, "owner_id": 2, "xp": 40 }]
  }
}
```

---

## Dogs

### GET /api/dogs?owner_id=1 (Public)

Response:

```json
{
  "message": "OK",
  "data": [
    {
      "dog_id": 1,
      "owner_id": 1,
      "dog_num": 101,
      "nickname": "Mochi",
      "xp": 10
    }
  ]
}
```

---

### GET /api/dogs/:id (Public)

Response:

```json
{
  "message": "OK",
  "data": {
    "dog_id": 1,
    "owner_id": 1,
    "dog_num": 101,
    "nickname": "Mochi",
    "xp": 10
  }
}
```

---

### PUT /api/dogs/:id (JWT: must own dog)

Body:

```json
{ "nickname": "Snowy" }
```

Response:

```json
{
  "message": "OK",
  "data": {
    "dog_id": 1,
    "owner_id": 1,
    "dog_num": 101,
    "nickname": "Snowy",
    "xp": 10
  }
}
```

---

### POST /api/dogs/:dog_id/feed (JWT: must own dog)

Body:

```json
{ "consumable_id": 1 }
```

Response:

```json
{
  "message": "OK",
  "data": { "dog_id": 1, "new_xp": 20, "consumable_used": 1 }
}
```

---

## Shop

### GET /api/shop/boxes (Public)

Response:

```json
{
  "message": "OK",
  "data": [
    { "box_id": 1, "name": "Basic Dog Box", "price": 50 },
    { "box_id": 2, "name": "Rare Dog Box", "price": 120 }
  ]
}
```

---

### GET /api/shop/boxes/:box_id/pool (Public)

Response:

```json
{
  "message": "OK",
  "data": [{ "dog_num": 301, "dog_breed": "Samoyed", "dog_rarity": "EPIC" }]
}
```

---

### POST /api/shop/boxes/:box_id/buy (JWT)

Response:

```json
{
  "message": "OK",
  "data": { "present_id": 10, "box_id": 1, "owner_id": 2, "opened": 0 }
}
```

---

### GET /api/shop/presents (JWT)

Response:

```json
{
  "message": "OK",
  "data": [{ "present_id": 10, "box_id": 1, "owner_id": 2, "opened": 0 }]
}
```

---

### POST /api/shop/presents/:present_id/open (JWT)

Response:

```json
{
  "message": "OK",
  "data": {
    "dog_id": 9,
    "owner_id": 2,
    "dog_num": 103,
    "nickname": "Beagle",
    "xp": 0
  }
}
```

---

### POST /api/shop/boxes/:box_id/open (Legacy) (JWT)

Response:

```json
{
  "message": "OK",
  "data": {
    "dog_id": 11,
    "owner_id": 2,
    "dog_num": 201,
    "nickname": "Golden Retriever",
    "xp": 0
  }
}
```

---

## Consumables

### GET /api/consumables (Public)

Response:

```json
{
  "message": "OK",
  "data": [
    { "consumable_id": 1, "name": "Chicken Leg", "price": 30, "xp_gain": 10 }
  ]
}
```

---

### GET /api/consumables/inventory/:user_id (JWT: param must match token)

Response:

```json
{
  "message": "OK",
  "data": [{ "consumable_id": 1, "name": "Chicken Leg", "qty": 2 }]
}
```

---

### POST /api/consumables/buy (JWT)

Body:

```json
{ "consumable_id": 1, "qty": 2 }
```

Response:

```json
{
  "message": "OK",
  "data": {
    "user_id": 2,
    "consumable_id": 1,
    "qty_bought": 2,
    "total_cost": 60,
    "new_points": 140
  }
}
```

---

## JWT + Security Notes

- Protected routes use JWT middleware (verifyToken).
- Passwords are hashed using bcrypt + `.env` pepper (`BCRYPT_PEPPER`).
- Frontend stores only token in localStorage (no password storage).

---

## Git Version Control (For Marks)

- Commit at least once a week
- Use clear messages (what + why)
- Push to GitHub Classroom
- Include this README

Example commit messages:

- `feat(auth): add JWT login + session storage`
- `fix(shop): prevent negative points during purchase`
- `refactor(frontend): centralize fetchMethod usage`
- `docs(readme): add setup + API reference`

---

## Project Structure (Tree)

```text
.
├── index.js
├── package.json
├── package-lock.json
├── README.md
├── .env
├── src
│   ├── app.js
│   ├── respond.js
│   ├── configs
│   │   ├── createSchema.js
│   │   └── initTables.js
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   └── services
│       └── db.js
└── public
    ├── index.html
    ├── login.html
    ├── register.html
    ├── dashboard.html
    ├── dogs.html
    ├── shop.html
    ├── leaderboard.html
    ├── admin.html
    ├── css
    │   ├── style.css
    │   └── color.css
    ├── images
    │   └── dogLOGO.png
    └── js
        ├── queryCmds.js
        ├── api.js
        ├── auth.js
        ├── navbar.js
        ├── modal.js
        ├── dashboard.js
        ├── dogs.js
        ├── shop.js
        ├── leaderboard.js
        └── admin.js
```
