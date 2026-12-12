// The user fields that are safe to send to the browser. passwordHash is never sent.
const publicUserFields = {
  id: true,
  username: true,
  displayName: true,
  bio: true,
  avatarColor: true,
  createdAt: true,
};

module.exports = publicUserFields;
