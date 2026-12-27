// Endpoints: middleware checks the input, the handler calls the database
// and sends the response.
const express = require("express");
const db = require("./database");
const adminRoutes = require("./adminRoutes");
const { isPasswordCorrect, createToken } = require("./passwords");
const {
  authenticateUser,
  validateId,
  findReport,
  checkPermission,
  validateAccount,
  validateReport,
} = require("./middleware");

const router = express.Router();

// ---------- Scam library and quiz (read only) ----------

router.get("/scams", (req, res) => {
  res.json(db.getScams());
});

router.get("/scams/:id", validateId, (req, res) => {
  const scam = db.getScamWithTips(req.id);
  if (!scam) {
    return res.status(404).json({ error: "This scam does not exist." });
  }
  res.json(scam);
});

router.get("/questions", (req, res) => {
  res.json(db.getQuestions());
});

// ---------- Accounts ----------

// Creates a session and sends the token that proves the login.
function sendNewSession(res, user) {
  const token = createToken();
  db.addSession(token, user.id);
  res
    .status(201)
    .json({ token, username: user.username, isAdmin: user.isAdmin });
}

// Create an account. The person is logged in right away.
router.post("/users", validateAccount, (req, res) => {
  // Ana and ana are the same person, so names are stored in lowercase.
  const username = req.body.username.toLowerCase();
  if (db.getUserByName(username)) {
    return res.status(400).json({ error: "This username is already taken." });
  }
  sendNewSession(res, db.addUser(username, req.body.password));
});

// Who am I? Used when the page is opened again.
router.get("/users/me", authenticateUser, (req, res) => {
  res.json({ username: req.user.username, isAdmin: req.user.isAdmin });
});

// Log in
router.post("/sessions", (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Enter a username and a password." });
  }
  const row = db.getUserByName(username.toLowerCase());
  // The same message in both cases, so it gives no hint which part was wrong.
  if (!row || !isPasswordCorrect(password, row.salt, row.password_hash)) {
    return res.status(401).json({ error: "Wrong username or password." });
  }
  const user = db.getUser(row.id);
  if (user.isBlocked) {
    return res.status(403).json({ error: "This account is blocked." });
  }
  sendNewSession(res, user);
});

// Log out
router.delete("/sessions", authenticateUser, (req, res) => {
  db.deleteSession(req.token);
  res.json({ username: req.user.username });
});

// ---------- Notifications ----------

router.get("/notifications", authenticateUser, (req, res) => {
  res.json(db.getNotifications(req.user.id));
});

// Marks all of them as read
router.patch("/notifications", authenticateUser, (req, res) => {
  db.markNotificationsRead(req.user.id);
  res.json(db.getNotifications(req.user.id));
});

// ---------- Admin ----------

router.use("/admin", adminRoutes);

// ---------- Community reports ----------

// The examples have no author, so there is nobody to notify.
function notifyAuthor(req, text) {
  const authorId = db.getAuthorId(req.id);
  if (authorId !== null) {
    db.addNotification(authorId, `${text}: ${req.report.scamTitle}.`);
  }
}

// Everyone can read
router.get("/reports", (req, res) => {
  res.json(db.getReports(req.user));
});

router.get("/reports/:id", validateId, findReport, (req, res) => {
  res.json(req.report);
});

// Every route after this line needs a login
router.use("/reports", authenticateUser);

router.post("/reports", validateReport, (req, res) => {
  const id = db.addReport(req.input, req.user.id);
  const report = db.getReport(id, req.user);
  db.notifyAdmins(`New report: ${report.scamTitle}.`);
  res.status(201).json(report);
});

router.put(
  "/reports/:id",
  validateId,
  findReport,
  checkPermission,
  validateReport,
  (req, res) => {
    db.updateReport(req.id, req.input);
    if (!req.report.isMine) {
      db.markEditedByAdmin(req.id);
      notifyAuthor(req, "An admin edited your report");
    }
    res.json(db.getReport(req.id, req.user));
  }
);

// "I received this too" counts every user once, and never the author.
router.patch("/reports/:id/received", validateId, findReport, (req, res) => {
  if (!req.report.isMine && !req.report.isReceived) {
    db.addReceived(req.id, req.user.id);
    notifyAuthor(req, "Someone else received the message you reported");
  }
  res.json(db.getReport(req.id, req.user));
});

router.delete(
  "/reports/:id",
  validateId,
  findReport,
  checkPermission,
  (req, res) => {
    if (!req.report.isMine) {
      notifyAuthor(req, "An admin deleted your report");
    }
    db.deleteReport(req.id);
    res.json({ id: req.id });
  }
);

module.exports = router;
