from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from ipaddress import ip_address,ip_network
import socket
page=Path(__file__).with_name('player.html').read_bytes()
def private(ip):
    return any(ip_address(ip) in ip_network(n) for n in ['192.168.0.0/16','10.0.0.0/8','172.16.0.0/12','127.0.0.0/8'])
class Player(BaseHTTPRequestHandler):
    def do_GET(self):
        if not private(self.client_address[0]) or self.path!='/player.html':
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(page)))
        self.send_header('Referrer-Policy','strict-origin-when-cross-origin')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(page)
if __name__=='__main__':
    server=ThreadingHTTPServer(('0.0.0.0',8787),Player)
    print('DM-tv 10 - keep this window open on your home network.')
    print('Enter laptop Wi-Fi IP in Settings > Player host on TV')
    for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
        if private(ip) and not ip.startswith('127.'):print(ip)
    print('If unsure, check Wi-Fi IPv4 via ipconfig. Ctrl+C stops the server.')
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
