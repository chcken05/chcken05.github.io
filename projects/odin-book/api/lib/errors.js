// Small helpers so every error has the same shape: { errors: [{ msg }] }
const { validationResult } = require('express-validator');

function fail(res, status, msg) {
  return res.status(status).json({ errors: [{ msg }] });
}

// Sends the validation errors and returns true, or returns false if there are none
function sendValidationErrors(req, res) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return false;
  res.status(400).json({ errors: errors.array() });
  return true;
}

module.exports = { fail, sendValidationErrors };
