const express = require("express");

const app = express();
const PORT = 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.static("public/css"));
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

const loginRouter = require("./routes/login.route.js");
const mainRouter = require("./routes/main.route.js");

app.use("/login", loginRouter);
app.use("/main", mainRouter);

app.use(function (err, req, res, next) {
  console.log(err);
});

app.listen(PORT, function () {
  console.log("server is running on port", PORT);
});
