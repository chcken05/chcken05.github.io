// Run with: npx prisma db seed
// Creates a demo account (demo@example.com / password123) with a few folders and files.
require('dotenv').config({ quiet: true });
const zlib = require('node:zlib');
const bcrypt = require('bcryptjs');
const prisma = require('../db/prisma');

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'password123';

// A small one-color PNG, so the demo has a real image file
function solidPng(width, height, [r, g, b]) {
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
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array(width).fill([r, g, b]).flat())]);
  const pixels = zlib.deflateSync(Buffer.concat(Array(height).fill(row)));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', pixels),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// A one-page PDF with a line of text
function simplePdf(text) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    null, // the page contents, filled in below
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  const stream = `BT /F1 18 Tf 72 760 Td (${text}) Tj ET`;
  objects[3] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((obj, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

const text = (s) => Buffer.from(s);

async function main() {
  if (await prisma.user.findUnique({ where: { username: DEMO_EMAIL } })) {
    console.log('The demo account already exists. Nothing to do.');
    return;
  }
  const user = await prisma.user.create({
    data: { username: DEMO_EMAIL, passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10) },
  });
  const folder = (name, parentId = null) => prisma.folder.create({ data: { name, ownerId: user.id, parentId } });
  const file = (name, mimeType, data, folderId = null) =>
    prisma.file.create({ data: { name, mimeType, data, size: data.length, ownerId: user.id, folderId } });

  const school = await folder('School');
  const cs101 = await folder('CS 101', school.id);
  const thesis = await folder('Thesis');
  const photos = await folder('Photos');

  await file('Reading list.txt', 'text/plain', text('Clean Code\nThe Pragmatic Programmer\nEloquent JavaScript\n'));
  await file('Week 3 notes.txt', 'text/plain', text('Recursion: a function that calls itself.\nAlways write the base case first.\n'), cs101.id);
  await file('Syllabus.pdf', 'application/pdf', simplePdf('CS 101 Syllabus'), cs101.id);
  await file('Chapter 1 draft.pdf', 'application/pdf', simplePdf('Chapter 1: Introduction'), thesis.id);
  await file('Survey results.csv', 'text/csv', text('question,yes,no\nUses carpool,42,18\nWould pay with GCash,51,9\n'), thesis.id);
  await file('Interview recordings.zip', 'application/zip', text('PK demo archive'), thesis.id);
  await file('Campus sunset.png', 'image/png', solidPng(320, 200, [233, 140, 70]), photos.id);
  await file('Team photo.png', 'image/png', solidPng(320, 200, [70, 110, 160]), photos.id);

  console.log(`Created ${DEMO_EMAIL} (password "${DEMO_PASSWORD}") with 4 folders and 8 files.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
