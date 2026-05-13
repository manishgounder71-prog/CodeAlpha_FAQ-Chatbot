import os
import json
import requests
from http.server import HTTPServer, SimpleHTTPRequestHandler

# Load .env file securely
def load_env():
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env')
    if os.path.exists(env_path):
        with open(env_path, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#'):
                    if '=' in line:
                        key, value = line.split('=', 1)
                        os.environ[key.strip()] = value.strip()

load_env()

class ChatHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"[{self.address_string()}] {format % args}")

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/chat':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)

            try:
                data = json.loads(post_data)
                question = data.get('question', '').strip()

                api_key = os.environ.get('OPENROUTER_API_KEY') or os.environ.get('OPENAI_API_KEY', '')
                api_url = os.environ.get('API_URL', 'https://openrouter.ai/api/v1/chat/completions')
                ai_model = os.environ.get('AI_MODEL', 'openai/gpt-4o-mini')

                if not api_key or api_key in ('your_api_key_here', 'your_openrouter_api_key_here', ''):
                    self._send_json(400, {'error': 'API key not configured. Please set OPENROUTER_API_KEY in your .env file.'})
                    return

                if not question:
                    self._send_json(400, {'error': 'No question provided.'})
                    return

                print(f"[INFO] Routing to {api_url} | Model: {ai_model}")

                headers = {
                    'Content-Type': 'application/json',
                    'Authorization': f'Bearer {api_key}',
                    'HTTP-Referer': 'http://localhost:8080',
                    'X-Title': 'Support AI Chatbot'
                }
                payload = {
                    'model': ai_model,
                    'messages': [
                        {'role': 'system', 'content': 'You are a helpful AI Support Assistant. Be concise and friendly.'},
                        {'role': 'user', 'content': question}
                    ]
                }

                try:
                    resp = requests.post(api_url, headers=headers, json=payload, timeout=20)
                    print(f"[INFO] API responded with status {resp.status_code}")

                    if resp.ok:
                        self._send_json_raw(200, resp.content)
                    else:
                        try:
                            err_data = resp.json()
                            msg = err_data.get('error', {}).get('message', resp.text) if isinstance(err_data.get('error'), dict) else resp.text
                        except Exception:
                            msg = resp.text
                        self._send_json(resp.status_code, {'error': f'API error {resp.status_code}: {msg}'})

                except requests.exceptions.SSLError as e:
                    print(f"[ERROR] SSL error: {e}")
                    self._send_json(502, {'error': 'SSL certificate error. Please check your network settings.'})

                except requests.exceptions.ConnectionError as e:
                    print(f"[ERROR] Connection error: {e}")
                    self._send_json(502, {'error': 'Could not reach the API. Please check your internet connection.'})

                except requests.exceptions.Timeout:
                    print(f"[ERROR] Request timed out")
                    self._send_json(504, {'error': 'Request timed out. The API took too long to respond.'})

            except json.JSONDecodeError:
                self._send_json(400, {'error': 'Invalid JSON in request body.'})
            except Exception as e:
                print(f"[ERROR] Unexpected error: {e}")
                self._send_json(500, {'error': f'Server error: {str(e)}'})
        else:
            self.send_response(404)
            self.end_headers()

    def _send_json(self, status, data):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_json_raw(self, status, raw_bytes):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Length', str(len(raw_bytes)))
        self.end_headers()
        self.wfile.write(raw_bytes)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    server_address = ('', port)
    httpd = HTTPServer(server_address, ChatHandler)
    key_status = '[SET]' if os.environ.get('OPENROUTER_API_KEY') else '[NOT SET]'
    print(f"[OK] Server running at http://localhost:{port}")
    print(f"   OpenRouter key: {key_status}")
    print(f"   Model: {os.environ.get('AI_MODEL', 'openai/gpt-4o-mini')}")
    httpd.serve_forever()
