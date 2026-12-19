# 🤖 Talk To Me – AI Chatbot

Talk To Me is a responsive chatbot web application built with HTML, CSS, and JavaScript. It uses a small Python server to securely connect to Google Gemini and supports text conversations and image attachments.

## ✨ Features

- AI-powered text conversations using Google Gemini
- Image attachment support
- Short-term conversation context
- Markdown-style response formatting
- Emoji picker
- Typing indicator
- Dynamic message input
- Responsive desktop and mobile interface
- API key stored outside the browser and protected with `.gitignore`

## 🧰 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Chatbot structure |
| CSS3 | Layout, animations, and responsive styling |
| JavaScript | Chat interaction and frontend API requests |
| Python 3 | Local backend server |
| Google Gemini API | AI text and image responses |
| Emoji Mart | Emoji picker |
| Google Fonts / Material Symbols | Typography and icons |

## 📂 Project Structure

```text
Chatbot/
├── index.html       # Chat interface
├── style.css        # Styles and responsive layout
├── script.js        # Chat behavior and message rendering
├── server.py        # Local server and Gemini API integration
├── robotic.png      # Chatbot logo and avatar
├── .env             # Private API configuration (do not commit)
├── .gitignore       # Prevents private files from being committed
├── requirements.txt # Dependency information
└── README.md        # Setup and usage documentation
```

## ✅ Prerequisites

Before starting, install:

- [Python 3.10 or newer](https://www.python.org/downloads/)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
- A modern browser such as Chrome, Edge, or Firefox
- Git, if you plan to clone the repository

## 🚀 Quick Start

### 1. Clone or download the project

```bash
git clone https://github.com/lokeshwaryemulwar/Chatbot.git
cd Chatbot
```

If you downloaded the project as a ZIP file, extract it and open a terminal inside the extracted folder.

### 2. Create a Python environment

#### Windows

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
```

If PowerShell blocks script activation, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

#### macOS/Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Configure the Gemini API key

Create a file named `.env` in the project root if it does not already exist:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Optionally, choose a supported Gemini model:

```env
GEMINI_MODEL=your_supported_model_name
PORT=8000
```

> **Important:** Never put the API key directly in `index.html`, `style.css`, or `script.js`. Never commit `.env` or share your API key publicly.

### 4. Install dependencies

The application uses only the Python standard library, so there are no required third-party packages:

```bash
python -m pip install -r requirements.txt
```

If `python` does not work on Windows, use `py` instead.

### 5. Start the server

#### Windows

```powershell
python server.py
```

#### macOS/Linux

```bash
python3 server.py
```

Open:

```text
http://localhost:8000
```

Stop the server with `Ctrl+C`.

## 💬 How to Use

1. Open `http://localhost:8000`.
2. Click the floating chatbot button.
3. Type a question or attach an image.
4. Press Enter or click the send button.
5. Wait for Gemini's response.
6. Continue the conversation using follow-up messages.

## 🔄 How It Works

```text
User
  │
  ▼
Chat Interface
  │
  ▼
Python Server (/api/chat)
  │
  ▼
Gemini API
  │
  ▼
Formatted Response
  │
  ▼
Chat Interface
```

The browser sends text and image data to `/api/chat`. The Python server adds the API key, forwards the request to Gemini, and returns the generated response. The API key is therefore not included in frontend JavaScript.

Conversation context is kept temporarily in server memory. Restarting the server clears the existing conversation history.

## 🔐 API Key Security

The `.env` file contains private credentials and must not be uploaded to GitHub.

The included `.gitignore` should contain:

```gitignore
__pycache__/
.venv/
.env
```

Before pushing changes, verify that Git will ignore the environment file:

```bash
git check-ignore -v .env
```

If `.env` was committed previously, remove it from Git tracking:

```bash
git rm --cached .env
git commit -m "Remove local environment file"
```

Then rotate the exposed key in Google AI Studio.

## 🧪 Local API Test

### PowerShell

```powershell
$body = @{ message = "Hello" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:8000/api/chat" -ContentType "application/json" -Body $body
```

### macOS/Linux or Windows with curl

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello"}'
```

## 🛠️ Troubleshooting

### `.env` key is missing

Make sure:

- The file is named exactly `.env`.
- It is in the same folder as `server.py`.
- The key uses `GEMINI_API_KEY=...` without quotes.
- You restarted `server.py` after changing `.env`.

### Port 8000 is already in use

Set another port in `.env`:

```env
PORT=8080
```

Restart the server and open `http://localhost:8080`.

### Model is unavailable

Gemini model availability can vary by account and region. Update `GEMINI_MODEL` in `.env` to a model available to your Google AI Studio project.

### PowerShell cannot activate the virtual environment

Run this command in PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Then activate the environment again.

### Image upload is not working

- Use a valid image file.
- Check the server terminal for errors.
- Confirm that your selected Gemini model supports image input.

## ⚠️ Limitations

- Conversation history is stored only in server memory.
- Restarting the server clears conversations.
- There is no account login or permanent database.
- The current setup is intended for local development.
- Gemini availability and usage limits depend on your API account.
- Uploaded images are sent to Gemini and should not contain sensitive information.

## 🔮 Possible Improvements

- [ ] Add database-backed chat history
- [ ] Add user accounts
- [ ] Add dark mode
- [ ] Add voice input and text-to-speech
- [ ] Add message editing and regeneration
- [ ] Add rate limiting
- [ ] Deploy to a managed hosting platform
- [ ] Add automated tests

## 👨‍💻 Author

**Lokeshwar Yemulwar**

Computer Science Engineering | Developer | AI Enthusiast

- GitHub: [@lokeshwaryemulwar](https://github.com/lokeshwaryemulwar)

## 📄 License

Add your preferred license here, for example MIT, if you want to permit reuse by other developers.

## ⭐ Support

If you find this project useful, consider starring the repository on GitHub.
