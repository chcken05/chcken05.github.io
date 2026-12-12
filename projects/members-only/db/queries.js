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

module.exports = {
  getUserByUsername,
  getUserById,
  createUser,
  makeMember,
  makeAdmin,
};
