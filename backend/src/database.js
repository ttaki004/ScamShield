// Opens the SQLite database, creates the tables and runs all SQL.
const Database = require("better-sqlite3");
const { hashPassword } = require("./passwords");
const { scams, questions, exampleReports } = require("./seed");

const SESSION_LENGTH = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

const db = new Database("./database.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS scams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    channel TEXT NOT NULL,
    summary TEXT NOT NULL,
    how_it_works TEXT NOT NULL,
    example TEXT NOT NULL
  );

  -- One scam has many tips. kind is 'warning' or 'protect'.
  CREATE TABLE IF NOT EXISTS scam_tips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scam_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    text TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT NOT NULL,
    message TEXT NOT NULL,
    is_scam INTEGER NOT NULL,
    explanation TEXT NOT NULL
  );

  -- The password itself is never stored, only its salt and hash.
  -- role is 'user' or 'admin'.
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    is_blocked INTEGER NOT NULL
  );

  -- One row for every browser that is logged in.
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );

  -- scam_id is empty when the person does not know the type.
  -- user_id is empty for the examples written by our team.
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    scam_id INTEGER,
    channel TEXT NOT NULL,
    message TEXT NOT NULL,
    received_on TEXT NOT NULL,
    red_flags TEXT NOT NULL,
    edited_by_admin INTEGER NOT NULL
  );

  -- Who pressed "I received this too" on which report.
  CREATE TABLE IF NOT EXISTS received (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    is_read INTEGER NOT NULL
  );
