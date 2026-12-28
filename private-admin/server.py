"""Serve the portfolio and a password-protected owner configuration page."""
import base64
import hmac
import html
import json
import os
from pathlib import Path
import re
import secrets
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
WEB = Path(os.environ.get('PORTFOLIO_WEB_ROOT', str(ROOT / 'docs' if (ROOT / 'docs/index.html').exists() else ROOT))).resolve()
PRIVATE = ROOT / 'private-admin' / '.private'
PRIVATE.mkdir(mode=0o700, exist_ok=True)
SETTINGS = PRIVATE / 'analytics.json'
USERNAME = os.environ.get('PORTFOLIO_ADMIN_USER', 'owner')
PASSWORD = os.environ.get('PORTFOLIO_ADMIN_PASSWORD')
if not PASSWORD:
    password_file = PRIVATE / 'password.txt'
    if password_file.exists():
        PASSWORD = password_file.read_text().strip()
    else:
        PASSWORD = secrets.token_urlsafe(24)
        fd = os.open(password_file, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        with os.fdopen(fd, 'w') as stream:
            stream.write(PASSWORD)
TOKEN = secrets.token_urlsafe(32)
LOCK = threading.Lock()


def measurement_id():
    with LOCK:
        try:
            return json.loads(SETTINGS.read_text()).get('measurementId', '')
        except (OSError, ValueError):
            return ''


def save_measurement(value):
    with LOCK:
        fd, name = tempfile.mkstemp(dir=PRIVATE)
        try:
            with os.fdopen(fd, 'w') as stream:
                json.dump({'measurementId': value}, stream)
            os.replace(name, SETTINGS)
        finally:
            Path(name).unlink(missing_ok=True)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def log_message(self, *_):
        pass

    def owner(self):
        try:
            kind, encoded = self.headers.get('Authorization', '').split(' ', 1)
            supplied = base64.b64decode(encoded, validate=True).decode('utf-8')
            expected = USERNAME + ':' + PASSWORD
            valid = kind.lower() == 'basic' and hmac.compare_digest(supplied.encode(), expected.encode())
        except (ValueError, UnicodeError):
            valid = False
        if valid:
            return True
        self.send_response(401)
        self.send_header('WWW-Authenticate', 'Basic realm="Portfolio owner", charset="UTF-8"')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        return False

    def reply(self, body, status=200, content_type='text/html; charset=utf-8'):
        data = body.encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

    def do_GET(self):
        route = unquote(urlsplit(self.path).path)
        if route.rstrip('/') == '/admin/analytics':
            if not self.owner():
                return
            value = html.escape(measurement_id(), quote=True)
            self.reply(f'''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Настройки аналитики владельца</title><style>body{{margin:0;padding:36px 20px;background:#dce4ec;color:#182735;font:16px/1.6 system-ui}}main{{max-width:640px;margin:auto}}section{{padding:25px;border:1px solid white;border-radius:20px;background:#ffffff55}}h1{{line-height:1.15}}label,input{{display:block}}input{{box-sizing:border-box;width:100%;margin:8px 0 18px;padding:12px;border:1px solid #879eb4;border-radius:8px;font:inherit}}button,a{{display:inline-block;padding:10px 14px;border:0;border-radius:8px;background:#203d59;color:white;text-decoration:none;font:inherit}}p{{color:#40556a}}</style><main><h1>Аналитика владельца</h1><section><form method="post" action="/admin/analytics"><input type="hidden" name="token" value="{TOKEN}"><label for="measurement">Идентификатор веб-потока GA4</label><input id="measurement" name="measurement" value="{value}" placeholder="G-XXXXXXXXXX" maxlength="32" autocomplete="off"><button>Сохранить настройки</button></form><p>Пустое поле отключает подключение аналитики. Сохранённый идентификатор применяется к сайту после обновления страницы.</p></section><p>Отчёты доступны в Google Analytics после входа в аккаунт владельца. Контактные данные и текст предложений в пользовательские события не включаются.</p><a href="https://analytics.google.com/" target="_blank" rel="noreferrer">Открыть Google Analytics</a> <a href="/">Открыть сайт</a></main></html>''')
            return
        if route in ('/', '/index.html'):
            source = (WEB / 'index.html').read_text()
            config = '<script>window.PORTFOLIO_CONFIG=' + json.dumps({'ga4': measurement_id()}) + ';</script>'
            source = source.replace('<head>', '<head>' + config, 1)
            source = source.replace('/premium-digital-portfolio-2026/docs/', '/').replace('/premium-digital-portfolio-2026/', '/')
            self.reply(source)
            return
        target = (WEB / route.lstrip('/')).resolve()
        if route.startswith('/assets/') and target.is_relative_to(WEB / 'assets') and target.is_file():
            if self.command == "HEAD":
                super().do_HEAD()
            else:
                super().do_GET()
            return
        self.send_error(404)

    def do_HEAD(self):
        self.do_GET()

    def do_POST(self):
        if urlsplit(self.path).path != '/admin/analytics':
            self.send_error(404)
            return
        if not self.owner():
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            self.send_error(400)
            return
        if not 0 < length <= 2048:
            self.send_error(413)
            return
        try:
            fields = parse_qs(self.rfile.read(length).decode('utf-8'), keep_blank_values=True)
        except UnicodeError:
            self.send_error(400)
            return
        if not hmac.compare_digest(fields.get('token', [''])[0], TOKEN):
            self.send_error(403)
            return
        value = fields.get('measurement', [''])[0].strip()
        if value and not re.fullmatch(r'G-[A-Z0-9]{4,30}', value):
            self.reply('Проверьте формат идентификатора GA4.', 400, 'text/plain; charset=utf-8')
            return
        save_measurement(value)
        self.send_response(303)
        self.send_header('Location', '/admin/analytics')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()


if __name__ == '__main__':
    port = int(os.environ.get('PORT', '4390'))
    host = os.environ.get('PORTFOLIO_BIND', '127.0.0.1')
    print(f'Site: http://{host}:{port}/')
    print(f'Owner settings: http://{host}:{port}/admin/analytics')
    print(f'Owner login: {USERNAME}')
    if not os.environ.get('PORTFOLIO_ADMIN_PASSWORD'):
        print(f'Password file: {PRIVATE / "password.txt"}')
    ThreadingHTTPServer((host, port), Handler).serve_forever()
