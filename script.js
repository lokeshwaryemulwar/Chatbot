const chatBody = document.querySelector(".chat-body");
const messageInput = document.querySelector(".message-input");
const sendMessage = document.querySelector("#send-message");
const fileInput = document.querySelector("#file-input");
const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
const fileCancelButton = fileUploadWrapper.querySelector("#file-cancel");
const chatbotToggler = document.querySelector("#chatbot-toggler");
const closeChatbot = document.querySelector("#close-chatbot");

// Gemini Interactions API conversation state
let previousInteractionId = null;

// Initialize user message and file data
const userData = {
  message: null,
  file: {
    data: null,
    mime_type: null,
  },
};

const initialInputHeight = messageInput.scrollHeight;

// Create message element with dynamic classes
const createMessageElement = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
};

// Render plain text and common Markdown returned by Gemini safely.
const formatBotMessage = (text) => {
  const escapeHtml = (value) => value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  const formatInline = (value) => {
    let html = escapeHtml(value);
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    html = html.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    return html;
  };

  const lines = String(text || "").replace(/\r/g, "").split("\n");
  let html = "";
  let listType = null;

  const closeList = () => {
    if (listType) {
      html += `</${listType}>`;
      listType = null;
    }
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) {
      closeList();
      return;
    }

    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      closeList();
      const level = Math.min(rawLine.trim().match(/^#+/)[0].length, 3);
      html += `<h${level}>${formatInline(heading[1])}</h${level}>`;
      return;
    }

    if (/^([-*_])(?:\s*\1){2,}$/.test(line)) {
      closeList();
      html += "<hr>";
      return;
    }

    const bullet = line.match(/^[-*+]\s+(.+)$/);
    if (bullet) {
      if (listType !== "ul") {
        closeList();
        listType = "ul";
        html += "<ul>";
      }
      html += `<li>${formatInline(bullet[1])}</li>`;
      return;
    }

    const ordered = line.match(/^\d+[.)]\s+(.+)$/);
    if (ordered) {
      if (listType !== "ol") {
        closeList();
        listType = "ol";
        html += "<ol>";
      }
      html += `<li>${formatInline(ordered[1])}</li>`;
      return;
    }

    closeList();

    if (line.startsWith("&gt;") || rawLine.trim().startsWith(">")) {
      html += `<blockquote>${formatInline(rawLine.trim().replace(/^>\s*/, ""))}</blockquote>`;
    } else {
      html += `<p>${formatInline(line)}</p>`;
    }
  });

  closeList();
  return html;
};

// Generate bot response using Gemini Helium
const generateBotResponse = async (incomingMessageDiv) => {
  const messageElement =
    incomingMessageDiv.querySelector(".message-text");

  try {
    // Send message and optional image to backend
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userData.message,
        file: userData.file.data ? userData.file : null,
        previousInteractionId: previousInteractionId,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Failed to get response from Gemini."
      );
    }

    // Extract Gemini response
    const apiResponseText = data.response?.trim();

    if (!apiResponseText) {
      throw new Error("Gemini returned an empty response.");
    }

    // Display formatted bot response.
    messageElement.innerHTML = formatBotMessage(apiResponseText);
    messageElement.style.color = "";

    // Store interaction ID for conversation memory
    previousInteractionId = data.interactionId;

  } catch (error) {
    console.warn("Chat API unavailable; using local fallback:", error);

    messageElement.innerHTML = formatBotMessage(
      getLocalResponse(userData.message, Boolean(userData.file.data))
    );
    messageElement.style.color = "";

  } finally {
    // Reset uploaded file data
    userData.file = {
      data: null,
      mime_type: null,
    };

    fileInput.value = "";
    fileUploadWrapper.classList.remove("file-uploaded");

    // Remove thinking indicator
    incomingMessageDiv.classList.remove("thinking");

    // Scroll chat to bottom
    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: "smooth",
    });
  }
};

// Simple built-in fallback responses so the chatbot remains useful on a static server.
const getLocalResponse = (message, hasFile) => {
  const text = (message || "").toLowerCase().trim();

  if (hasFile) {
    return "I received your image. I can help with a description or suggest ideas, but this static preview does not have vision enabled yet.";
  }
  if (!text) {
    return "Please type a message and I'll help.";
  }
  if (/\b(hello|hi|hey)\b/.test(text)) {
    return "Hello! 👋 I'm ready to help. What would you like to talk about?";
  }
  if (/\b(help|how|what can you do)\b/.test(text)) {
    return "I can chat with you, answer basic questions, suggest ideas, and summarize what you tell me. What do you need help with?";
  }
  if (/\b(weather)\b/.test(text)) {
    return "I don't have live weather access in this static chat preview. Please share your city or check a weather app for a forecast.";
  }
  if (/\b(thanks|thank you)\b/.test(text)) {
    return "You're welcome! If you have another question, just send it here.";
  }
  if (/\b(bye|goodbye)\b/.test(text)) {
    return "Goodbye! It was nice chatting with you. 👋";
  }
  if (/\b(joke)\b/.test(text)) {
    return "Why did the chatbot get a promotion? It always knew how to follow the conversation! 😄";
  }

  return `Thanks for telling me: “${message}”\n\nWhat part would you like to explore further?`;
};

