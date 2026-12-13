# File Uploader

A small cloud drive. Make an account, sort files into folders, and share a folder with a link that stops working after a few days.

Built for the [File Uploader project](https://www.theodinproject.com/lessons/nodejs-file-uploader) in The Odin Project's Node.js course.

![My files in File Uploader: the sidebar with the top-level folders, the upload and new-folder box, and a table of folders and a file with sizes and dates](../../public/images/file-uploader.png)

## Features

- **Accounts.** Sign up, log in and log out. Passwords are hashed with bcrypt, and sessions are stored in the database, so you stay logged in after a server restart.
- **Folders.** Create, rename and delete folders, inside "My files" or inside other folders. Breadcrumbs show where you are. Deleting a folder deletes everything in it.
- **Files.** Upload one file at a time, up to 5 MB, into any folder. Each file has a page with its name, size, type and upload time, and buttons to download or delete it.
- **Share links (extra credit).** On a folder's page, create a link that works for 1, 7 or 30 days. Anyone with the link can open that folder and the folders inside it and download the files, without an account. They can't change anything, and nothing outside the shared folder can be reached through the link. You can stop sharing at any time; an expired link shows a "link expired" page.
- **Privacy.** Every folder, file and link is checked against the logged-in user. Someone else's ids get a "not found" page.
- **Clear errors.** A file that's too big or empty, a missing folder name or a wrong password shows a message on the same page.

## Tech

Node.js · Express 5 · EJS · PostgreSQL · Prisma ORM · Passport.js (`passport-local`) · express-session + `@quixo3/prisma-session-store` · multer · bcryptjs · express-validator

## Where the files are stored

The assignment suggests uploading files to a cloud service such as Cloudinary or Supabase Storage. To keep the project runnable with just a database, **the files are stored in PostgreSQL** (a `bytea` column, `File.data`), with a 5 MB limit per file. Listing pages never load that column; only downloads do.

Moving to cloud storage would only touch `controllers/fileController.js`: upload the buffer from multer to the service, save its URL in place of `data`, and redirect downloads to that URL.

## Run it locally

You need Node.js 20+ and PostgreSQL running.

```bash
cd projects/file-uploader
npm install                    # also generates the Prisma client

createdb file_uploader         # create the database
cp .env.example .env           # then edit .env: set your Linux username and SESSION_SECRET
npx prisma migrate deploy      # create the tables
npm run seed                   # optional: demo@example.com / password123 with some folders and files

npm run dev                    # http://localhost:3002 (restarts when you save a file)
```

`DATABASE_URL` in `.env.example` connects to a local PostgreSQL over its socket as your own Linux user (the Fedora default). If your setup uses a password, change it to `postgresql://USER:PASSWORD@localhost:5432/file_uploader`.

## Routes

```
GET  /sign-up, /log-in             forms            POST /sign-up, /log-in, /log-out
GET  /                             "My files"
GET  /folders/:id                  a folder         POST /folders (create), /folders/:id/rename, /folders/:id/delete
POST /files                        upload           GET  /files/:id (details), /files/:id/download
POST /files/:id/delete
POST /folders/:id/share            create a link    POST /share-links/:id/delete (stop sharing)
GET  /share/:token                 shared folder, no login needed
GET  /share/:token/folders/:id     a folder inside it
GET  /share/:token/files/:id/download
```

## Folder structure

```
app.js                  sets up Express, sessions, Passport, the sidebar folders, routers and error pages
config/passport.js      how a login is checked, and how the user is saved in the session
db/prisma.js            the Prisma client (file contents are left out of queries by default)
middleware/auth.js      requireLogin and loggedOutOnly
lib/format.js           file sizes, dates and file kinds for the views
routes/                 which URL goes to which controller function
controllers/            what happens for each page: check ownership, validate, query, render
prisma/schema.prisma    the tables; prisma/migrations/ holds the SQL; prisma/seed.js the demo data
views/                  EJS templates (partials/ holds the layout, icons and error list)
public/styles.css       the styling
```

## Database

```
User       id, username (unique email), passwordHash, createdAt
Folder     id, name, ownerId → User, parentId → Folder (null = top level), createdAt
File       id, name, size, mimeType, data (the file), ownerId → User, folderId → Folder (null = top level), createdAt
ShareLink  id (uuid, the secret part of the URL), folderId → Folder, expiresAt, createdAt
Session    login sessions (used by prisma-session-store)
```

Deleting a user deletes their folders and files; deleting a folder deletes the folders, files and links inside it.
