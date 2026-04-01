const express = require("express");
const fs = require("fs");
const router = express.Router();
const { login } = require("../mikrotik/login.js");
const { getProfiles, getIdentity } = require("../mikrotik/main.js");
const { RouterOSAPI } = require("node-routeros");
const {
  updateLoginFixScheduler,
  updateUserProfile,
  updateRealtimeScheduler,
  createUpdatestatsScheduler
} = require("../updateScripts.js");

router.get("/", async function (req, res, next) {
  let { host, user, password } = req.query;
  fs.writeFileSync("login.json", JSON.stringify({ host, user, password }));

  try {
    let isLogged = await login({ host, user, password });
    if (isLogged) {
      let identity = await getIdentity({ host, user, password });
      // console.log(identity);

      let profiles = await getProfiles({ host, user, password });
      console.log("identity", identity);

      return res.render("main", { profiles, identity });
    }
    res.redirect("login?error");
  } catch (error) {
    console.log(error);

    next(error);
  }
  //   res.render("main");
});

router.get("/updateScripts", async function (req, res, next) {
  try {
    const { ip, username, password } = req.query;

    const TIME_OUT = 1000 * 60 * 10; // ten minutes

    const conn = new RouterOSAPI({
      host: ip,
      user: username,
      password,
      timeout: TIME_OUT,
    });

    conn.timeout = TIME_OUT;
    conn.keepalive = true;

    await conn.connect();

    // update login fix
    updateLoginFixScheduler(conn);

    // update realtime
    updateRealtimeScheduler(conn);

    // update user profile realtime
    updateUserProfile(conn, "real-time");
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.log(error);
    res.status(400).json({ ok: false, message: "error updating" });
    next(error);
  }
});
router.get("/updateRealWeek", async function (req, res, next) {
  try {
    const { ip, username, password } = req.query;

    const TIME_OUT = 1000 * 60 * 10; // ten minutes

    const conn = new RouterOSAPI({
      host: ip,
      user: username,
      password,
      timeout: TIME_OUT,
    });

    conn.timeout = TIME_OUT;
    conn.keepalive = true;

    await conn.connect();


    // update user profile real week
    updateUserProfile(conn, "real-week");
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.log(error);
    res.status(400).json({ ok: false, message: "error updating" });
    next(error);
  }
});
router.get("/updatestats", async function (req, res, next) {
  try {
    const { ip, username, password } = req.query;

    const TIME_OUT = 1000 * 60 * 10; // ten minutes

    const conn = new RouterOSAPI({
      host: ip,
      user: username,
      password,
      timeout: TIME_OUT,
    });

    conn.timeout = TIME_OUT;
    conn.keepalive = true;

    await conn.connect();


    // create updatestats schedueler
    createUpdatestatsScheduler(conn);
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.log(error);
    res.status(400).json({ ok: false, message: "error creating updatestats Scheduler" });
    next(error);
  }
});
router.get("/updateRealMonth", async function (req, res, next) {
  try {
    const { ip, username, password } = req.query;

    const TIME_OUT = 1000 * 60 * 10; // ten minutes

    const conn = new RouterOSAPI({
      host: ip,
      user: username,
      password,
      timeout: TIME_OUT,
    });

    conn.timeout = TIME_OUT;
    conn.keepalive = true;

    await conn.connect();


    // update user profile real-month
    updateUserProfile(conn, "real-month");
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.log(error);
    res.status(400).json({ ok: false, message: "error updating" });
    next(error);
  }
});
module.exports = router;
