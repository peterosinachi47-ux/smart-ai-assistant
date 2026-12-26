
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");

function addMessage(message, sender) {
  const welcome = document.querySelector(".welcome");
  if (welcome) welcome.remove();

  const element = document.createElement("div");
  element.className = `message ${sender}`;
  element.textContent = message;
  chat.appendChild(element);
  element.scrollIntoView({ behavior: "smooth" });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const question = input.value.trim();
  if (!question) return;

  addMessage(question, "user");
  input.value = "";

  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: question })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }

    addMessage(data.reply || "No response received.", "bot");

  } catch (error) {
    addMessage(
      "Sorry, I couldn't connect to the AI. Please try again.",
      "bot"
    );
  } finally {
    button.disabled = false;
    button.textContent = "Send";
    input.focus();
  }
});
