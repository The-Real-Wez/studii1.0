document.addEventListener("DOMContentLoaded", function () {
  // Start theme (light / dark)
  setupTheme();

  requireLogin();

  // Mobile sidebar open and close
  var menuButton = document.getElementById("mobile-menu-toggle");
  var sidebar = document.getElementById("app-sidebar");
  var overlay = document.getElementById("sidebar-overlay");

  if (menuButton && sidebar) {
    menuButton.addEventListener("click", function () {
      sidebar.classList.add("open");
      if (overlay) {
        overlay.classList.add("active");
      }
    });
  }

  if (overlay && sidebar) {
    overlay.addEventListener("click", function () {
      sidebar.classList.remove("open");
      overlay.classList.remove("active");
    });
  }
  // Log out button 
  var logoutButton = document.getElementById("logout-button");

  if (logoutButton) {
    logoutButton.addEventListener("click", function (event) {
      event.preventDefault();
      logoutUser();
      window.location.href = "login.html";
    });
  }
});

  