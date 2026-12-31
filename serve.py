"""Shares Otter Cove with other devices on the same Wi-Fi.  Run: python3 serve.py [port]"""
import functools
import http.server
import os
import socket
import sys


class Server(http.server.ThreadingHTTPServer):
    # The default queue of 5 drops requests when a page loads many files at once.
    request_queue_size = 128


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")  # tablets pick up edits straight away
        super().end_headers()

    def log_message(self, *args):
        pass


def wifi_address():
    # Finds this computer's own address. Connecting a UDP socket sends no data.
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 9))
            return s.getsockname()[0]
        except OSError:
            return "localhost"


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    folder = os.path.dirname(os.path.abspath(__file__))
    with Server(("", port), functools.partial(Handler, directory=folder)) as server:
        print(f"On this computer: http://localhost:{port}")
        print(f"On a tablet:      http://{wifi_address()}:{port}")
        print("Press Control-C to stop.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
