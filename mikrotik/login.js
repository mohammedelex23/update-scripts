const RosApi = require("node-routeros").RouterOSAPI;

async function login({ host, user, password }) {
  let client = new RosApi({
    host,
    user,
    password,
  });
  client.keepalive = true;
  //   client.timeout = 1000; // timeout after 1000 msec
  try {
    let res = await client.connect();
    client.close();
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
}

module.exports = { login };