// Handle outgoing user messages
const handleOutgoingMessage = (e) => {
  e.preventDefault();

  const message = messageInput.value.trim();

  // Prevent empty messages without attachments
  if (!message && !userData.file.data) return;

  userData.message = message;

  // Clear input field
  messageInput.value = "";
  messageInput.dispatchEvent(new Event("input"));

  // Create and display user message
  const messageContent = `
    <div class="message-text"></div>
    ${
      userData.file.data
        ? `<img src="data:${userData.file.mime_type};base64,${userData.file.data}"
             class="attachment" />`
        : ""
    }
  `;

  const outgoingMessageDiv = createMessageElement(
    messageContent,
    "user-message"
  );

  outgoingMessageDiv.querySelector(".message-text").innerText =
    userData.message;

  chatBody.appendChild(outgoingMessageDiv);

  chatBody.scrollTo({
    top: chatBody.scrollHeight,
    behavior: "smooth",
  });

  // Display thinking indicator
  setTimeout(() => {
    const messageContent = `
      <img class="bot-avatar"
           src="robotic.png"
           alt="Chatbot Logo"
           width="50"
           height="50">

      <div class="message-text">
        <div class="thinking-indicator">
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        </div>
      </div>
    `;

    const incomingMessageDiv = createMessageElement(
      messageContent,
      "bot-message",
      "thinking"
    );

    chatBody.appendChild(incomingMessageDiv);

    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: "smooth",
    });

    // Use the server-side Gemini API integration.
    generateBotResponse(incomingMessageDiv);

  }, 600);
};

// Adjust input field height dynamically
messageInput.addEventListener("input", () => {
  messageInput.style.height = `${initialInputHeight}px`;

  messageInput.style.height =
    `${messageInput.scrollHeight}px`;

  document.querySelector(".chat-form").style.borderRadius =
    messageInput.scrollHeight > initialInputHeight
      ? "15px"
      : "32px";
});

// Handle Enter key press
messageInput.addEventListener("keydown", (e) => {
  const userMessage = e.target.value.trim();

  if (
    e.key === "Enter" &&
    !e.shiftKey &&
    (userMessage || userData.file.data) &&
    window.innerWidth > 768
  ) {
    handleOutgoingMessage(e);
  }
});

// Send messages from the form (button or Enter)
document.querySelector(".chat-form").addEventListener("submit", handleOutgoingMessage);

// File upload button
document.querySelector("#file-upload").addEventListener("click", () => {
  fileInput.click();
});

// Handle file input change and preview
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];

  if (!file) return;

  // Validate image file
  if (!file.type.startsWith("image/")) {
    alert("Please upload a valid image file.");
    fileInput.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    fileUploadWrapper.querySelector("img").src =
      e.target.result;

    fileUploadWrapper.classList.add("file-uploaded");

    const base64String = e.target.result.split(",")[1];

    // Store image data
    userData.file = {
      data: base64String,
      mime_type: file.type,
    };
  };

  reader.onerror = () => {
    alert("Unable to read the selected image.");
    fileInput.value = "";
  };

  reader.readAsDataURL(file);
});

// Cancel file upload
fileCancelButton.addEventListener("click", () => {
  userData.file = {
    data: null,
    mime_type: null,
  };

  fileInput.value = "";

  fileUploadWrapper.classList.remove("file-uploaded");
});

// Initialize emoji picker when Emoji Mart is available
if (window.EmojiMart?.Picker) {
  const picker = new EmojiMart.Picker({
    theme: "light",
    skinTonePosition: "none",
    previewPosition: "none",

    onEmojiSelect: (emoji) => {
      const {
        selectionStart: start,
        selectionEnd: end,
      } = messageInput;

      messageInput.setRangeText(emoji.native, start, end, "end");
      messageInput.focus();
      messageInput.dispatchEvent(new Event("input"));
    },

    onClickOutside: (e) => {
      if (e.target.id === "emoji-picker") {
        document.body.classList.toggle("show-emoji-picker");
      } else {
        document.body.classList.remove("show-emoji-picker");
      }
    },
  });

  document.querySelector(".chat-form").appendChild(picker);
}

// Close chatbot
closeChatbot.addEventListener("click", () => {
  document.body.classList.remove("show-chatbot");
});

// Open chatbot
chatbotToggler.addEventListener("click", () => {
  document.body.classList.toggle("show-chatbot");
});

// Reset conversation memory when starting a new chat
// Call this function whenever you add a New Chat button.
const resetConversation = () => {
  previousInteractionId = null;
  chatBody.innerHTML = "";
};
