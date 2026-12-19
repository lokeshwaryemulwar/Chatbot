from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
import json
import mimetypes
import os
import sys
import uuid

ROOT = Path(__file__).resolve().parent
ENV_FILE = ROOT / ".env"


def load_env(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


load_env(ENV_FILE)
API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
conversations: dict[str, list[dict]] = {}


class ChatHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path != "/api/chat":
            self.send_json(404, {"error": "Not found"})
            return

        if not API_KEY:
            self.send_json(500, {"error": "GEMINI_API_KEY is missing from .env"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > 10 * 1024 * 1024:
                self.send_json(413, {"error": "Request is too large"})
                return

            payload = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
            message = str(payload.get("message") or "").strip()
            file_data = payload.get("file")
            previous_id = payload.get("previousInteractionId")

            if not message and not file_data:
                self.send_json(400, {"error": "A message or image is required"})
                return

            conversation_id = previous_id if isinstance(previous_id, str) and previous_id in conversations else str(uuid.uuid4())
            history = conversations.setdefault(conversation_id, [])

            user_parts = []
            if message:
                user_parts.append({"text": message})
            if file_data:
                data = file_data.get("data")
                mime_type = file_data.get("mime_type")
                if data and mime_type:
                    user_parts.append({"inline_data": {"mime_type": mime_type, "data": data}})

            history.append({"role": "user", "parts": user_parts})

            url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
            request_payload = {
                "contents": history[-20:],
                "generationConfig": {
                    "temperature": 0.7,
                },
            }
            request = Request(
                url,
                data=json.dumps(request_payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": API_KEY,
                },
                method="POST",
            )

            try:
                with urlopen(request, timeout=60) as response:
                    result = json.loads(response.read().decode("utf-8"))
            except HTTPError as exc:
                details = exc.read().decode("utf-8", errors="replace")
                self.send_json(exc.code, {"error": "Gemini request failed", "details": details})
                return
            except URLError as exc:
                self.send_json(502, {"error": f"Could not reach Gemini: {exc.reason}"})
                return

            candidates = result.get("candidates") or []
            parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
            text = "".join(part.get("text", "") for part in parts).strip()

            if not text:
                history.pop()
                self.send_json(502, {"error": "Gemini returned an empty response"})
                return

            history.append({"role": "model", "parts": [{"text": text}]})
            self.send_json(200, {"response": text, "interactionId": conversation_id})

        except json.JSONDecodeError:
            self.send_json(400, {"error": "Invalid JSON request"})
        except Exception as exc:
            print(f"Server error: {exc}", file=sys.stderr)
            self.send_json(500, {"error": "Unexpected server error"})

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), ChatHandler)
    print(f"Talk To Me is running at http://localhost:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
