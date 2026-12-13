// Demo data: npm run seed
// Makes the guest account (used by the "Try it as a guest" button) and six
// made-up people with posts, photos, follows, likes and comments.
// Running it again deletes those accounts (and everything they made) and starts over.
require('dotenv').config({ quiet: true });
const zlib = require('node:zlib');
const bcrypt = require('bcryptjs');
const prisma = require('../db/prisma');

// ---------- a tiny PNG maker, so the photo posts are real images ----------
function png(width, height, paint) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // 8 bits per channel
  header[9] = 2; // RGB
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 3);
    for (let x = 0; x < width; x++) row.set(paint(x / width, y / height), 1 + x * 3);
    rows.push(row);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, Math.max(0, t))));

// A sunset over hills
const sunset = png(720, 480, (x, y) => {
  const hill1 = 0.72 + 0.06 * Math.sin(x * 7 + 1);
  const hill2 = 0.82 + 0.05 * Math.sin(x * 11 + 4);
  if (y > hill2) return [38, 34, 52];
  if (y > hill1) return [72, 52, 78];
  const sun = Math.hypot((x - 0.62) * 1.5, y - 0.6);
  if (sun < 0.09) return [255, 226, 150];
  const sky = mix([58, 64, 128], [246, 140, 96], y / 0.75);
  return mix([255, 196, 120], sky, sun / 0.35);
});

// A desk seen from above: a laptop, a mug and a notebook
const desk = png(720, 480, (x, y) => {
  const wood = [176 + 10 * Math.sin(y * 90 + x * 4), 128 + 8 * Math.sin(y * 90 + x * 4), 86];
  if (x > 0.18 && x < 0.62 && y > 0.22 && y < 0.78) {
    if (x > 0.21 && x < 0.59 && y > 0.25 && y < 0.6) return mix([40, 60, 90], [70, 110, 150], y);
    return [196, 200, 206];
  }
  if (Math.hypot((x - 0.8) * 1.5, y - 0.3) < 0.11) return Math.hypot((x - 0.8) * 1.5, y - 0.3) < 0.08 ? [92, 58, 36] : [232, 232, 226];
  if (x > 0.68 && x < 0.9 && y > 0.5 && y < 0.86) return y > 0.53 && Math.floor(y * 60) % 3 === 0 ? [170, 190, 210] : [250, 248, 240];
  return wood.map(Math.round);
});

// ---------- people ----------
const PEOPLE = [
  { username: 'maya_r', displayName: 'Maya Reyes', bio: 'CS student. Coffee, code, cats.', avatarColor: '#7a2f3b' },
  { username: 'jonah', displayName: 'Jonah Park', bio: 'Learning React one bug at a time.', avatarColor: '#1f6f73' },
  { username: 'priya_dev', displayName: 'Priya Nair', bio: 'Backend and databases. Runs on tea.', avatarColor: '#6b3fa0' },
  { username: 'leo_m', displayName: 'Leo Martins', bio: 'Photos, long walks, and the occasional sunset.', avatarColor: '#a3461f' },
  { username: 'sam_k', displayName: 'Sam Kim', bio: 'Building a game engine nobody asked for.', avatarColor: '#5f6b3a' },
  { username: 'ana_t', displayName: 'Ana Torres', bio: 'Design student who also writes CSS.', avatarColor: '#8a3b6e' },
];

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);

