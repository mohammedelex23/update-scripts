const loginForm = document.getElementById("login");
const ip = document.getElementById("ip");
const username = document.getElementById("username");
const password = document.getElementById("password");

loginForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  let isValidip = isValidIp(ip.value);
  if (!isValidip) {
    // set error under ip field
    addErrorStyle("ip");
    return;
  }
  removeErrorStyle("ip");
  let success = await login();
  console.log(success);

  if (success) {
    showAuthError(false);

//    window.location.href = "/mikrotik/main";
  window.location.href = `/main?host=${ip.value}&user=${username.value}&password=${password.value}`;

} else {
    showAuthError(true);
  }
});

async function login() {
  const body = {
    ip: ip.value,
    username: username.value,
    password: password.value,
  };
  
  try {
    let res = await fetch(`http://localhost:3000/main?host=${ip.value}&user=${username.value}&password=${password.value}`, {
      method: "get",
    });

    return res.ok;
  } catch (error) {
    return false;
  }
}

function isValidIp(ip) {
  const strictIpv4Regex =
    /^(?:25[0-5]|2[0-4][0-9]|1?[0-9]{1,2})\.(?:25[0-5]|2[0-4][0-9]|1?[0-9]{1,2})\.(?:25[0-5]|2[0-4][0-9]|1?[0-9]{1,2})\.(?:25[0-5]|2[0-4][0-9]|1?[0-9]{1,2})$/;
  return strictIpv4Regex.test(ip);
}

function addErrorStyle(id) {
  let field = document.getElementById(id);
  field.style.border = "1px solid red";
  field.select();
  field.style.outline = "1px solid red";
  document.getElementById(`${id}-error-text`).style.display = "block";
}
function removeErrorStyle(id) {
  let field = document.getElementById(id);
  field.style.border = "1px solid gray";
  field.style.outline = "1px solid black";
  document.getElementById(`${id}-error-text`).style.display = "none";
}
function showAuthError(show) {
  document.getElementById("auth-error").style.display = show ? "block" : "none";
}
