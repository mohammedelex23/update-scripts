const updateForm = document.getElementById("updateForm");
const updateBtn = document.getElementById("updateBtn");

updateForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  updateBtn.setAttribute("disabled", "true");
  updateBtn.style.backgroundColor = "gray";
  updateBtn.style.cursor = "not-allowed";

  try {
    // Suppose the current URL is: https://example.com/search?term=routeros&limit=10

    const params = new URLSearchParams(window.location.search);

    const ip = params.get("host"); // "routeros"
    const username = params.get("user"); // "10"
    const password = params.get("password"); // "10"

    let res = await fetch(
      `http://localhost:3000/main/updateScripts?ip=${ip}&username=${username}&password=${password}`,
      {
        method: "get",
      },
    );

    return res.ok;
  } catch (error) {
    console.log(error);

    return false;
  }
});

const realWeek = document.getElementById("realWeek");
const realMonth = document.getElementById("realMonth");

realWeek.addEventListener("click", async function (e) {
  console.log("real week");
  realWeek.setAttribute("disabled", "true");
  realWeek.style.backgroundColor = "gray";
  realWeek.style.cursor = "not-allowed";
  try {
    // Suppose the current URL is: https://example.com/search?term=routeros&limit=10

    const params = new URLSearchParams(window.location.search);

    const ip = params.get("host"); // "routeros"
    const username = params.get("user"); // "10"
    const password = params.get("password"); // "10"

    let res = await fetch(
      `http://localhost:3000/main/updateRealWeek?ip=${ip}&username=${username}&password=${password}`,
      {
        method: "get",
      },
    );

    return res.ok;
  } catch (error) {
    console.log(error);

    return false;
  }
});
realMonth.addEventListener("click", async function (e) {
  console.log("real month");
  realMonth.setAttribute("disabled", "true");
  realMonth.style.backgroundColor = "gray";
  realMonth.style.cursor = "not-allowed";
  try {
    // Suppose the current URL is: https://example.com/search?term=routeros&limit=10

    const params = new URLSearchParams(window.location.search);

    const ip = params.get("host"); // "routeros"
    const username = params.get("user"); // "10"
    const password = params.get("password"); // "10"

    let res = await fetch(
      `http://localhost:3000/main/updateRealMonth?ip=${ip}&username=${username}&password=${password}`,
      {
        method: "get",
      },
    );

    return res.ok;
  } catch (error) {
    console.log(error);

    return false;
  }
});


const updatestats = document.getElementById("updatestats");
updatestats.addEventListener("click", async function (e) {
  console.log("updatestats");
  updatestats.setAttribute("disabled", "true");
  updatestats.style.backgroundColor = "gray";
  updatestats.style.cursor = "not-allowed";
  try {
    // Suppose the current URL is: https://example.com/search?term=routeros&limit=10

    const params = new URLSearchParams(window.location.search);

    const ip = params.get("host"); // "routeros"
    const username = params.get("user"); // "10"
    const password = params.get("password"); // "10"

    let res = await fetch(
      `http://localhost:3000/main/updatestats?ip=${ip}&username=${username}&password=${password}`,
      {
        method: "get",
      },
    );

    return res.ok;
  } catch (error) {
    console.log(error);

    return false;
  }
});
