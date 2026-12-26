
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");

function addMessage(message, sender) {
  const welcome = document.querySelector(".welcome");

  if (welcome) {
    welcome.remove();
  }

  const messageElement = document.createElement("div");
  messageElement.className = `message ${sender}`;
  messageElement.textContent = message;

  chat.appendChild(messageElement);
  messageElement.scrollIntoView({ behavior: "smooth" });
}

function getResponse(question) {
  const text = question.toLowerCase();

  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! Welcome to SmartAI. How can I help you today?";
  }

  if (text.includes("your name")) {
    return "I'm SmartAI Assistant, your digital helper.";
  }

  if (text.includes("help")) {
    return "I can demonstrate a chat interface, answer a few basic demo questions, and show you how an AI assistant works.";
  }

  if (text.includes("ai")) {
    return "AI stands for Artificial Intelligence. It allows computer systems to perform tasks that usually require human intelligence.";
  }

  if (text.includes("thank")) {
    return "You're welcome! What else would you like to explore?";
  }

  return "Thanks for your message! I'm currently running in demo mode. A real AI model connection will be added in a future version.";
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const question = input.value.trim();

  if (!question) return;

  addMessage(question, "user");
  input.value = "";

  setTimeout(function() {
    const answer = getResponse(question);
    addMessage(answer, "bot");
  }, 500);
});
