// Password hashing and login tokens, with the crypto module built into Node.js.
const crypto = require("crypto");

const HASH_LENGTH = 64;

function createHash(password, salt) {
  return crypto.scryptSync(password, salt, HASH_LENGTH).toString("hex");
}

// A hash cannot be turned back into the password. The random salt makes the
// hashes of two equal passwords different.
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return { salt, hash: createHash(password, salt) };
}

// Hashes the typed password the same way and compares the two hashes.
function isPasswordCorrect(password, salt, hash) {
  return createHash(password, salt) === hash;
}

// A long random text that nobody can guess.
function createToken() {
  return crypto.randomBytes(32).toString("hex");
}

module.exports = { hashPassword, isPasswordCorrect, createToken };
