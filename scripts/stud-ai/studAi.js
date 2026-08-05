var AI_HISTORY_KEY = "studi_ai_history";

var GROQ_API_KEY = "";

var GROQ_MODEL = "llama-3.3-70b-versatile";
// Faster option: "llama-3.1-8b-instant"

function loadChatHistory() {
  var h = loadData(AI_HISTORY_KEY, []);
  return Array.isArray(h) ? h : [];
}

function saveChatHistory(history) {
  saveData(AI_HISTORY_KEY, history);
}

function fallbackReply() {
  return "I could not reach the AI service right now. Please try again in a moment.";
}

function callGroq(history) {
  var messages = [
    {
      role: "system",
      content:
        "You are Stud-AI, a helpful study assistant for students. Explain clearly, use simple language, and give practical study tips when useful."
    }
  ];

  var i;
  for (i = 0; i < history.length; i++) {
    messages.push({
      role: history[i].role === "user" ? "user" : "assistant",
      content: history[i].text
    });
  }

  if (messages.length < 2) {
    return Promise.resolve("Please type a question.");
  }

  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + GROQ_API_KEY
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: messages,
      temperature: 0.7,
      max_tokens: 1024
    })
  })
    .then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) {
          console.error("Groq error status:", res.status, data);
          throw new Error("API error " + res.status);
        }
        return data;
      });
    })
    .then(function (data) {
      var text =
        data &&
        data.choices &&
        data.choices[0] &&
        data.choices[0].message &&
        data.choices[0].message.content;

      if (!text) {
        console.error("Groq empty response:", data);
        return fallbackReply();
      }
      return text;
    })
    .catch(function (err) {
      console.error("Groq request failed:", err);
      return fallbackReply();
    });
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML.replace(/\n/g, "<br>");
}

function renderChat() {
  var box = document.getElementById("chat-messages");
  if (!box) return;

  var history = loadChatHistory();
  box.innerHTML = "";

  if (history.length === 0) {
    var welcome = document.createElement("div");
    welcome.className = "chat-bubble chat-bubble-ai";
    welcome.innerHTML =
      "Hi! I’m Stud-AI, your study assistant. Ask me about coursework, study plans, or exam tips.";
    box.appendChild(welcome);
    return;
  }

  for (var i = 0; i < history.length; i++) {
    var bubble = document.createElement("div");
    bubble.className =
      history[i].role === "user"
        ? "chat-bubble chat-bubble-user"
        : "chat-bubble chat-bubble-ai";
    bubble.innerHTML = escapeHtml(history[i].text);
    box.appendChild(bubble);
  }

  box.scrollTop = box.scrollHeight;
}

function addMessage(role, text) {
  var history = loadChatHistory();
  history.push({
    role: role,
    text: text,
    at: new Date().toISOString()
  });
  saveChatHistory(history);
  renderChat();
}

function setLoading(isLoading) {
  var btn = document.getElementById("stud-ai-send-button");
  var input = document.getElementById("stud-ai-input");

  if (btn) {
    btn.disabled = isLoading;
    btn.textContent = isLoading ? "Thinking…" : "Ask Stud-AI";
  }
  if (input) {
    input.disabled = isLoading;
  }
}

function sendMessage() {
  var input = document.getElementById("stud-ai-input");
  if (!input) return;

  var text = input.value.trim();
  if (!text) return;

  input.value = "";
  addMessage("user", text);
  setLoading(true);

  var history = loadChatHistory();

  callGroq(history).then(function (reply) {
    addMessage("ai", reply);
    setLoading(false);
    input.focus();
  });
}

function setupStudAiPage() {
  if (!document.getElementById("chat-messages")) return;

  renderChat();

  var btn = document.getElementById("stud-ai-send-button");
  var input = document.getElementById("stud-ai-input");

  if (btn) {
    btn.addEventListener("click", function () {
      sendMessage();
    });
  }

  if (input) {
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setupStudAiPage();
});