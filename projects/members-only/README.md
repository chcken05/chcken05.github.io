# Members Only

An exclusive clubhouse where people post anonymous messages. Anyone can read the messages, but only **members** can see who wrote each one and when.

Built for the [Members Only project](https://www.theodinproject.com/lessons/node-path-nodejs-members-only) in The Odin Project's Node.js course.

![Members Only home page, seen by a visitor: each author is hidden behind an "Anonymous member" bar](../../public/images/members-only.png)

## Features

- **Sign up** with first name, last name, email and password. Every field is validated, and "confirm password" must match.
- Passwords are **hashed with bcrypt**, never stored as plain text.
- **Log in / log out** with Passport (local strategy). Sessions are stored in PostgreSQL, so you stay logged in after a server restart.
- **Join the club:** signing up doesn't make you a member. You need to enter a secret passcode.
- **Create messages** (title + text) once logged in.
- Everyone sees the messages. **Only members see the author and date.**
- **Admins** (a second passcode) can **delete** any message.

| Visitor        | Read messages | See author & date | Post | Delete |
| -------------- | :-----------: | :---------------: | :--: | :----: |
| Logged out     | ✓             |                   |      |        |
| Logged in      | ✓             |                   | ✓    |        |
| Member         | ✓             | ✓                 | ✓    |        |
| Admin          | ✓             | ✓                 | ✓    | ✓      |

## Tech

Node.js · Express · EJS · PostgreSQL (`pg`) · Passport.js (`passport-local`) · express-session + connect-pg-simple · bcryptjs · express-validator

## Run it locally

You need Node.js 20+ and PostgreSQL running.

```bash
cd projects/members-only
npm install

createdb members_only          # create the database
cp .env.example .env           # then edit .env: set SESSION_SECRET and both passcodes
npm run populate               # create the tables

npm run dev                    # http://localhost:3000 (restarts when you save a file)
```

`DATABASE_URL` in `.env.example` connects to a local PostgreSQL over its socket as your own Linux user (the Fedora default). If your setup uses a password, change it to `postgresql://USER:PASSWORD@localhost:5432/members_only`.

## Folder structure

```
app.js                  sets up Express, sessions, Passport, routers and error pages
config/passport.js      how a login is checked, and how the user is saved in the session
db/pool.js              the database connection
db/queries.js           every SQL query the app uses
db/populatedb.js        creates the tables (npm run populate)
routes/                 which URL goes to which controller function
  authMiddleware.js     isAuth (must be logged in) and isAdmin (must be an admin)
controllers/            what happens for each page: validate, query the database, render
views/                  EJS templates (partials/ holds the shared header, nav and error list)
public/styles.css       the styling
```

## Database

```
users     id, first_name, last_name, username (unique email), password_hash,
          is_member (default false), is_admin (default false)
messages  id, title, text, created_at, user_id → users.id (deleted with its user)
session   login sessions (used by connect-pg-simple)
```