async function main() {
  const usernames = ['guest', ...PEOPLE.map((p) => p.username)];
  // Their posts go with them (cascade); photos are separate rows, so remove those first
  const oldImages = await prisma.post.findMany({
    where: { author: { username: { in: usernames } }, imageId: { not: null } },
    select: { imageId: true },
  });
  await prisma.image.deleteMany({ where: { id: { in: oldImages.map((p) => p.imageId) } } });
  await prisma.user.deleteMany({ where: { username: { in: usernames } } });

  const passwordHash = await bcrypt.hash('password123', 10);
  const guest = await prisma.user.create({
    data: {
      username: 'guest',
      displayName: 'Guest',
      bio: 'Just looking around.',
      avatarColor: '#2b2b2e',
      isGuest: true,
      passwordHash: await bcrypt.hash(require('node:crypto').randomUUID(), 10), // nobody can log in with a password
    },
  });
  const u = { guest };
  for (const p of PEOPLE) u[p.username] = await prisma.user.create({ data: { ...p, passwordHash } });

  // Who follows whom. The guest follows four people, has asked to follow Sam,
  // and has two requests waiting (from Sam and Ana).
  const follows = [
    ['guest', 'maya_r'], ['guest', 'jonah'], ['guest', 'priya_dev'], ['guest', 'leo_m'],
    ['maya_r', 'guest'], ['jonah', 'guest'], ['leo_m', 'guest'],
    ['maya_r', 'jonah'], ['jonah', 'maya_r'], ['priya_dev', 'maya_r'], ['maya_r', 'priya_dev'],
    ['leo_m', 'maya_r'], ['sam_k', 'jonah'], ['ana_t', 'leo_m'], ['leo_m', 'ana_t'], ['jonah', 'priya_dev'],
  ];
  for (const [a, b] of follows) {
    await prisma.follow.create({ data: { followerId: u[a].id, followingId: u[b].id, status: 'ACCEPTED' } });
  }
  for (const [a, b] of [['sam_k', 'guest'], ['ana_t', 'guest'], ['guest', 'sam_k']]) {
    await prisma.follow.create({ data: { followerId: u[a].id, followingId: u[b].id } });
  }

  const post = async (who, text, hours, photo) =>
    prisma.post.create({
      data: {
        author: { connect: { id: u[who].id } },
        text,
        createdAt: hoursAgo(hours),
        ...(photo && { image: { create: { mimeType: 'image/png', size: photo.length, data: photo } } }),
      },
    });

  // Made oldest first, so ids go up with time (the feed is ordered by id)
  const p6 = await post('priya_dev', 'Index your foreign keys. That is the post.', 60);
  await post('guest', 'Hello! Just trying this out.', 50);
  await post('ana_t', 'Spent the morning picking a color palette and the afternoon checking its contrast. Accessibility is part of the design, not an extra.', 34);
  await post('sam_k', 'My game engine can now draw a square. A whole square.', 30);
  const p5 = await post('maya_r', 'New study corner. The plant is doing better than my code.', 28, desk);
  const p4 = await post('jonah', 'Today I learned useEffect runs twice in development with StrictMode. I spent an hour thinking my API was broken.', 20);
  const p3 = await post('priya_dev', 'Hot take: learn SQL before an ORM. You will understand what the ORM is doing for you, and when it is doing too much.', 9);
  const p2 = await post('maya_r', 'Finally got my recursive tree component working. The trick was the base case, it is always the base case.', 5);
  const p1 = await post('leo_m', 'Caught this from the rooftop after class. Worth the five flights of stairs.', 2, sunset);

  const likes = [
    [p1, ['maya_r', 'jonah', 'priya_dev', 'ana_t', 'guest']], [p2, ['jonah', 'priya_dev', 'leo_m']],
    [p3, ['maya_r', 'jonah']], [p4, ['maya_r', 'priya_dev', 'leo_m', 'sam_k']], [p5, ['leo_m', 'jonah', 'guest']], [p6, ['maya_r']],
  ];
  for (const [p, who] of likes) {
    for (const name of who) await prisma.like.create({ data: { postId: p.id, userId: u[name].id } });
  }

  const comments = [
    [p1, 'maya_r', 'This is beautiful. Which building?', 1.8],
    [p1, 'leo_m', 'The library! The door to the roof is open until 7.', 1.5],
    [p2, 'jonah', 'It is ALWAYS the base case.', 4.5],
    [p4, 'priya_dev', 'Classic. It is there to catch effects that do not clean up after themselves.', 19],
    [p4, 'jonah', 'Makes sense now. Added the cleanup and it is fine.', 18],
    [p5, 'leo_m', 'The plant is thriving.', 27],
  ];
  for (const [p, who, text, hours] of comments) {
    await prisma.comment.create({ data: { postId: p.id, authorId: u[who].id, text, createdAt: hoursAgo(hours) } });
  }

  console.log('Created the guest account and 6 people (password "password123"), with 9 posts.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
