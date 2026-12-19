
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

    // Display bot response
    messageElement.innerText = apiResponseText;
    messageElement.style.color = "";

    // Store interaction ID for conversation memory
    previousInteractionId = data.interactionId;

  } catch (error) {
    console.error("Gemini API Error:", error);

    messageElement.innerText =
      error.message || "Something went wrong. Please try again.";

    messageElement.style.color = "#ff0000";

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

// Initialize emoji picker
const picker = new EmojiMart.Picker({
  theme: "light",
  skinTonePosition: "none",
  previewPosition: "none",

  onEmojiSelect: (emoji) => {
    const {
      selectionStart: start,
      selectionEnd: end,
    } = messageInput;

    messageInput.setRangeText(
      emoji.native,
      start,
      end,
      "end"
    );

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

// Add emoji picker to chat form
document.querySelector(".chat-form").appendChild(picker);

// Send message button
sendMessage.addEventListener("click", (e) => {
  handleOutgoingMessage(e);
});

// File upload button
document.querySelector("#file-upload").addEventListener("click", () => {
  fileInput.click();
});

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
