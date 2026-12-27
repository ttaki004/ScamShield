// Endpoints for managing users. Admins change reports through the normal
// report endpoints, because checkPermission lets them in.
const express = require("express");
const db = require("./database");
const {
  checkAdmin,
  validateId,
  checkUsername,
  checkPassword,
} = require("./middleware");

const router = express.Router();

// Every route in this file is only for admins
router.use(checkAdmin);

// Loads the user. Admins cannot lock themselves out by mistake.
function findOtherUser(req, res, next) {
  const user = db.getUser(req.id);
  if (!user) {
    return res.status(404).json({ error: "This user does not exist." });
  }
  if (user.id === req.user.id) {
    return res.status(400).json({ error: "You cannot change your own account." });
  }
  next();
}

router.get("/users", (req, res) => {
  res.json(db.getUsers());
});

// password is optional: an empty text keeps the old one.
router.put("/users/:id", validateId, findOtherUser, (req, res) => {
  const { username, isBlocked, password } = req.body ?? {};
  const error =
    checkUsername(username) || (password ? checkPassword(password) : "");
  if (error) {
    return res.status(400).json({ error });
  }
  const name = username.toLowerCase();
  const sameName = db.getUserByName(name);
  if (sameName && sameName.id !== req.id) {
    return res.status(400).json({ error: "This username is already taken." });
  }

  db.updateUser(req.id, name, isBlocked === true);
  if (password) {
    db.setPassword(req.id, password);
  }
  if (password || isBlocked === true) {
    db.deleteSessionsOfUser(req.id);
  }
  res.json(db.getUser(req.id));
});

router.delete("/users/:id", validateId, findOtherUser, (req, res) => {
  db.deleteUser(req.id);
  res.json({ id: req.id });
});

module.exports = router;
