// Creates an admin. This is the only way to become one. Run it in "backend":
//   node src/createAdmin.js <username> <password>
// For a username that already exists, it sets the new password and the role.
const db = require("./database");
const { checkUsername, checkPassword } = require("./middleware");

// The first two values are the paths of Node.js and of this file.
const username = process.argv[2];
const password = process.argv[3];
const error = checkUsername(username) || checkPassword(password);

if (error) {
  console.error(error);
  console.error("Usage: node src/createAdmin.js <username> <password>");
} else {
  const name = username.toLowerCase();
  const row = db.getUserByName(name);
  if (row) {
    db.setPassword(row.id, password);
    db.makeAdmin(row.id);
  } else {
    db.addUser(name, password, "admin");
  }
  console.log(`${name} is now an admin.`);
}
