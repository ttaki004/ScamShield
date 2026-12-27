// Functions that run between the request and the response.
const db = require("./database");
const {
  CHANNELS,
  RED_FLAGS,
  MIN_MESSAGE_LENGTH,
  MAX_MESSAGE_LENGTH,
  MIN_USERNAME_LENGTH,
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
} = require("./constants");

const FOURTEEN_HOURS = 14 * 60 * 60 * 1000;

function requestLogger(req, res, next) {
  console.log(new Date().toISOString(), req.method, req.path);
  next();
}

// The :id in the URL is text. It must be a whole number above zero.
function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "The id must be a positive number." });
  }
  req.id = id;
  next();
}

// Runs before every route. A visitor who is not logged in has req.user = null.
// The browser sends the header "Authorization: Bearer <token>".
function findUser(req, res, next) {
  const header = req.headers.authorization ?? "";
  req.token = header.replace("Bearer ", "");
  req.user = db.getUserByToken(req.token);
  next();
}

// Attach this to routes that need a login.
function authenticateUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Log in to continue." });
  }
  next();
}

// Loads the report once, so the next functions can rely on it existing.
function findReport(req, res, next) {
  const report = db.getReport(req.id, req.user);
  if (!report) {
    return res.status(404).json({ error: "This report does not exist." });
  }
  req.report = report;
  next();
}

// Other users get 404, so they do not learn that these addresses exist.
function checkAdmin(req, res, next) {
  if (!req.user || !req.user.isAdmin) {
    return notFound(req, res);
  }
  next();
}

// A report can be changed by its author and by an admin.
// 401 means "who are you?", 403 means "I know you, but this is not yours".
function checkPermission(req, res, next) {
  if (!req.report.isMine && !req.user.isAdmin) {
    return res
      .status(403)
      .json({ error: "Only the person who sent this report can change it." });
  }
  next();
}

// Returns an error message, or "" when the username is fine.
// \w is a letter, a digit or an underscore.
function checkUsername(username) {
  if (typeof username !== "string" || !/^\w+$/.test(username)) {
    return "Use only letters a-z, digits and _ in the username.";
  }
  if (
    username.length < MIN_USERNAME_LENGTH ||
    username.length > MAX_USERNAME_LENGTH
  ) {
    return `The username needs ${MIN_USERNAME_LENGTH} to ${MAX_USERNAME_LENGTH} characters.`;
  }
  return "";
}

function checkPassword(password) {
  if (
    typeof password !== "string" ||
    password.length < MIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return `The password needs ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`;
  }
  return "";
}

// Used for a new account.
function validateAccount(req, res, next) {
  const { username, password } = req.body ?? {};
  const error = checkUsername(username) || checkPassword(password);
  if (error) {
    return res.status(400).json({ error });
  }
  next();
}

// True for a real calendar date written as yyyy-mm-dd that is not in the future.
function isValidDate(value) {
  const date = new Date(value);
  if (typeof value !== "string" || isNaN(date.getTime())) {
    return false;
  }
  // "2026-02-31" is moved to March by Date, so compare it with the original.
  if (date.toISOString().split("T")[0] !== value) {
    return false;
  }
  // Some time zones are up to 14 hours ahead of the server's UTC time.
  return date.getTime() <= Date.now() + FOURTEEN_HOURS;
}

function isValidFlagList(value) {
  return (
    Array.isArray(value) &&
    value.filter((flag) => RED_FLAGS.indexOf(flag) === -1).length === 0
  );
}

// The browser validates too, but only this check is guaranteed to run.
function validateReport(req, res, next) {
  const { scamId, channel, message, receivedOn, redFlags } = req.body ?? {};
  const text = typeof message === "string" ? message.trim() : "";
  let error = "";

  if (scamId !== null && !(Number.isInteger(scamId) && db.getScam(scamId))) {
    error = "Choose a scam type from the list.";
  } else if (CHANNELS.indexOf(channel) === -1) {
    error = "Choose how the message reached you.";
  } else if (text.length < MIN_MESSAGE_LENGTH) {
    error = `The message needs at least ${MIN_MESSAGE_LENGTH} characters.`;
  } else if (text.length > MAX_MESSAGE_LENGTH) {
    error = `The message can have at most ${MAX_MESSAGE_LENGTH} characters.`;
  } else if (!isValidDate(receivedOn)) {
    error = "Enter a real date that is not in the future.";
  } else if (!isValidFlagList(redFlags)) {
    error = "Choose red flags from the list.";
  }

  if (error) {
    return res.status(400).json({ error });
  }
  // Only these checked fields reach the database.
  req.input = { scamId, channel, message: text, receivedOn, redFlags };
  next();
}

function notFound(req, res) {
  res.status(404).json({ error: "This address does not exist." });
}

// Express recognizes an error handler by its four parameters.
function errorHandler(err, req, res, next) {
  // express.json() sets status 400 when the body is not valid JSON.
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: "The request is not valid." });
  }
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong on the server." });
}

module.exports = {
  requestLogger,
  findUser,
  authenticateUser,
  validateId,
  findReport,
  checkAdmin,
  checkPermission,
  checkUsername,
  checkPassword,
  validateAccount,
  validateReport,
  notFound,
  errorHandler,
};
