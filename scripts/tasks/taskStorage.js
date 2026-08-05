//logic ti render tasks
var TASKS_KEY = "studi_tasks";

function loadTasks() {
  return loadData(TASKS_KEY, []);
}

function saveTasks(tasks) {
  saveData(TASKS_KEY, tasks);
}