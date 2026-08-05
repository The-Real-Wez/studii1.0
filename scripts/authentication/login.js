document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("login-form");

  if (!form) {
    return; // not on the login page
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = document.getElementById("login-email").value.trim();
    var password = document.getElementById("login-password").value;

    if (email === "" || password === "") {
      alert("Please enter email and password.");
      return;
    }

    var result = loginUser(email, password);

    if (result.ok === true) {
      // Go to the app
      window.location.href = "dashboard.html";
    } else {
      alert(result.message);
    }
  });
});