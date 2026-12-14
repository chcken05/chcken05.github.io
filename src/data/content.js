// All site text and links live here. Edit this file to change the content.
// A link whose URL is empty ('') or still a [PLACEHOLDER] is hidden automatically.

export const isLive = (url) =>
  typeof url === 'string' && url.trim() !== '' && !/^\[.*\]$/.test(url.trim())

export const person = {
  name: 'Michael Adrian Severino',
  shortName: 'Michael Severino',
  monogram: 'MS',
  email: 'michaeladrian.severino@gmail.com',
  github: 'https://github.com/chcken05',
  cv: { href: '/cv.pdf', fileName: 'Severino_Michael_CV.pdf' },
  location: 'Angeles City, Pampanga · Open to on-site, hybrid or remote',
}

export const nav = {
  links: [
    { label: 'Work', href: '#work' },
    { label: 'How I build', href: '#how' },
    { label: 'Skills', href: '#skills' },
    { label: 'Contact', href: '#contact' },
  ],
  cta: { label: 'Get in touch', href: '#contact' },
}

export const hero = {
  status: 'Available now for OJT / internship',
  headline: 'I build full-stack apps people actually use.',
  subtext:
    "Computer Science student at City College of Angeles. My team's thesis app, KOMYUT, helps students share rides to campus, and I build web apps from the screen people see to the database behind it.",
  primary: { label: 'See my work', href: '#work' },
  secondary: { label: 'Download CV' },
  stack: ['Full-stack', 'React', 'Node.js', 'Flutter', 'Firebase', 'PostgreSQL'],
}

export const work = {
  label: 'Work',
  heading: 'Selected work',
  allCode: { label: 'All code on GitHub ↗', href: 'https://github.com/chcken05' },
  featured: {
    label: 'Thesis project · City College of Angeles',
    title: 'KOMYUT',
    summary: 'A carpooling app that helps CCA students share rides to campus.',
    points: [
      'Pairs up students heading the same way and finds the fastest pickup route.',
      'Book jeepney seats, board with a QR code and pay with GCash.',
      'Live driver tracking, notifications and in-app chat.',
    ],
    tags: ['Flutter', 'Firebase', 'Mapbox', 'GCash', 'Live GPS'],
    codeUrl: 'https://github.com/chcken05',
    demoUrl: '',
    images: [
      {
        src: '/images/komyut-1.webp',
        alt: "KOMYUT ticket screen: the jeepney is boarding at the CCA pickup, a map shows it right there, and a button scans the jeepney's QR code.",
      },
      {
        src: '/images/komyut-2.webp',
        alt: "KOMYUT driver's ride in progress: the route on a map of Angeles City, the drop-off at Lakambini Street, the ₱52.00 fare, and End Ride and Cancel Ride buttons.",
      },
      {
        src: '/images/komyut-3.webp',
        alt: "KOMYUT live tracking: a passenger's trip on the map, arriving by 7:05 PM, with the tricycle driver's rating and the route from the CCA Main Gate.",
      },
    ],
  },
  subheading: 'Full-stack web apps',
  caption: 'Built through The Odin Project, a free, self-paced web development course',
  // A chip is hidden automatically when no shown project has its tag.
  filters: ['All', 'React', 'Node.js', 'PostgreSQL'],
  // A project shows only when `finished` is true and it has a codeUrl.
  // Flip `finished` to true to show a project again.
  projects: [
    {
      title: 'Blog Platform',
      finished: true,
      description:
        'A public blog for readers plus a private dashboard where authors write and publish.',
      tags: ['React', 'Node.js', 'PostgreSQL'],
      image: '/images/blog-platform.png',
      codeUrl: 'https://github.com/chcken05/chcken05.github.io/tree/main/projects/blog-platform',
      liveUrl: '',
    },
    {
      title: 'Chatterbox',
      finished: true,
      description: 'Sign up, set up a profile and send private messages in real time.',
      tags: ['React', 'Node.js', 'PostgreSQL'],
      image: '/images/messaging-app.png',
      codeUrl: 'https://github.com/chcken05/chcken05.github.io/tree/main/projects/messaging-app',
      liveUrl: '',
    },
    {
      title: 'Members Only',
      finished: true,
      description: 'A private message board with secure sign-up and login.',
      tags: ['Node.js', 'PostgreSQL'],
      image: '/images/members-only.png',
      codeUrl: 'https://github.com/chcken05/chcken05.github.io/tree/main/projects/members-only',
      liveUrl: '',
    },
    {
      title: 'File Uploader',
      finished: false,
      description: 'Google Drive-style storage: upload files, organize folders, share with a link.',
      tags: ['Node.js', 'PostgreSQL'],
      image: '/images/file-uploader.png',
      codeUrl: 'https://github.com/chcken05/chcken05.github.io/tree/main/projects/file-uploader',
      liveUrl: '',
    },
    {
      title: 'Lost at Central',
      finished: false,
      description: 'A photo tagging game: find three lost travellers in a crowded train station, against the clock.',
      tags: ['React', 'Node.js', 'PostgreSQL'],
      image: '/images/lost-at-central.png',
      codeUrl: 'https://github.com/chcken05/chcken05.github.io/tree/main/projects/photo-tagging',
      liveUrl: '',
    },
    {
      title: 'Stapled',
      finished: false,
      description: 'A small social network: post with photos, follow friends with requests, like and comment.',
      tags: ['React', 'Node.js', 'PostgreSQL'],
      image: '/images/stapled.png',
      codeUrl: 'https://github.com/chcken05/chcken05.github.io/tree/main/projects/odin-book',
      liveUrl: '',
    },
  ],
}

