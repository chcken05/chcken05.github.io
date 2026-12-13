# Lost at Central: Photo Tagging Game

Three travellers lost each other in a rush-hour crowd at Central Station. Find all three in the picture as fast as you can, then put your time on the board.

Built for the [Where's Waldo (A Photo Tagging App) project](https://www.theodinproject.com/lessons/nodejs-where-s-waldo-a-photo-tagging-app) in The Odin Project's Node.js course. The station, the crowd and the three travellers are all original, drawn in code for this project.

![Playing Lost at Central: the clock and the list of lost travellers on the left, and the station on the right, with Rina found and the "Who is this?" menu open](../../public/images/lost-at-central.png)

## How to play

1. Look at the notice: each lost traveller has a picture and a short description.
2. Click someone in the crowd. A ring marks the spot and a "Who is this?" menu opens.
3. Choose a name. If you're right, a green marker stays on them; if not, you're told and you keep looking.
4. When the last one is found, the clock stops. Enter a name to save your time to the board.

## Features

- **A real search.** About 300 people in the station. Some share one thing with a lost traveller (a yellow coat, a blue suitcase, white hair), but only the traveller matches the whole description.
- **Answers stay on the server.** The browser never learns where the travellers are. It sends the spot you clicked and the name you chose, and the API says whether that's right.
- **A time that can't be faked.** The server starts the clock when the game starts and stops it at the last correct find. The clock on screen is only for show; the saved time comes from the server, and each game can save one score.
- **Refresh-proof.** The game in progress is remembered for the browser tab, so reloading the page keeps your finds and your clock.
- **Leaderboard** of the 10 fastest times, drawn like a departures board. After saving, your row is highlighted and you're told your place.
- **Works on phones.** The picture scrolls inside its frame so people stay big enough to tap, the menu stays inside the visible part, and the clock sticks to the top while you search.

## Tech

**API:** Node.js · Express 5 · PostgreSQL · Prisma ORM · express-validator · cors
**Client:** React 19 · React Router · Vite · plain CSS (Overpass and Overpass Mono from Google Fonts)

## Where the characters are

The scene is an SVG drawn by `client/scripts/draw-scene.mjs` from a seeded random generator, so it comes out the same every time. The same script works out a box around each lost traveller, as fractions of the picture's width and height (0 = left or top edge, 1 = right or bottom), and writes them to `api/prisma/scenes/central.json`. The seed puts those boxes in the database.

Using fractions means a click can be checked no matter how big the picture is on screen: the client sends `x = clickX / pictureWidth` and `y = clickY / pictureHeight`, and the API checks whether that point is inside the box.

## API routes

```
GET  /scenes                      every scene, with its characters' names, hints and portraits (no positions)
GET  /scenes/:slug                one scene
GET  /scenes/:slug/scores         the 10 fastest times
POST /games                       { sceneSlug }               start a game: the clock starts now
GET  /games/:id                   what's been found so far (used after a page refresh)
POST /games/:id/guesses           { characterId, x, y }       is that character at that spot?
POST /games/:id/score             { playerName }              save the time of a finished game, once
```

## Run it locally

You need Node.js 20+ and PostgreSQL running.

```bash
# 1. The API: http://localhost:3003
cd projects/photo-tagging/api
npm install                    # also generates the Prisma client
createdb photo_tagging
cp .env.example .env           # then edit .env: set your Linux username
npx prisma migrate deploy      # create the tables
npm run seed                   # add the Central Station scene and where the travellers are
npm run dev

# 2. The client: http://localhost:5177 (in a second terminal)
cd projects/photo-tagging/client
npm install
npm run dev
```

`DATABASE_URL` in `.env.example` connects to a local PostgreSQL over its socket as your own Linux user (the Fedora default). If your setup uses a password, change it to `postgresql://USER:PASSWORD@localhost:5432/photo_tagging`.

The client calls the API at `http://localhost:3003`. To use another address, copy `client/.env.example` to `client/.env` and change `VITE_API_URL`.

To change the picture, edit `client/scripts/draw-scene.mjs`, run `npm run draw` in `client/`, then `npm run seed` in `api/`.

## Folder structure

```
api/
  app.js                    sets up Express, CORS, routers and error responses
  db/prisma.js              the Prisma client
  routes/                   which URL goes to which controller function
  controllers/              scenes and the leaderboard; games, guesses and saving a score
  prisma/schema.prisma      the tables; migrations/ holds the SQL
  prisma/seed.js            reads prisma/scenes/*.json into the database
client/
  scripts/draw-scene.mjs    draws the station and writes the travellers' positions
  public/scenes/            the drawn station and a portrait of each traveller
  src/api.js                every call to the API
  src/pages/                Home, Play, Leaderboard, NotFound
  src/components/           Scene (the picture, ring, menu and markers), Notice, Board
  src/index.css             the styling
```

## Database

```
Scene      id, slug (unique), title, imagePath, width, height
Character  id, sceneId → Scene, name, hint, portraitPath, left, top, right, bottom (the box, as fractions)
Game       id (uuid), sceneId → Scene, startedAt, finishedAt (empty until everyone is found)
Find       gameId → Game, characterId → Character, x, y, foundAt     (one per character per game)
Score      id, gameId → Game (unique: one score per game), playerName, timeMs, createdAt
```
