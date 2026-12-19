
const chat = document.getElementById("chat");
const prompt = document.getElementById("prompt");
const send = document.getElementById("send");
const historyBox = document.getElementById("history");
const sidebar = document.getElementById("sidebar");

let conversations = [];
let currentChatId = null;

function createId() {
    return Date.now().toString() + Math.random().toString(36).slice(2);
}

function saveData() {
    try {
        localStorage.setItem(
            "aetherConversations",
            JSON.stringify(conversations)
        );
    } catch (error) {
        console.error("Could not save chats:", error);
    }
}

function loadData() {
    try {
        const saved = localStorage.getItem("aetherConversations");
        conversations = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(conversations)) {
            conversations = [];
        }
    } catch (error) {
        conversations = [];
    }

    updateHistory();
    showWelcome();
}

function getCurrentChat() {
    return conversations.find(c => c.id === currentChatId);
}

function addMessage(text, type) {
    document.getElementById("welcome")?.remove();

    const message = document.createElement("div");
    message.className = "message " + type;
    message.textContent = text;

    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
}

function renderChat() {
    chat.innerHTML = "";

    const conversation = getCurrentChat();

    if (!conversation) {
        showWelcome();
        return;
    }

    if (!conversation.messages.length) {
        showWelcome();
        return;
    }

    conversation.messages.forEach(message => {
        addMessage(message.text, message.type);
    });
}

function showWelcome() {
    currentChatId = null;

    chat.innerHTML = `
        <div class="welcome" id="welcome">
            <div class="star">✦</div>
            <h1>Welcome to Aether AI</h1>
            <p>Your ideas. Your questions. One intelligent assistant.</p>

            <div class="suggestions">
                <button data-prompt="Explain Python programming">
                    Learn Python
                </button>

                <button data-prompt="Give me a creative project idea">
                    Project ideas
                </button>

                <button data-prompt="Explain artificial intelligence">
                    Explore AI
                </button>
            </div>
        </div>
    `;

    attachSuggestionEvents();
    updateHistory();
}

function getAIResponse(question) {
    const q = question.toLowerCase();

    if (q.includes("hello") || q === "hi") {
        return "Hello! Welcome to Aether AI. How can I help you?";
    }

    if (q.includes("python")) {
        return "Python is a powerful programming language used in AI, automation, data science and web development.";
    }

    if (q.includes("artificial intelligence") || q === "ai") {
        return "Artificial Intelligence is a field of computer science focused on building systems that perform tasks requiring human-like intelligence.";
    }

    if (q.includes("javascript")) {
        return "JavaScript is used to make websites interactive. It can also be used for backend development.";
    }

    return "I am Aether AI. I am currently running in demo mode. A real AI model has not been connected yet.";
}

function sendMessage() {
    const text = prompt.value.trim();

    if (!text) return;

    let conversation = getCurrentChat();

    if (!conversation) {
        conversation = {
            id: createId(),
            title: text.slice(0, 30),
            messages: []
        };

        conversations.unshift(conversation);
        currentChatId = conversation.id;
    }

    conversation.messages.push({
        text: text,
        type: "user"
    });

    addMessage(text, "user");

    prompt.value = "";

    const answer = getAIResponse(text);

    conversation.messages.push({
        text: answer,
        type: "bot"
    });

    addMessage(answer, "bot");

    saveData();
    updateHistory();
}

function newChat() {
    showWelcome();
    prompt.value = "";
    sidebar.classList.remove("open");
}

function closeCurrentChat() {
    showWelcome();
    prompt.value = "";
    sidebar.classList.remove("open");
}

function openChat(id) {
    currentChatId = id;
    renderChat();
    updateHistory();
    sidebar.classList.remove("open");
}

function deleteChat(id) {
    const confirmed = confirm("Delete this conversation?");

    if (!confirmed) return;

    conversations = conversations.filter(c => c.id !== id);

    if (currentChatId === id) {
        showWelcome();
    }

    saveData();
    updateHistory();
}

function updateHistory() {
    historyBox.innerHTML = "";

    conversations.forEach(conversation => {
        const row = document.createElement("div");
        row.className = "history-row";

        const button = document.createElement("button");
        button.className = "history-item";

        if (conversation.id === currentChatId) {
            button.classList.add("active");
        }

        button.textContent = conversation.title;
        button.addEventListener("click", () => openChat(conversation.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-chat";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete conversation";

        deleteButton.addEventListener("click", () => {
            deleteChat(conversation.id);
        });

        row.appendChild(button);
        row.appendChild(deleteButton);

        historyBox.appendChild(row);
    });
}

function attachSuggestionEvents() {
    document.querySelectorAll("[data-prompt]").forEach(button => {
        button.addEventListener("click", () => {
            prompt.value = button.dataset.prompt;
            sendMessage();
        });
    });
}

send.addEventListener("click", sendMessage);

prompt.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

document.getElementById("newChat").addEventListener("click", newChat);

document.getElementById("closeChat").addEventListener(
    "click",
    closeCurrentChat
);

document.getElementById("menuBtn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

loadData();
chat.addEventListener("click", () => {
    sidebar.classList.remove("open");
});

document.querySelector("header").addEventListener("click", (event) => {
    if (event.target.id !== "menuBtn") {
        sidebar.classList.remove("open");
    }
});
