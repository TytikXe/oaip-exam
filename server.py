#!/usr/bin/env python3
# Простой HTTP сервер для локального тестирования

import http.server
import socketserver
import os
import webbrowser
from pathlib import Path

PORT = 8000
DIRECTORY = r"C:\MainMalbara\Бгуир\Экзы\ОАиП"

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

os.chdir(DIRECTORY)

try:
    with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
        url = f"http://localhost:{PORT}/index.html"
        print(f"✅ Сервер запущен на {url}")
        print(f"📁 Директория: {DIRECTORY}")
        print(f"⌨️  Нажмите Ctrl+C для остановки\n")
        
        # Автоматически открыть браузер
        webbrowser.open(url)
        
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\n❌ Сервер остановлен")
except Exception as e:
    print(f"❌ Ошибка: {e}")
