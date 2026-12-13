const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');

function sendErrors(res, status, errors) {
  return res.status(status).json({ errors });
}

// What the client sees of a game: what has been found and, once done, the time
function gameState(game, characterCount) {
  const finished = Boolean(game.finishedAt);
  return {
    id: game.id,
    startedAt: game.startedAt,
    found: game.finds.map((f) => ({ characterId: f.characterId, x: f.x, y: f.y })),
    remaining: characterCount - game.finds.length,
    finished,
    timeMs: finished ? game.finishedAt - game.startedAt : null,
    scoreSaved: Boolean(game.score),
  };
}

async function loadGame(id) {
  return prisma.game.findUnique({
    where: { id },
    include: {
      finds: { orderBy: { foundAt: 'asc' } },
      score: { select: { id: true } },
      scene: { select: { _count: { select: { characters: true } } } },
    },
  });
}

const isUuid = (value) => /^[0-9a-f-]{36}$/i.test(value);

// POST /games  { sceneSlug }  -> the timer starts now, on the server
const startGame = [
  body('sceneSlug').isString().withMessage('sceneSlug is required.'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendErrors(res, 400, errors.array());
    const scene = await prisma.scene.findUnique({ where: { slug: req.body.sceneSlug } });
    if (!scene) return sendErrors(res, 404, [{ msg: 'Scene not found.' }]);
    const game = await prisma.game.create({ data: { sceneId: scene.id } });
    res.status(201).json({ id: game.id, startedAt: game.startedAt });
  },
];

// GET /games/:id  (to pick a game up again after a page refresh)
async function getGame(req, res) {
  if (!isUuid(req.params.id)) return sendErrors(res, 404, [{ msg: 'Game not found.' }]);
  const game = await loadGame(req.params.id);
  if (!game) return sendErrors(res, 404, [{ msg: 'Game not found.' }]);
  res.json(gameState(game, game.scene._count.characters));
}

// POST /games/:id/guesses  { characterId, x, y }  (x and y are fractions of the image, 0 to 1)
const makeGuess = [
  body('characterId').isInt({ min: 1 }).withMessage('Choose a character.').toInt(),
  body('x').isFloat({ min: 0, max: 1 }).withMessage('x must be between 0 and 1.').toFloat(),
  body('y').isFloat({ min: 0, max: 1 }).withMessage('y must be between 0 and 1.').toFloat(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendErrors(res, 400, errors.array());
    if (!isUuid(req.params.id)) return sendErrors(res, 404, [{ msg: 'Game not found.' }]);

    const game = await loadGame(req.params.id);
    if (!game) return sendErrors(res, 404, [{ msg: 'Game not found.' }]);
    if (game.finishedAt) return sendErrors(res, 409, [{ msg: 'This game is already finished.' }]);

    const { characterId, x, y } = req.body;
    const character = await prisma.character.findFirst({ where: { id: characterId, sceneId: game.sceneId } });
    if (!character) return sendErrors(res, 400, [{ msg: "That character isn't in this scene." }]);

    const total = game.scene._count.characters;
    const alreadyFound = game.finds.some((f) => f.characterId === characterId);
    const correct = x >= character.left && x <= character.right && y >= character.top && y <= character.bottom;

    if (!correct || alreadyFound) {
      return res.json({ correct, alreadyFound, character: { id: character.id, name: character.name }, game: gameState(game, total) });
    }

    // Save the find. If it was the last one, the clock stops now.
    await prisma.find.create({ data: { gameId: game.id, characterId, x, y } });
    if (game.finds.length + 1 === total) {
      await prisma.game.update({ where: { id: game.id }, data: { finishedAt: new Date() } });
    }
    const updated = await loadGame(game.id);
    res.json({ correct: true, alreadyFound: false, character: { id: character.id, name: character.name }, game: gameState(updated, total) });
  },
];

// POST /games/:id/score  { playerName }  (only for a finished game, once)
const saveScore = [
  body('playerName').trim().notEmpty().withMessage('Enter a name for the leaderboard.')
    .isLength({ max: 20 }).withMessage('Names can be up to 20 characters.'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendErrors(res, 400, errors.array());
    if (!isUuid(req.params.id)) return sendErrors(res, 404, [{ msg: 'Game not found.' }]);

    const game = await loadGame(req.params.id);
    if (!game) return sendErrors(res, 404, [{ msg: 'Game not found.' }]);
    if (!game.finishedAt) return sendErrors(res, 409, [{ msg: 'Find everyone before saving a score.' }]);
    if (game.score) return sendErrors(res, 409, [{ msg: 'This game already has a score.' }]);

    const timeMs = game.finishedAt - game.startedAt;
    const score = await prisma.score.create({
      data: { gameId: game.id, playerName: req.body.playerName, timeMs },
      select: { id: true, playerName: true, timeMs: true, createdAt: true },
    });
    // 1 = fastest. Ties go to whoever was first.
    const faster = await prisma.score.count({
      where: {
        game: { sceneId: game.sceneId },
        OR: [{ timeMs: { lt: timeMs } }, { timeMs, createdAt: { lt: score.createdAt } }],
      },
    });
    res.status(201).json({ ...score, rank: faster + 1 });
  },
];

module.exports = { startGame, getGame, makeGuess, saveScore };
