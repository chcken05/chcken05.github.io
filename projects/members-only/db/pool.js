const { Pool } = require('pg');

// One shared pool of database connections for the whole app.
module.exports = new Pool({
  connectionString: process.env.DATABASE_URL,
});