export const how = {
  label: 'How I build',
  heading: 'I build fast with AI, and I stay in charge.',
  intro:
    'AI writes a lot of my code. My job is knowing what to build, checking the work and making sure it holds up in the real world.',
  principles: [
    {
      title: 'Plan before code',
      text: 'I explain what a feature should do and approve the plan before any work starts.',
    },
    {
      title: 'Test in real life',
      text: 'KOMYUT was tested on real phones during real rides, not just on a laptop.',
    },
    {
      title: 'Fix the cause, not the symptom',
      text: 'When something breaks, I find out why before changing anything.',
    },
    {
      title: 'Ship in small steps',
      text: 'I release updates bit by bit, check each one and keep a backup ready.',
    },
  ],
  example: {
    label: 'Real example',
    text: "During KOMYUT's ride tests, maps sometimes stopped loading. I had the AI trace the cause first, then approved a fix that keeps routes working even when the online map service is slow.",
  },
  tools: 'AI tools I use: Claude · Claude Code',
}

export const skills = {
  label: 'Skills',
  heading: 'What I work with',
  groups: [
    {
      title: 'Front-end',
      explain: 'The part of a website people see and click.',
      items: ['React', 'Vite', 'JavaScript', 'HTML', 'CSS'],
    },
    {
      title: 'Back-end & databases',
      explain: 'The systems and data behind an app.',
      items: ['Node.js', 'Express', 'PostgreSQL', 'SQL', 'Prisma', 'REST APIs', 'Firebase'],
    },
    {
      title: 'Tools',
      explain: 'How I build, save and ship code.',
      items: ['Git', 'GitHub', 'GitHub Actions', 'VS Code', 'Linux', 'Claude Code'],
    },
  ],
  background: {
    heading: 'Background',
    rows: [
      {
        label: 'Education',
        title: 'BS Computer Science · City College of Angeles · Class of 2027',
      },
      {
        label: 'Experience',
        title: 'Consultant Data Analyst · Frames Sports AI',
        meta: 'Remote · 2025 – Present',
        text: 'Reviewing match footage and keeping sports data accurate.',
      },
      {
        label: 'Award',
        title: 'Best Team Collaboration · Cloudstaff AI Hackathon 2025',
      },
    ],
  },
}

export const contact = {
  label: 'Contact',
  heading: "Let's work together.",
  text: "I'm available now for an OJT or internship as a full-stack developer. Send me a message and I'll reply within a day.",
  success: "Thanks! I'll get back to you within a day.",
  // The failure message appends the email address from `person.email`.
  failure: 'Something went wrong. Email me directly at',
}
