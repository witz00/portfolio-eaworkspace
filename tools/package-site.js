// Publish only the static website, keeping the local server's asset paths.
const { copyFileSync, mkdirSync, readdirSync } = require('node:fs');
const { dirname, join } = require('node:path');

function publish(file) {
  const destination = join('build', file);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(file, destination);
}

for (const file of [
  'index.html',
  'favicon.webp',
  'assets/js/header.js',
  'assets/js/header.css',
  'assets/fonts/fonts.css',
  'assets/fonts/Geist.ttf',
  'assets/fonts/GolosText.ttf',
  'assets/fonts/OFL-Geist.txt',
  'assets/fonts/OFL-GolosText.txt',
]) {
  publish(file);
}

for (const image of readdirSync('images', { recursive: true })) {
  if (/\.(png|webp|jpe?g|avif|svg|gif)$/i.test(image)) publish(join('images', image));
}
