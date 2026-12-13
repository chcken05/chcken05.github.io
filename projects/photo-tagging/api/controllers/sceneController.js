const prisma = require('../db/prisma');

// What the client may know about a scene: never where the characters are
const publicScene = {
  id: true,
  slug: true,
  title: true,
  imagePath: true,
  width: true,
  height: true,
  characters: { select: { id: true, name: true, hint: true, portraitPath: true }, orderBy: { id: 'asc' } },
};

// GET /scenes
async function listScenes(req, res) {
  const scenes = await prisma.scene.findMany({ select: publicScene, orderBy: { id: 'asc' } });
  res.json(scenes);
}

// GET /scenes/:slug
async function getScene(req, res) {
  const scene = await prisma.scene.findUnique({ where: { slug: req.params.slug }, select: publicScene });
  if (!scene) return res.status(404).json({ errors: [{ msg: 'Scene not found.' }] });
  res.json(scene);
}

// GET /scenes/:slug/scores  (the 10 fastest times)
async function getScores(req, res) {
  const scene = await prisma.scene.findUnique({ where: { slug: req.params.slug }, select: { id: true } });
  if (!scene) return res.status(404).json({ errors: [{ msg: 'Scene not found.' }] });
  const scores = await prisma.score.findMany({
    where: { game: { sceneId: scene.id } },
    orderBy: [{ timeMs: 'asc' }, { createdAt: 'asc' }],
    take: 10,
    select: { id: true, playerName: true, timeMs: true, createdAt: true },
  });
  res.json(scores);
}

module.exports = { listScenes, getScene, getScores };
