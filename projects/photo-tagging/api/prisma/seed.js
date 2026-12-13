// Adds the scenes and where each character is hidden: npm run seed
// The positions come from prisma/scenes/*.json, written by the client's
// scripts/draw-scene.mjs when it draws the picture. Running this again updates
// them and keeps the leaderboard.
require('dotenv').config({ quiet: true });
const fs = require('node:fs');
const path = require('node:path');
const prisma = require('../db/prisma');

async function main() {
  const dir = path.join(__dirname, 'scenes');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const { slug, title, imagePath, width, height } = data;
    const scene = await prisma.scene.upsert({
      where: { slug },
      update: { title, imagePath, width, height },
      create: { slug, title, imagePath, width, height },
    });

    for (const c of data.characters) {
      const fields = { name: c.name, hint: c.hint, portraitPath: c.portrait, left: c.left, top: c.top, right: c.right, bottom: c.bottom };
      const existing = await prisma.character.findFirst({ where: { sceneId: scene.id, name: c.name } });
      if (existing) await prisma.character.update({ where: { id: existing.id }, data: fields });
      else await prisma.character.create({ data: { ...fields, sceneId: scene.id } });
    }
    console.log(`Scene "${title}" with ${data.characters.length} characters.`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
