const pool = require('./pool');

// ---------- Users ----------

async function getUserByUsername(username) {
  const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  return rows[0];
}

async function getUserById(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0];
}

async function createUser(firstName, lastName, username, passwordHash) {
  await pool.query(
    'INSERT INTO users (first_name, last_name, username, password_hash) VALUES ($1, $2, $3, $4)',
    [firstName, lastName, username, passwordHash],
  );
}

async function makeMember(userId) {
  await pool.query('UPDATE users SET is_member = true WHERE id = $1', [userId]);
}

// Admins are also members, so they can see authors too
async function makeAdmin(userId) {
  await pool.query('UPDATE users SET is_admin = true, is_member = true WHERE id = $1', [userId]);
}

// ---------- Messages ----------

// Newest first, with the author's name joined in from the users table
async function getAllMessages() {
  const { rows } = await pool.query(`
    SELECT messages.id, messages.title, messages.text, messages.created_at,
           users.first_name, users.last_name
    FROM messages
    JOIN users ON users.id = messages.user_id
    ORDER BY messages.created_at DESC
  `);
  return rows;
}

async function createMessage(title, text, userId) {
  await pool.query('INSERT INTO messages (title, text, user_id) VALUES ($1, $2, $3)', [
    title,
    text,
    userId,
  ]);
}

async function deleteMessage(id) {
  await pool.query('DELETE FROM messages WHERE id = $1', [id]);
}

module.exports = {
  getUserByUsername,
  getUserById,
  createUser,
  makeMember,
  makeAdmin,
  getAllMessages,
  createMessage,
  deleteMessage,
};
