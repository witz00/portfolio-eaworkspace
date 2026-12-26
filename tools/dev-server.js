// Локальный сервер с автоперезагрузкой.
// HTML на лету получает крошечный клиент, который слушает SSE и перезагружает
// вкладку, когда любой файл проекта меняется.
//
// Запуск вручную из корня проекта:  node tools/dev-server.js
// Start-Codex.ps1 вызывает tools/start-dev.js перед запуском Codex.
const http = require('http');
const fs = require('fs');
const path = require('path');

// По умолчанию корень — папка проекта, на уровень выше tools/.
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const PORT = Number(process.argv[3] || 8000);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon'
};

// Клиент переподключается сам: если сервер перезапустят, вкладка оживёт.
const CLIENT = `<script>
(function () {
  var es = new EventSource('/__reload');
  es.onmessage = function () { location.reload(); };
  es.onerror = function () { setTimeout(function () { location.reload(); }, 2000); };
})();
</script>`;

const clients = new Set();

const server = http.createServer((req, res) => {
  let url;
  try {
    url = decodeURIComponent(req.url.split('?')[0]);
  } catch (_) {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }

  if (url === '/__project') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ name: 'eaworkspace', root: ROOT }));
    return;
  }

  if (url === '/__reload') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });
    res.write('retry: 1000\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  const rel = /^\/(?:dentalcare\/?|triptap\/?|dental-care\.html|triptap\.html)?$/.test(url) ? '/index.html' : url;
  const file = path.join(ROOT, rel);

  // Не выпускаем запросы за пределы папки проекта.
  const relative = path.relative(ROOT, file);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)
      || relative.split(path.sep).some(part => part.startsWith('.'))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found: ' + rel);
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const type = TYPES[ext] || 'application/octet-stream';
    let body = data;
    if (ext === '.html') {
      body = Buffer.from(data.toString('utf8').replace('</body>', CLIENT + '\n</body>'), 'utf8');
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  });
});

// Пачка правок подряд (несколько файлов за секунду) даёт одну перезагрузку.
let timer = null;
const notify = (file) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    console.log('reload: ' + file);
    for (const c of clients) c.write('data: reload\n\n');
  }, 120);
};

for (const dir of [ROOT, path.join(ROOT, 'images'), path.join(ROOT, 'assets', 'js')]) {
  try {
    fs.watch(dir, (_e, f) => {
      if (f && /\.(html|css|js|jpg|jpeg|png|webp|svg)$/i.test(f)) notify(f);
    });
  } catch (_) {}
}

// Порт уже занят — значит, сервер работает с прошлого запуска. Второй
// экземпляр не нужен: тихо выходим, а не падаем с ошибкой.
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log('dev server: порт ' + PORT + ' уже занят, второй экземпляр не нужен');
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('dev server: http://127.0.0.1:' + PORT + ' (root: ' + ROOT + ')');
});
