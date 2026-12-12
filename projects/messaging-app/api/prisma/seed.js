// Creates 3 demo users and a few messages between them.
// Run with: npm run seed. All demo users have the password "password123".
// Safe to run again: it does nothing if the demo users already exist.
require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const prisma = require('../db/prisma');

const DEMO_PASSWORD = 'password123';

async function main() {
  if (await prisma.user.findUnique({ where: { username: 'ana' } })) {
    console.log('Demo users already exist. Nothing to do.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const ana = await prisma.user.create({
    data: { username: 'ana', displayName: 'Ana Reyes', bio: 'Frontend dev. Coffee first.', avatarColor: '#be123c', passwordHash },
  });
  const ben = await prisma.user.create({
    data: { username: 'ben', displayName: 'Ben Cruz', bio: 'Learning Node.js one bug at a time.', avatarColor: '#0f766e', passwordHash },
  });
  const cara = await prisma.user.create({
    data: { username: 'cara', displayName: 'Cara Lim', bio: '', avatarColor: '#7e22ce', passwordHash },
  });

  // Spread the messages a few minutes apart so they sort in a natural order
  const start = Date.now() - 1000 * 60 * 60;
  const chat = [
    [ana, ben, 'Hey Ben! Did you finish the API?'],
    [ben, ana, 'Almost. The login works, now doing the messages.'],
    [ana, ben, 'Nice. Want me to test it when it’s done?'],
    [ben, ana, 'Yes please! I’ll send you the link tonight.'],
    [cara, ana, 'Ana, are we still on for Saturday?'],
    [ana, cara, 'Yes! 10am at the library.'],
  ];
  for (const [index, [from, to, body]] of chat.entries()) {
    await prisma.message.create({
      data: { body, senderId: from.id, recipientId: to.id, createdAt: new Date(start + index * 1000 * 60 * 5) },
    });
  }

  console.log(`Created users ana, ben and cara (password "${DEMO_PASSWORD}") and ${chat.length} messages.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
