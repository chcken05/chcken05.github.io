// The biggest number a PostgreSQL "integer" column can hold
const MAX_ID = 2147483647;

// Route params like :postId arrive as text. If one isn't a valid id,
// answer 404 straight away instead of sending a bad id to the database.
function checkId(req, res, next, value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || id < 1 || id > MAX_ID) {
    return res.status(404).json({ errors: [{ msg: 'Not found' }] });
  }
  next();
}

module.exports = checkId;
