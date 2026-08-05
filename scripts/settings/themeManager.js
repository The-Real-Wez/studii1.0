


function applyTheme(theme) {
  // theme should be "light" or "dark"
  document.documentElement.setAttribute("data-theme", theme);
  saveData("studi_theme", theme);
}

function getSavedTheme() {
  // If nothing saved yet, use light
  return loadData("studi_theme", "light");//utilities line 15
}

function toggleTheme() {
  var current = document.documentElement.getAttribute("data-theme");

  if (current === "dark") {
    applyTheme("light");
  } else {
    applyTheme("dark");
  }
}

function setupTheme() {
  // 1. Apply saved theme when page loads
  var saved = getSavedTheme();
  applyTheme(saved);

  // 2. Listen for click on the theme button (settings page)
  var button = document.getElementById("theme-toggle-button");

  if (button) {
    button.addEventListener("click", function () {
      toggleTheme();
    });
  }
}