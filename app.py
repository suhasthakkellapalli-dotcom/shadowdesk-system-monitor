import time
import psutil

from flask import Flask, request

app = Flask(__name__, static_folder='public', static_url_path='')


@app.before_request
def local_only():
    if request.host != '127.0.0.1:4318' or request.headers.get('Sec-Fetch-Site') == 'cross-site' and request.path.startswith('/api'):
        return {'error': 'Local requests only'}, 403


@app.after_request
def headers(response):
    response.headers['Cache-Control'] = 'no-store'
    response.headers['Referrer-Policy'] = 'no-referrer'
    response.headers['Content-Security-Policy'] = "default-src 'self'; frame-ancestors 'none'; base-uri 'none'"
    return response


@app.get('/')
def index():
    return app.send_static_file('index.html')



@app.get('/api/metrics')
def metrics():
    before = psutil.net_io_counters()
    start = time.monotonic()
    cpu = psutil.cpu_percent(interval=0.35)
    after = psutil.net_io_counters()
    elapsed = time.monotonic() - start

    def rate(field):
        delta = getattr(after, field, 0) - getattr(before, field, 0)
        return round(max(0, delta) / elapsed / 1024, 1)

    memory = psutil.virtual_memory()
    processes = []
    for proc in psutil.process_iter(['pid', 'name', 'memory_info']):
        info = proc.info
        if info['memory_info'] and info['name']:
            processes.append(dict(pid=info['pid'], name=info['name'],
                                  memory=round(info['memory_info'].rss / 2**20, 1)))
    processes.sort(key=lambda row: row['memory'], reverse=True)
    return dict(cpu=cpu, cores=psutil.cpu_count(), ram=memory.percent,
                free=round(memory.available / 2**30, 1), down=rate('bytes_recv'),
                up=rate('bytes_sent'), processes=processes[:12])


if __name__ == "__main__":
    app.run(port=4318)
