# Chatterbox: Messaging App

Sign up, set up a profile, find people and send them private messages. New messages show up within a few seconds without refreshing the page.

Built for the [Messaging App project](https://www.theodinproject.com/lessons/nodejs-messaging-app) in The Odin Project's Node.js course.

![A chat between Ana and Ben, with the list of chats on the left](../../public/images/messaging-app.png)

## Features

- **Sign up / log in / log out.**
  - The username can only be 3–20 letters, numbers or `_`, the password needs 8+ characters, and "confirm password" must match.
  - Passwords are **hashed with bcrypt**.
  - Logging in gives you a **JWT**. The browser keeps it in `localStorage` and sends it with every request.
- **Chats:**
  - On desktop, your chats are on the left (newest first, with the last message) and the open chat is on the right. On a phone you see one at a time.
  - Your messages are on the right, theirs on the left, with the time under each one.
- **New messages without refreshing (polling).**
  - The open chat asks the API "anything newer than message #N?" every **3 seconds**, and the chat list refreshes every **5 seconds**.
  - Checking pauses while the tab is in the background.
  - If the server can't be reached, a small "Trying again…" note shows until it's back.
- **New chat:** search people by name or username, then start a chat.
- **Profiles:**
  - Anyone's profile shows their name, @username, bio and join date, with a **Message** button.
  - On your own profile you can **edit your display name, bio and avatar color**.
  - Avatars are a colored circle with your initials.

## Tech

- **API:** Node.js · Express · PostgreSQL · Prisma ORM · jsonwebtoken (JWT) · bcryptjs · express-validator · cors
- **Client:** React · Vite · React Router · plain CSS

## How new messages show up (polling)

A REST API only answers when it's asked; it can't push a message to the other person. So the open chat keeps asking:

```
open chat     GET /messages/ben              → the last 100 messages (newest id: 42)
every 3s      GET /messages/ben?after=42     → []            nothing new
              GET /messages/ben?after=42     → [#43, #44]    add them, newest id is now 44
```

The answer is usually an empty list, so each check is cheap. A message you send also comes back in the next check, so the client skips any message id it already has. A real-time version would use WebSockets (e.g. Socket.IO), but this project doesn't need it.

## API routes

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/auth/signup` | `{ username, displayName, password, confirmPassword }` → `{ token, user }` |
| POST | `/auth/login` | `{ username, password }` → `{ token, user }` |
| GET 🔒 | `/users/me` | your profile |
| PUT 🔒 | `/users/me` | `{ displayName, bio, avatarColor }` |
| GET 🔒 | `/users?search=ana` | find people (up to 20, never yourself) |
| GET 🔒 | `/users/:username` | someone's profile |
| GET 🔒 | `/conversations` | everyone you've talked to + the last message, newest first |
| GET 🔒 | `/messages/:username` | the chat with one person (`?after=<id>` for only newer messages) |
| POST 🔒 | `/messages/:username` | send `{ body }` (1–2000 characters) |

🔒 = needs the header `Authorization: Bearer <token>`. Errors always look like `{ "errors": [{ "msg": "..." }] }`. The password hash is never sent.

## Run it locally

You need Node.js 20+ and PostgreSQL running. Use two terminals.

```bash
# 1. The API: http://localhost:3001
cd projects/messaging-app/api
npm install                  # also generates the Prisma client
createdb messaging_app
cp .env.example .env         # then edit .env: your Linux username in DATABASE_URL, and JWT_SECRET
npx prisma migrate dev       # create the tables
npm run seed                 # demo users ana, ben and cara (password: password123) and a few messages
npm run dev

# 2. The client: http://localhost:5176
cd projects/messaging-app/client
npm install
cp .env.example .env
npm run dev
```

To try messaging yourself, log in as `ana` in one browser and as `ben` in a private window.

The API uses port 3001 and the client 5176, so they can run next to the Blog Platform (3000, 5174, 5175) and the portfolio (5173). If you change the client's port, update `CLIENT_ORIGIN` in `api/.env` too, or the browser will block the requests (CORS).

## Folder structure

```
api/
  app.js                    sets up Express, CORS, JSON, the routers and error responses
  prisma/schema.prisma      the database tables (User, Message)
  prisma/seed.js            demo users and messages (npm run seed)
  avatarColors.js           the avatar colors the API accepts
  routes/requireAuth.js     checks the JWT on every route except sign up and log in
  controllers/
    authController.js       sign up and log in
    userController.js       profiles and user search
    messageController.js    chat list, one chat (with ?after= polling) and sending
    publicUser.js           which user fields are safe to send

client/src/
  api.js                    every call to the API in one place (adds the token)
  pages/ChatsLayout.jsx     chat list on the left + polls for new chats
  pages/ChatView.jsx        one chat + polls for new messages + send box
  pages/NewChatPage.jsx     search people
  pages/ProfilePage.jsx, EditProfilePage.jsx
  components/Avatar.jsx     the colored initials circle
  index.css                 the styling (including the phone layout)
```

## Database

```
User     id, username (unique), displayName, bio, avatarColor, passwordHash, createdAt
Message  id, body, createdAt, senderId → User, recipientId → User
```

A "conversation" isn't its own table. It's every message where you and the other person are the sender and recipient (either way round).
