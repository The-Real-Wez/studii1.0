var NOTES_KEY = "studi_notes";
var activeNoteId = null;

function loadNotes() {
  var notes = loadData(NOTES_KEY, []);
  if (!Array.isArray(notes)) return [];
  return notes;
}

function saveNotes(notes) {
  saveData(NOTES_KEY, notes);
}

function makeNoteId() {
  return makeId();
}

function formatNoteDate(iso) {
  if (!iso) return "";
  var d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getNoteById(id) {
  var notes = loadNotes();
  var i;
  for (i = 0; i < notes.length; i++) {
    if (notes[i].id === id) return notes[i];
  }
  return null;
}

function createNote() {
  var notes = loadNotes();
  var note = {
    id: makeNoteId(),
    title: "Untitled note",
    body: "",
    updatedAt: new Date().toISOString()
  };
  notes.unshift(note); // newest first
  saveNotes(notes);
  activeNoteId = note.id;
  renderNotesList();
  openNote(note.id);
  return note;
}

function saveActiveNote() {
  if (!activeNoteId) return;

  var titleInput = document.getElementById("study-note-editor-title");
  var bodyInput = document.getElementById("study-note-editor");
  if (!titleInput || !bodyInput) return;

  var notes = loadNotes();
  var i;
  for (i = 0; i < notes.length; i++) {
    if (notes[i].id === activeNoteId) {
      notes[i].title = titleInput.value.trim() || "Untitled note";
      notes[i].body = bodyInput.value;
      notes[i].updatedAt = new Date().toISOString();
      break;
    }
  }

  saveNotes(notes);
  renderNotesList();
}

function deleteNote(id) {
  var notes = loadNotes();
  var newList = [];
  var i;
  for (i = 0; i < notes.length; i++) {
    if (notes[i].id !== id) {
      newList.push(notes[i]);
    }
  }
  saveNotes(newList);

  if (activeNoteId === id) {
    activeNoteId = null;
    var titleInput = document.getElementById("study-note-editor-title");
    var bodyInput = document.getElementById("study-note-editor");
    if (titleInput) titleInput.value = "";
    if (bodyInput) bodyInput.value = "";
  }

  renderNotesList();

  if (newList.length > 0) {
    openNote(newList[0].id);
  }
}

function openNote(id) {
  var note = getNoteById(id);
  if (!note) return;

  activeNoteId = id;

  var titleInput = document.getElementById("study-note-editor-title");
  var bodyInput = document.getElementById("study-note-editor");

  if (titleInput) titleInput.value = note.title;
  if (bodyInput) bodyInput.value = note.body;

  var items = document.querySelectorAll(".note-list-item");
  var i;
  for (i = 0; i < items.length; i++) {
    if (items[i].getAttribute("data-note-id") === id) {
      items[i].classList.add("active");
    } else {
      items[i].classList.remove("active");
    }
  }
}

function renderNotesList(filterText) {
  var listEl = document.getElementById("notes-list");
  if (!listEl) return;

  var notes = loadNotes();
  var q = (filterText || "").toLowerCase().trim();

  listEl.innerHTML = "";

  var shown = 0;
  var i;
  for (i = 0; i < notes.length; i++) {
    var n = notes[i];
    if (q) {
      var hay = (n.title + " " + n.body).toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }

    var item = document.createElement("div");
    item.className = "note-list-item";
    if (n.id === activeNoteId) {
      item.className = "note-list-item active";
    }
    item.setAttribute("data-note-id", n.id);

    item.innerHTML =
      "<div class=\"note-list-item-title\">" + escapeHtml(n.title) + "</div>" +
      "<div class=\"note-list-item-date\">" + formatNoteDate(n.updatedAt) + "</div>";

    item.addEventListener("click", function (event) {
      var id = event.currentTarget.getAttribute("data-note-id");
      // Save current before switching
      saveActiveNote();
      openNote(id);
    });

    listEl.appendChild(item);
    shown++;
  }

  if (shown === 0) {
    listEl.innerHTML = "<p class=\"text-sm text-muted p-4\">No notes yet.</p>";
  }
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function setupNotesPage() {
  if (!document.getElementById("notes-list")) return;

  // New note
  var newBtn = document.getElementById("new-note-button");
  if (newBtn) {
    newBtn.addEventListener("click", function () {
      saveActiveNote();
      createNote();
    });
  }

  // Save note
  var saveBtn = document.getElementById("save-note-button");
  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      saveActiveNote();
      alert("Note saved.");
    });
  }

  // Search
  var search = document.getElementById("notes-search-input");
  if (search) {
    search.addEventListener("input", function () {
      renderNotesList(search.value);
    });
  }

  // Auto-save when typing
  var titleInput = document.getElementById("study-note-editor-title");
  var bodyInput = document.getElementById("study-note-editor");

  if (titleInput) {
    titleInput.addEventListener("blur", saveActiveNote);
  }
  if (bodyInput) {
    bodyInput.addEventListener("blur", saveActiveNote);
  }

  // Initial render
  var notes = loadNotes();
  renderNotesList();

  if (notes.length > 0) {
    openNote(notes[0].id);
  } else {
    // Empty editor
    if (titleInput) titleInput.value = "";
    if (bodyInput) bodyInput.value = "";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setupNotesPage();
});