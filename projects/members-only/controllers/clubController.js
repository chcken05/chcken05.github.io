const db = require('../db/queries');

function joinGet(req, res) {
  res.render('passcode', {
    title: 'Join the club',
    intro: 'Enter the secret passcode to become a member. Members can see who wrote each message and when.',
    action: '/join',
    errors: [],
  });
}

async function joinPost(req, res) {
  if (req.body.passcode !== process.env.MEMBER_PASSCODE) {
    return res.status(400).render('passcode', {
      title: 'Join the club',
      intro: 'Enter the secret passcode to become a member.',
      action: '/join',
      errors: [{ msg: 'Wrong passcode. Try again.' }],
    });
  }
  await db.makeMember(req.user.id);
  res.redirect('/');
}

function adminGet(req, res) {
  res.render('passcode', {
    title: 'Become an admin',
    intro: 'Enter the admin passcode. Admins can delete any message.',
    action: '/admin',
    errors: [],
  });
}

async function adminPost(req, res) {
  if (req.body.passcode !== process.env.ADMIN_PASSCODE) {
    return res.status(400).render('passcode', {
      title: 'Become an admin',
      intro: 'Enter the admin passcode.',
      action: '/admin',
      errors: [{ msg: 'Wrong passcode. Try again.' }],
    });
  }
  await db.makeAdmin(req.user.id);
  res.redirect('/');
}

module.exports = { joinGet, joinPost, adminGet, adminPost };
