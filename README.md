# 🤖 Talk To Me – AI Chatbot

An interactive AI-powered chatbot built using **HTML, CSS, and JavaScript**, integrated with Google's **Gemini 2.0 Flash API**. Talk To Me provides a simple and engaging conversational interface where users can interact with an AI assistant, ask questions, and upload images for AI-powered responses.

---

## 📌 Overview

**Talk To Me** is a mini project developed to demonstrate the integration of Generative AI into a web-based application.

The application provides a modern chatbot interface that allows users to communicate with an AI assistant through text messages and image attachments.

It uses the Gemini API to process user inputs and generate intelligent responses, making the interaction feel similar to a real-time messaging experience.

## ✨ Features

- **AI-Powered Conversations:** Interact with Google's Gemini 2.0 Flash model and receive AI-generated responses.
- **Text Messaging:** Send questions and messages through an interactive chat interface.
- **Image Upload Support:** Attach images and submit them to Gemini for visual understanding.
- **Conversation Context:** Maintains chat history during the current browser session to support contextual conversations.
- **Emoji Picker:** Express messages using an integrated emoji picker powered by Emoji Mart.
- **Interactive Chat Window:** Open and close the chatbot using an animated floating button.
- **Typing Indicator:** Displays an animated thinking indicator while waiting for AI responses.
- **Dynamic Message Input:** Automatically adjusts the text input height based on message length.
- **Responsive Interface:** Designed to provide a user-friendly experience across different screen sizes.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structures the chatbot interface |
| CSS3 | Styling, animations and responsive layout |
| JavaScript | Chat functionality and API integration |
| Google Gemini API | AI-powered text and image responses |
| Emoji Mart | Emoji picker integration |
| Google Fonts | Typography and Material Symbols icons |

## 📂 Project Structure

```text
Chatbot/
│
├── index.html       # Main chatbot interface
├── style.css        # Styling and responsive design
├── script.js        # Application logic and API integration
├── robotic.png      # Chatbot logo and avatar
└── README.md        # Project documentation
```

## ⚙️ How It Works

The application follows a simple client-side architecture.

1. The user opens the chatbot using the floating chatbot button.
2. The user enters a message or attaches an image.
3. JavaScript captures the input and updates the conversation interface.
4. The application prepares the conversation history in the format required by the Gemini API.
5. The request is sent to Google's Gemini API using the Fetch API.
6. Gemini processes the input and generates a response.
7. The chatbot displays the generated response in the conversation window.
8. The conversation is updated so that subsequent messages can use the previous context.

### Application Flow

```text
        User
         |
         v
   Chatbot Interface
         |
         v
    User Input
   (Text / Image)
         |
         v
    JavaScript
         |
         v
   Gemini API Request
         |
         v
  Google Gemini 2.0
         |
         v
   AI Generated Response
         |
         v
   Chatbot Interface
```

## 🚀 Getting Started

Follow these instructions to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/lokeshwaryemulwar/Chatbot.git
```

### 2. Navigate to the Project Directory

```bash
cd Chatbot
```

### 3. Configure Gemini API

The application uses Google's Gemini API to generate responses.

- Obtain an API key through [Google AI Studio](https://aistudio.google.com/).
- Configure the API integration in `script.js`.
- Ensure that the configured model and API endpoint are supported by your Google AI Studio project.

**Important:** The current implementation contains a client-side API key configuration. Never publish a real API key in frontend JavaScript or commit it to a public repository. For a secure deployment, move API requests to a backend service and store the key in server-side environment variables.

### 4. Run the Application

You can open `index.html` directly in your browser.

Alternatively, use the VS Code Live Server extension:

1. Open the project folder in Visual Studio Code.
2. Install the Live Server extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

The chatbot will open in your browser.

## 💬 How to Use

1. Launch the application.
2. Click the chatbot icon in the bottom-right corner.
3. Enter your question in the message box.
4. Press the send button to submit your message.
5. Wait for the AI assistant to generate a response.
6. Use the attachment icon to upload an image.
7. Use the emoji icon to insert emojis into your messages.
8. Continue the conversation with follow-up questions.

## 🔑 API Integration

The project integrates with Google's Gemini API through JavaScript's native Fetch API.

**Model:** Gemini 2.0 Flash

**API:** Google Gemini Generative Language API

The application sends requests containing conversation history and optional image data. The API returns generated content, which is displayed in the chatbot interface.

Official documentation:

- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Emoji Mart](https://github.com/missive/emoji-mart)

## ⚠️ Current Limitations

- Conversation history is maintained in browser memory and is not permanently saved.
- There is no user authentication or individual chat history.
- The current architecture makes API requests directly from the browser.
- API usage depends on Google Gemini API availability and applicable usage limits.
- There is no backend database or server-side conversation management.

## 🔮 Future Enhancements

Some improvements that can be considered for future versions:

- [ ] Add user authentication and account management.
- [ ] Store conversation history using a database.
- [ ] Implement a secure backend for Gemini API integration.
- [ ] Add chat history and the ability to revisit previous conversations.
- [ ] Support multiple AI models.
- [ ] Add voice input and text-to-speech functionality.
- [ ] Introduce dark mode.
- [ ] Improve error handling and loading states.
- [ ] Add message editing and regeneration options.

## 🎯 Learning Outcomes

Through this project, I explored:

- Building interactive web applications using HTML, CSS, and JavaScript.
- Integrating Generative AI into a frontend application.
- Working with REST APIs and asynchronous JavaScript using Fetch.
- Handling image uploads and Base64 encoding.
- Managing conversational context using chat history.
- Designing responsive and interactive user interfaces.

## 👨‍💻 Author

**Lokeshwar Yemulwar**

Computer Science Engineering | Developer | AI Enthusiast

- GitHub: [@lokeshwaryemulwar](https://github.com/lokeshwaryemulwar)

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with ❤️ and curiosity for Generative AI.**
