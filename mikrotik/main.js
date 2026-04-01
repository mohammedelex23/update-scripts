const RosApi = require("node-routeros").RouterOSAPI;

async function getProfiles({ host, user, password }) {
  let client = new RosApi({
    host,
    user,
    password,
  });
  client.keepalive = true;
  client.timeout = 1000; // timeout after 1000 msec

  const profiles = [];

  try {
    await client.connect();
    let res = await client.write(["/ip/hotspot/user/profile/print"]);

    res.forEach((profile) => {
      if (profile.name !== "default") {
        profiles.push(profile.name);
      }
    });

    client.close();
    return profiles;
  } catch (error) {
    throw error;
  }
}
async function getIdentity({ host, user, password }) {
  let client = new RosApi({
    host,
    user,
    password,
  });
  client.keepalive = true;
  client.timeout = 1000; // timeout after 1000 msec

  try {
    await client.connect();
    let res = await client.write(["/system/identity/print"]);

    client.close();
    return res[0].name;
  } catch (error) {
    throw error;
  }
}
async function getScheduelers(client) {
  try {
    // Check if scheduler already exists
    let schedulers = await conn.write([
      "/system/scheduler/print",
      "=.proplist=name",
    ]);

    schedulers = schedulers.map(item => item.name)
    return schedulers;
  } catch (error) {
    throw error;
  }
}

module.exports = { getIdentity, getProfiles, getScheduelers };


// updatestats
// async function updatestatsScheduler({ host, user, password }) {
//   let client = new RosApi({
//     host,
//     user,
//     password,
//   });
//   client.keepalive = true;
//   client.timeout = 1000; // timeout after 1000 msec



//   try {
//     await client.connect();
//     // Check if scheduler already exists
//     let schedulers = await client.write([
//       "/system/scheduler/print",
//       "=.proplist=name",
//     ]);
//     if (schedulers.includes("updatestats")) {
//       console.log("updatestats already exist");
//       client.close();

//     } else {
//       client.close();
//       return res[0].name;
//     }

//   } catch (error) {
//     throw error;
//   }
// }


/* 

 client
    .connect()
    .then(() => {
      client
        .write(["/ip/hotspot/user/profile/print"])
        .then((res) => {
          res.forEach((profile) => {
            if (profile.name !== "default") {
              profiles.push(profile.name);
            }
          });
        })
        .then(() => {
          client.close();
          return profiles;
        });
    })
    .catch((err) => conso