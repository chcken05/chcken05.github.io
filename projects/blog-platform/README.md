# Blog Platform

A blog in three parts: a **JSON API**, a **public site** where readers read posts and leave comments, and a **private dashboard** where the author writes, edits and publishes posts.

Built for the [Blog API project](https://www.theodinproject.com/lessons/node-path-nodejs-blog-api) in The Odin Project's Node.js course.

![The author dashboard: drafts and published posts with Edit and Publish/Unpublish buttons](../../public/images/blog-platform.png)

## Features

**Reader site** (`reader/`)
- List of published posts, newest first, with a short preview and the number of comments.
- Post page with the full text and its comments.
- Anyone can comment by typing a name. No account is needed.

**Author dashboard** (`dashboard/`)
- **Log in / log out.** Logging in gets a token (JWT) from the API. The dashboard keeps it in `localStorage` and sends it with every request.
- Every post, **drafts included**, with its status and number of comments.
- **Publish / unpublish** with one click.
- **Write, edit and delete** posts.
- **Edit or delete comments** (e.g. to remove spam).
- When the token expires, you're sent back to the login page.

**API** (`api/`)
- REST routes that send and receive JSON. Every input is validated.
- Author-only routes are protected by a `requireAuth` middleware that checks the JWT.
- Passwords are **hashed with bcrypt**.
- CORS only lets the two front-ends call the API.

## Tech

- **API:** Node.js · Express · PostgreSQL · Prisma ORM · jsonwebtoken (JWT) · bcryptjs · express-validator · cors
- **Front-ends:** React · Vite · React Router · plain CSS

## How the login works

```
1. Dashboard  → POST /auth/login { username, password }
2. API        checks the password with bcrypt, signs a JWT { id, username } that lasts 1 day
3. Dashboard  saves the token in localStorage
4. Dashboard  → GET /author/posts   with header  Authorization: Bearer <token>
5. API        requireAuth verifies the token's signature and expiry, then sets req.user
6. Log out    the dashboard deletes the token. (The API keeps nothing, so there's nothing to delete there.)
```

## API routes

| Who | Method | Path | What it does |
| --- | --- | --- | --- |
| Anyone | GET | `/posts` | published posts |
| Anyone | GET | `/posts/:postId` | one published post with its comments |
| Anyone | POST | `/posts/:postId/comments` | add a comment `{ name, body }` |
| Anyone | POST | `/auth/login` | `{ username, password }` → `{ token, user }` |
| Author 🔒 | GET | `/author/posts` | all of your posts, drafts included |
| Author 🔒 | GET | `/author/posts/:postId` | one of your posts with its comments |
| Author 🔒 | POST | `/posts` | new post `{ title, body, published }` |
| Author 🔒 | PUT | `/posts/:postId` | edit a post, or publish/unpublish it (`published: true/false`) |
| Author 🔒 | DELETE | `/posts/:postId` | delete a post and its comments |
| Author 🔒 | PUT | `/comments/:commentId` | edit a comment `{ name, body }` |
| Author 🔒 | DELETE | `/comments/:commentId` | delete a comment |

🔒 = needs the header `Authorization: Bearer <token>`. Errors always look like `{ "errors": [{ "msg": "..." }] }`.

Try it with curl:

```bash
curl localhost:3000/posts

TOKEN=$(curl -s -X POST localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"author","password":"YOUR_PASSWORD"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
curl localhost:3000/author/posts -H "Authorization: Bearer $TOKEN"
```

## Run it locally

You need Node.js 20+ and PostgreSQL running. Use three terminals.

```bash
# 1. The API: http://localhost:3000
cd projects/blog-platform/api
npm install                  # also generates the Prisma client
createdb blog_platform
cp .env.example .env         # then edit .env: your Linux username in DATABASE_URL, JWT_SECRET, the author's password
npm run migrate              # create the tables
npm run seed                 # create the author account and 3 sample posts
npm run dev

# 2. The reader site: http://localhost:5174
cd projects/blog-platform/reader
npm install
cp .env.example .env
npm run dev

# 3. The author dashboard: http://localhost:5175 (log in with AUTHOR_USERNAME / AUTHOR_PASSWORD)
cd projects/blog-platform/dashboard
npm install
cp .env.example .env
npm run dev
```

The front-ends use ports 5174 and 5175 because the portfolio site itself uses Vite's default port, 5173. If you change a port, update `CLIENT_ORIGINS` in `api/.env` too, or the browser will block the requests (CORS).

## Folder structure

```
api/
  app.js                 sets up Express, CORS, JSON, the routers and error responses
  prisma/schema.prisma   the database tables (User, Post, Comment)
  prisma/migrations/     the SQL Prisma made from the schema
  prisma/seed.js         creates the author and sample posts (npm run seed)
  prisma.config.js       tells the Prisma CLI where the schema and database are
  db/prisma.js           the shared Prisma client
  routes/                which URL goes to which controller function
    requireAuth.js       checks the JWT on author-only routes
    checkId.js           answers 404 for ids that aren't valid numbers
  controllers/           validate the input, talk to the database, send JSON

reader/src/  and  dashboard/src/
  api.js                 every call to the API in one place (the dashboard's adds the token)
  pages/                 one component per page
  components/            forms and smaller pieces
  index.css              the styling
```

## Database

```
User     id, username (unique), passwordHash, createdAt
Post     id, title, body, published (default false), publishedAt (set on first publish),
         createdAt, updatedAt, authorId → User
Comment  id, name, body, createdAt, postId → Post (deleted with its post)
```