`);

// ---------- Scams ----------

// Column names use snake_case, the JSON API uses camelCase.
function toScam(row) {
  return {
    id: row.id,
    title: row.title,
    channel: row.channel,
    summary: row.summary,
    howItWorks: row.how_it_works,
    example: row.example,
  };
}

function getScams() {
  return db.prepare("SELECT * FROM scams").all().map(toScam);
}

function getScam(id) {
  const row = db.prepare("SELECT * FROM scams WHERE id = ?").get(id);
  return row ? toScam(row) : null;
}

function getScamWithTips(id) {
  const scam = getScam(id);
  if (!scam) {
    return null;
  }
  const tips = db.prepare("SELECT * FROM scam_tips WHERE scam_id = ?").all(id);
  const textsOfKind = (kind) =>
    tips.filter((tip) => tip.kind === kind).map((tip) => tip.text);

  scam.warningSigns = textsOfKind("warning");
  scam.protectionSteps = textsOfKind("protect");
  return scam;
}

// ---------- Quiz ----------

function getQuestions() {
  const rows = db.prepare("SELECT * FROM questions").all();
  return rows.map((row) => ({
    id: row.id,
    sender: row.sender,
    message: row.message,
    isScam: row.is_scam === 1, // SQLite stores true and false as 1 and 0
    explanation: row.explanation,
  }));
}

// ---------- Users and sessions ----------

// Leaves out the salt and the hash, so they never reach the browser.
function toUser(row) {
  return {
    id: row.id,
    username: row.username,
    isAdmin: row.role === "admin",
    isBlocked: row.is_blocked === 1,
  };
}

function getUsers() {
  return db.prepare("SELECT * FROM users").all().map(toUser);
}

function getUser(id) {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  return row ? toUser(row) : null;
}

// Returns the whole row, because the login needs the salt and the hash.
function getUserByName(username) {
  return db.prepare("SELECT * FROM users WHERE username = ?").get(username);
}

function addUser(username, password, role = "user") {
  const { salt, hash } = hashPassword(password);
  const stmt = db.prepare(
    "INSERT INTO users (username, salt, password_hash, role, is_blocked) VALUES (?, ?, ?, ?, 0)"
  );
  const result = stmt.run(username, salt, hash, role);
  return getUser(Number(result.lastInsertRowid));
}

function updateUser(id, username, isBlocked) {
  db.prepare("UPDATE users SET username = ?, is_blocked = ? WHERE id = ?").run(
    username,
    isBlocked ? 1 : 0,
    id
  );
}

function setPassword(id, password) {
  const { salt, hash } = hashPassword(password);
  db.prepare("UPDATE users SET salt = ?, password_hash = ? WHERE id = ?").run(
    salt,
    hash,
    id
  );
}

function makeAdmin(id) {
  db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(id);
}

// Removes the user and everything that belongs to them.
function deleteUser(id) {
  const reports = db.prepare("SELECT * FROM reports WHERE user_id = ?").all(id);
  reports.forEach((report) => deleteReport(report.id));
  db.prepare("DELETE FROM received WHERE user_id = ?").run(id);
  db.prepare("DELETE FROM notifications WHERE user_id = ?").run(id);
  deleteSessionsOfUser(id);
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

function addSession(token, userId) {
  // Remove old sessions, so the table does not grow forever.
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)"
  ).run(token, userId, Date.now() + SESSION_LENGTH);
}

// Returns the logged-in user, or null when the token is unknown or too old.
function getUserByToken(token) {
  const session = db
    .prepare("SELECT * FROM sessions WHERE token = ?")
    .get(token);
  if (!session || session.expires_at < Date.now()) {
    return null;
  }
  return getUser(session.user_id);
}

function deleteSession(token) {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

// Logs the user out in every browser.
function deleteSessionsOfUser(userId) {
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
}

// ---------- Notifications ----------

function addNotification(userId, text) {
  db.prepare(
    "INSERT INTO notifications (user_id, text, is_read) VALUES (?, ?, 0)"
  ).run(userId, text);
}

// Newest first
function getNotifications(userId) {
  const rows = db
    .prepare("SELECT * FROM notifications WHERE user_id = ?")
    .all(userId);
  return rows.reverse().map((row) => ({
    id: row.id,
    text: row.text,
    isRead: row.is_read === 1,
  }));
}

function markNotificationsRead(userId) {
  db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?").run(
    userId
  );
}

function notifyAdmins(text) {
  getUsers()
    .filter((user) => user.isAdmin)
    .forEach((admin) => addNotification(admin.id, text));
}

// ---------- Reports ----------

function getReceivedUserIds(reportId) {
  return db
    .prepare("SELECT * FROM received WHERE report_id = ?")
    .all(reportId)
    .map((row) => row.user_id);
}

// user is the person asking, or null for a visitor. The author's id and name
// are left out on purpose: reports are anonymous for everyone else.
function toReport(row, user) {
  const scam = row.scam_id === null ? null : getScam(row.scam_id);
  const receivedUserIds = getReceivedUserIds(row.id);
  return {
    id: row.id,
    scamId: row.scam_id,
    scamTitle: scam ? scam.title : "Not sure",
    channel: row.channel,
    message: row.message,
    receivedOn: row.received_on,
    redFlags: row.red_flags === "" ? [] : row.red_flags.split(", "),
    receivedCount: receivedUserIds.length + 1, // + 1 for the author
    isExample: row.user_id === null,
    isEditedByAdmin: row.edited_by_admin === 1,
    isMine: user !== null && row.user_id === user.id,
    isReceived: user !== null && receivedUserIds.indexOf(user.id) !== -1,
  };
}

function getReports(user) {
  const rows = db.prepare("SELECT * FROM reports").all();
  return rows.map((row) => toReport(row, user));
}

function getReport(id, user) {
  const row = db.prepare("SELECT * FROM reports WHERE id = ?").get(id);
  return row ? toReport(row, user) : null;
}

// Returns null for the examples, because they have no author.
function getAuthorId(reportId) {
  const row = db.prepare("SELECT * FROM reports WHERE id = ?").get(reportId);
  return row.user_id;
}

function addReport(input, userId) {
  const stmt = db.prepare(`
    INSERT INTO reports
      (user_id, scam_id, channel, message, received_on, red_flags,
       edited_by_admin)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `);
  const result = stmt.run(
    userId,
    input.scamId,
    input.channel,
    input.message,
    input.receivedOn,
    input.redFlags.join(", ")
  );
  return Number(result.lastInsertRowid);
}

function updateReport(id, input) {
  const stmt = db.prepare(`
    UPDATE reports
    SET scam_id = ?, channel = ?, message = ?, received_on = ?, red_flags = ?
    WHERE id = ?
  `);
  stmt.run(
    input.scamId,
    input.channel,
    input.message,
    input.receivedOn,
    input.redFlags.join(", "),
    id
  );
}

function markEditedByAdmin(id) {
  db.prepare("UPDATE reports SET edited_by_admin = 1 WHERE id = ?").run(id);
}

function addReceived(reportId, userId) {
  db.prepare("INSERT INTO received (report_id, user_id) VALUES (?, ?)").run(
    reportId,
    userId
  );
}

function deleteReport(id) {
  db.prepare("DELETE FROM received WHERE report_id = ?").run(id);
  db.prepare("DELETE FROM reports WHERE id = ?").run(id);
}

// ---------- First start: fill the empty database ----------

function seedDatabase() {
  const addScam = db.prepare(`
    INSERT INTO scams (title, channel, summary, how_it_works, example)
    VALUES (?, ?, ?, ?, ?)
  `);
  const addTip = db.prepare(
    "INSERT INTO scam_tips (scam_id, kind, text) VALUES (?, ?, ?)"
  );
  const addQuestion = db.prepare(`
    INSERT INTO questions (sender, message, is_scam, explanation)
    VALUES (?, ?, ?, ?)
  `);

  scams.forEach((scam) => {
    const result = addScam.run(
      scam.title,
      scam.channel,
      scam.summary,
      scam.howItWorks,
      scam.example
    );
    const scamId = result.lastInsertRowid;
    scam.warningSigns.forEach((text) => addTip.run(scamId, "warning", text));
    scam.protectionSteps.forEach((text) => addTip.run(scamId, "protect", text));
  });

  questions.forEach((question) => {
    addQuestion.run(
      question.sender,
      question.message,
      question.isScam ? 1 : 0,
      question.explanation
    );
  });

  exampleReports.forEach((report) => addReport(report, null));
}

if (getScams().length === 0) {
  seedDatabase();
}

module.exports = {
  getScams,
  getScam,
  getScamWithTips,
  getQuestions,
  getUsers,
  getUser,
  getUserByName,
  addUser,
  updateUser,
  setPassword,
  makeAdmin,
  deleteUser,
  addSession,
  getUserByToken,
  deleteSession,
  deleteSessionsOfUser,
  addNotification,
  getNotifications,
  markNotificationsRead,
  notifyAdmins,
  getReports,
  getReport,
  addReport,
  getAuthorId,
  updateReport,
  markEditedByAdmin,
  addReceived,
  deleteReport,
};
