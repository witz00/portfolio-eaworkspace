// Запуск из Start-Codex.ps1 или вручную: node tools/start-dev.js.
// Проверяет проект и готовность сервера, не завершает чужие процессы.
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8000;
const ROOT = path.join(__dirname, '..');
const URL = 'http://localhost:' + PORT;

function probe() {
  return new Promise((resolve, reject) => {
    const req = http.get(URL + '/__project', { family: 4, timeout: 1500 }, res => {
      let data = '';
      res.on('data', chunk => {
        data += chunk;
        if (data.length > 16384) req.destroy(new Error('Unexpected response'));
      });
      res.on('error', reject);
      res.on('end', () => {
        try {
          const info = JSON.parse(data);
          resolve(res.statusCode === 200 && info.root === ROOT && info.name === 'eaworkspace');
        } catch (_) { resolve(false); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('Server probe timeout')));
    req.on('error', reject);
  });
}

async function main() {
  try {
    if (await probe()) {
      console.log('localhost проекта уже работает: ' + URL);
      return;
    }
    throw new Error('Порт 8000 занят другим сервером. Освободите его и повторите запуск.');
  } catch (err) {
    if (err.code !== 'ECONNREFUSED') throw err;
  }
  const child = spawn(process.execPath, [path.join(__dirname, 'dev-server.js'), ROOT, String(PORT)], {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  let spawnError;
  child.on('error', err => { spawnError = err; });
  child.unref();
  for (let attempt = 0; attempt < 30; attempt++) {
    if (spawnError) throw spawnError;
    await new Promise(resolve => setTimeout(resolve, 100));
    try {
      if (await probe()) {
        console.log('localhost проекта запущен: ' + URL);
        return;
      }
    } catch (_) {}
  }
  throw new Error('Сервер не готов. Запустите node tools/dev-server.js для диагностики.');
}

main().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
