
const chat = document.getElementById("chat");
const prompt = document.getElementById("prompt");
const send = document.getElementById("send");
const historyBox = document.getElementById("history");

let conversations = [];
let currentChat = [];

function addMessage(text, type) {
    document.getElementById("welcome")?.remove();

    const message = document.createElement("div");
    message.className = "message " + type;
    message.textContent = text;

    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
}

function getAIResponse(question) {
    const q = question.toLowerCase();

    if (q.includes("hello") || q.includes("hi")) {
        return "Hello! Welcome to Aether AI. How can I help you?";
    }

    if (q.includes("python")) {
        return "Python is a powerful programming language used in AI, automation, data science and web development.";
    }

    if (q.includes("artificial intelligence") || q === "ai") {
        return "Artificial Intelligence develops systems capable of performing tasks that normally require human intelligence.";
    }

    return "I am Aether AI. I am currently running in demo mode. A real AI model has not been connected yet.";
}

function updateHistory() {
    historyBox.innerHTML = "";

    conversations.forEach((conversation, index) => {
        const button = document.createElement("button");

        button.className = "history-item";
        button.textContent = conversation.title;

        button.onclick = () => openChat(index);

        historyBox.appendChild(button);
    });
}

function saveCurrentChat() {
    if (!currentChat.length) return;

    const title = currentChat.find(m => m.type === "user")?.text || "New Chat";

    conversations.push({
        title: title.slice(0, 25),
        messages: [...currentChat]
    });

    currentChat = [];
    updateHistory();
}

function openChat(index) {
    saveCurrentChat();

    currentChat = [...conversations[index].messages];
    conversations.splice(index, 1);

    chat.innerHTML = "";

    currentChat.forEach(message => {
        addMessage(message.text, message.type);
    });

    updateHistory();
}

function newChat() {
    saveCurrentChat();

    chat.innerHTML = `
        <div class="welcome" id="welcome">
            <div class="star">✦</div>
            <h1>Welcome to Aether AI</h1>
            <p>Your ideas. Your questions. One intelligent assistant.</p>
        </div>
    `;
}

function sendMessage() {
    const text = prompt.value.trim();

    if (!text) return;

    addMessage(text, "user");
    currentChat.push({text, type: "user"});

    prompt.value = "";

    const answer = getAIResponse(text);

    addMessage(answer, "bot");
    currentChat.push({text: answer, type: "bot"});
}

send.addEventListener("click", sendMessage);

prompt.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

document.getElementById("newChat").addEventListener("click", newChat);

document.getElementById("menuBtn").addEventListener("click", () => {
    document.querySelector(".sidebar").classList.toggle("open");
});

document.querySelectorAll("[data-prompt]").forEach(button => {
    button.addEventListener("click", () => {
        prompt.value = button.dataset.prompt;
        sendMessage();
    });
});
