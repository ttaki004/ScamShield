// Creates the Express app, registers middleware, mounts the routes and starts.
const express = require("express");
const routes = require("./routes");
const { requestLogger, findUser, notFound, errorHandler } = require("./middleware");

const PORT = 3001;
const app = express();

app.use(express.json());
app.use(requestLogger);
app.use(findUser);
app.use("/api", routes);

// These two come last: they only run when no route has sent a response.
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`ScamShield API running at http://localhost:${PORT}`);
});
