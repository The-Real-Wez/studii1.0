// scripts/schedule/scheduleManager.js

var SCHEDULE_KEY = "studi_schedules";

function loadSchedules() {
  var list = loadData(SCHEDULE_KEY, []);
  if (!Array.isArray(list)) return [];
  return list;
}

function saveSchedules(list) {
  saveData(SCHEDULE_KEY, list);
}

function addSchedule(title, subject, date, time, duration, city, notify) {
  var list = loadSchedules();
  var session = {
    id: makeId(),
    title: title,
    subject: subject,
    date: date,
    time: time,
    duration: duration,
    city: city,
    notify: notify
  };
  list.push(session);
  saveSchedules(list);
  return session;
}

function deleteSchedule(sessionId) {
  var list = loadSchedules();
  var newList = [];
  var i;
  for (i = 0; i < list.length; i++) {
    if (list[i].id !== sessionId) {
      newList.push(list[i]);
    }
  }
  saveSchedules(newList);
}

function cityLabel(city) {
  var map = {
    yaounde: "Yaoundé",
    douala: "Douala",
    bafoussam: "Bafoussam",
    bamenda: "Bamenda",
    garoua: "Garoua",
    maroua: "Maroua",
    ngaoundere: "Ngaoundéré",
    other: "Other"
  };
  return map[city] || city;
}

function renderSchedules() {
  var container = document.getElementById("schedule-list-container");
  if (!container) return;

  var list = loadSchedules();
  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = "<p class=\"text-muted\">No sessions yet. Schedule one above.</p>";
    return;
  }

  // Show loading text while weather loads
  container.innerHTML = "<p class=\"text-muted\">Loading light estimates…</p>";

  // Fetch light for every session, then draw
  var jobs = [];
  var i;
  for (i = 0; i < list.length; i++) {
    jobs.push(estimateLightFromWeather(list[i].date, list[i].time, list[i].city));
  }

  Promise.all(jobs).then(function (lights) {
    container.innerHTML = "";

    for (i = 0; i < list.length; i++) {
      var s = list[i];
      var light = lights[i];
      var badgeClass = lightBadgeClass(light);
      var tip = lightPrepTip(light);
      var notifyText = s.notify ? "Notification on" : "Notification off";

      var card = document.createElement("div");
      card.className = "schedule-card";
      if (light < 40) {
        card.className = "schedule-card schedule-card-warning";
      }

      card.innerHTML =
        "<div class=\"schedule-card-time\">" +
          "<div class=\"schedule-time\">" + s.time + "</div>" +
          "<div class=\"schedule-date text-xs text-muted\">" + s.date + "</div>" +
          "<div class=\"schedule-duration text-xs text-muted\">" + s.duration + " min</div>" +
        "</div>" +
        "<div class=\"schedule-card-content\">" +
          "<div class=\"schedule-title\">" + s.title + "</div>" +
          "<div class=\"schedule-meta\">" +
            "<span class=\"badge badge-primary\">" + (s.subject || "General") + "</span> " +
            "<span class=\"text-xs text-muted\">" + cityLabel(s.city) + "</span> " +
            "<span class=\"text-xs text-muted\">· " + notifyText + "</span>" +
          "</div>" +
          "<div class=\"schedule-light-row\">" +
            "<span class=\"light-badge " + badgeClass + "\">Light ~" + light + "%</span> " +
            "<span class=\"schedule-prep-tip text-xs\">" + tip + "</span>" +
          "</div>" +
        "</div>" +
        "<div class=\"schedule-card-actions\">" +
          "<button type=\"button\" class=\"btn btn-ghost btn-sm text-danger\" data-delete=\"" + s.id + "\">Delete</button>" +
        "</div>";

      container.appendChild(card);
    }

    var buttons = container.querySelectorAll("[data-delete]");
    for (i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        var id = event.target.getAttribute("data-delete");
        deleteSchedule(id);
        renderSchedules();
      });
    }
  });
}

function setupScheduleForm() {
  var form = document.getElementById("schedule-form");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var title = document.getElementById("schedule-title-input").value.trim();
    var subject = document.getElementById("schedule-subject-input").value.trim();
    var date = document.getElementById("schedule-date-input").value;
    var time = document.getElementById("schedule-time-input").value;
    var duration = document.getElementById("schedule-duration-input").value || "60";
    var city = document.getElementById("schedule-city-input").value;
    var notifyBox = document.getElementById("schedule-notify-checkbox");
    var notify = notifyBox && notifyBox.checked === true;

    if (!title || !date || !time) {
      alert("Please fill in title, date, and time.");
      return;
    }

    var session = addSchedule(title, subject, date, time, duration, city, notify);

    if (notify) {
      requestNotificationPermission().then(function () {
        scheduleSessionNotification(session);
      });
    }

    form.reset();
    renderSchedules();
  });
}

document.addEventListener("DOMContentLoaded", function () {
  renderSchedules();
  setupScheduleForm();
  scheduleAllUpcomingNotifications();
});