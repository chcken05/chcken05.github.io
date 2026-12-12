// Creates the author account (from .env) and a few sample posts.
// Run with: npm run seed. Safe to run again: it won't create a second author.
require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const prisma = require('../db/prisma');

async function main() {
  const username = process.env.AUTHOR_USERNAME;
  const password = process.env.AUTHOR_PASSWORD;
  if (!username || !password) {
    throw new Error('Set AUTHOR_USERNAME and AUTHOR_PASSWORD in .env first.');
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    console.log(`Author "${username}" already exists. Nothing to do.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const author = await prisma.user.create({ data: { username, passwordHash } });

  await prisma.post.create({
    data: {
      title: 'Hello, world',
      body: 'This is the first post on the blog.\n\nPosts are written in the author dashboard and only show up here once they are published.',
      published: true,
      publishedAt: new Date(),
      authorId: author.id,
      comments: {
        create: [{ name: 'Ana', body: 'Congrats on the new blog!' }],
      },
    },
  });

  await prisma.post.create({
    data: {
      title: 'Why I split the blog into three apps',
      body: 'The API only sends JSON. The reader site and the author dashboard are two separate React apps that ask the API for data.\n\nThat way either front-end can be replaced without touching the back-end.',
      published: true,
      publishedAt: new Date(),
      authorId: author.id,
    },
  });

  await prisma.post.create({
    data: {
      title: 'A draft nobody can see yet',
      body: 'This post is not published, so only the author can see it in the dashboard.',
      authorId: author.id,
    },
  });

  console.log(`Created author "${username}" and 3 sample posts.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
