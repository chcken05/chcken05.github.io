# Stapled: Odin-Book

A small social network, styled like a two-ink risograph zine. Post what you're up to (with a photo if you like), follow friends, and like and comment on their posts.

Built for the [Odin-Book project](https://www.theodinproject.com/lessons/node-path-nodejs-odin-book) in The Odin Project's Node.js course, the final project of the course.

![The Stapled feed: the blue-and-pink masthead, the box for writing a post, a suggestion of someone to follow, and a post with a photo of a sunset](../../public/images/stapled.png)

## Try it

Click **Try it as a guest** on the log in page. The guest account already follows a few people and has two follow requests waiting. You can also log in as any of the demo people (`maya_r`, `jonah`, `priya_dev`, `leo_m`, `sam_k`, `ana_t`) with the password `password123`, or make your own account.

## Features

- **Accounts.** Sign up with a name, username and password (hashed with bcrypt), log in, log out. Logins are JSON Web Tokens kept in the browser, so a refresh keeps you logged in.
- **Guest login.** One click into a shared demo account. Nobody can log in to it with a password, and its profile can't be edited.
- **Follow requests.** Following someone sends a request; they accept or decline it on their Requests page (the menu shows how many are waiting). You can take back a request or unfollow at any time.
- **Feed.** Your posts and the posts of people you follow, newest first, 10 at a time with a "Show older posts" button.
- **Posts with photos.** Write up to 1000 characters, add one photo (JPEG, PNG, WebP or GIF, up to 2 MB) with a preview before posting, or both. Delete your own posts.
- **Likes and comments.** Like a post (the heart fills in straight away), see the comments on its own page, add a comment, and delete your comments or comments on your posts.
- **People.** Everyone on Stapled, searchable by name or username, with a follow button. The feed suggests a few people you don't follow yet.
- **Profiles.** Name, username, bio, counts of posts, followers and following (each list is its own page), "Follows you", and their posts. Edit your own name, bio and avatar color.

## Tech

**API:** Node.js · Express 5 · PostgreSQL · Prisma ORM · JSON Web Tokens · bcryptjs · express-validator · multer · cors
**Client:** React 19 · React Router · Vite · plain CSS (Familjen Grotesk from Google Fonts)

## Where the photos are stored

Like the File Uploader, photos are saved in PostgreSQL (the `Image` table) instead of a cloud service, so the project runs with just a database. An image's id is a random uuid: `<img>` tags can't send a login token, so `GET /images/:id` doesn't need a login, and only someone who can see the post knows the id. Moving to cloud storage would only change `createPost` and `getImage` in `api/controllers/postController.js`.

## API routes

All routes except `/auth/*` and `/images/:id` need the header `Authorization: Bearer <token>`.

```
POST   /auth/signup | /auth/login | /auth/guest     → { token, user }
GET    /auth/me                                      the logged-in user

GET    /posts/feed?before=<id>                       your feed, 10 at a time → { posts, hasMore }
POST   /posts                                        multipart: text, image (optional)
GET    /posts/:id                                    a post with its comments
DELETE /posts/:id                                    your own post
POST   /posts/:id/like   DELETE /posts/:id/like      → { likeCount, likedByMe }
GET    /posts/:id/likes                              who liked it
POST   /posts/:id/comments                           { text }
DELETE /comments/:id                                 your comment, or one on your post
GET    /images/:id                                   a post's photo

GET    /users?q=                                     everyone else, with your follow status
PATCH  /users/me                                     { displayName, bio, avatarColor }
GET    /users/:username                              a profile, with counts and follow status both ways
GET    /users/:username/posts?before=<id>
GET    /users/:username/followers | /following
POST   /users/:username/follow                       ask to follow
DELETE /users/:username/follow                       unfollow, or take back a request

GET    /follow-requests                              people asking to follow you
POST   /follow-requests/:username/accept
DELETE /follow-requests/:username                    decline
```

## Run it locally

You need Node.js 20+ and PostgreSQL running.

```bash
# 1. The API: http://localhost:3004
cd projects/odin-book/api
npm install                    # also generates the Prisma client
createdb odin_book
cp .env.example .env           # then edit .env: set your Linux username and JWT_SECRET
npx prisma migrate deploy      # create the tables
npm run seed                   # the guest account and six demo people with posts
npm run dev

# 2. The client: http://localhost:5178 (in a second terminal)
cd projects/odin-book/client
npm install
npm run dev
```

`DATABASE_URL` in `.env.example` connects to a local PostgreSQL over its socket as your own Linux user (the Fedora default). If your setup uses a password, change it to `postgresql://USER:PASSWORD@localhost:5432/odin_book`.

Running `npm run seed` again resets the guest and demo accounts (and everything they posted) to the starting state. Accounts you made yourself are left alone.

## Folder structure

```
api/
  app.js                  sets up Express, CORS, routers and error responses
  db/prisma.js            the Prisma client
  lib/shape.js            which user and post fields are sent to the browser
  lib/errors.js           every error looks like { errors: [{ msg }] }
  routes/                 which URL goes to which controller function; requireAuth checks the token
  controllers/            auth; users and follows; posts, likes, comments and photos
  prisma/schema.prisma    the tables; migrations/ holds the SQL; seed.js the demo data
client/
  src/api.js              saving the login, and every call to the API
  src/App.jsx             the masthead, routes, and which pages need a login
  src/pages/              Feed, Post, People, Requests, Profile, Followers/Following, Edit profile, Log in, Sign up
  src/components/         PostCard, Composer, FollowButton, UserRow, Avatar, ...
  src/index.css           the styling
```

## Database

```
User     id, username (unique), displayName, passwordHash, bio, avatarColor, isGuest, createdAt
Follow   followerId → User, followingId → User, status (PENDING or ACCEPTED), createdAt
Post     id, authorId → User, text, imageId → Image (optional), createdAt
Image    id (uuid), mimeType, size, data (the photo)
Like     userId → User, postId → Post (one per person per post)
Comment  id, postId → Post, authorId → User, text, createdAt
```

Deleting a user deletes their posts, likes, comments and follows; deleting a post deletes its likes, comments and photo.
