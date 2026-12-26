// Аудит мёртвого кода: ищет CSS-классы, которых нет ни в разметке, ни в
// скрипте, и классы в разметке, для которых нет ни одного правила.
//
// Запуск из корня проекта:  node tools/audit.js
// Ничего не меняет — только печатает отчёт. Пустые списки означают,
// что проект чист.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const files = fs.readdirSync(path.join(root, 'src'), { recursive: true });
const collect = extension => files.filter(file => extension.test(file)).map(file => read(path.join('src', file))).join('\n');
const html = read('index.html');
const js = collect(/\.tsx?$/);
const rawCss = collect(/\.css$/);
// Комментарии и url(...) не содержат селекторов: url("images/x.webp")
// иначе принимался бы за класс .webp.
const css = rawCss
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/url\([^)]*\)/g, "url()");

// ── Классы, реально задействованные ─────────────────────────────
const used = new Set();

// В разметке
for (const m of html.matchAll(/class="([^"]+)"/g)) {
  m[1].split(/\s+/).forEach((c) => c && used.add(c));
}

// В скрипте — только там, где имя класса стоит в API классов или в селекторе.
// Просто строковые литералы не считаются: иначе каждое слово из JS
// («click», «filter») попадало бы в список и засоряло отчёт.

// className / classList: строка целиком состоит из имён классов.
const jsClassLists = [
  /className\s*=\s*['"]([^'"]+)['"]/g,
  /classList\.(?:add|remove|toggle|contains)\(\s*['"]([^'"]+)['"]/g,
];
for (const re of jsClassLists) {
  for (const m of js.matchAll(re)) m[1].split(/\s+/).forEach((c) => c && used.add(c));
}

// Селекторы: берём только то, что стоит после точки. Теги («a», «button»)
// и id («#theme-toggle») классами не являются.
const jsSelectors = [
  /querySelector(?:All)?\(\s*['"]([^'"]+)['"]/g,
  /\.matches\(\s*['"]([^'"]+)['"]/g,
  /\.closest\(\s*['"]([^'"]+)['"]/g,
];
// Классы, которые скрипт ищет селектором, — крючки для логики. Стили им
// не обязательны, поэтому в список «без стилей» они не попадают.
const jsHooks = new Set();
for (const re of jsSelectors) {
  for (const m of js.matchAll(re)) {
    for (const c of m[1].matchAll(/\.([a-zA-Z_][\w-]*)/g)) {
      used.add(c[1]);
      jsHooks.add(c[1]);
    }
  }
}

// Классы, которые скрипт собирает в innerHTML-шаблоне просмотрщика
for (const m of js.matchAll(/class="([^"]+)"/g)) {
  m[1].split(/\s+/).forEach((c) => c && used.add(c));
}

// Состояния, которые вешает скрипт или сама страница — стилей у них может
// не быть, и это нормально.
const stateClasses = /^(theme-dark|open|is-[\w-]+)$/;

// ── Классы, на которые ссылается CSS ──────────────────────────────
const styled = new Set();
for (const m of css.matchAll(/\.([a-zA-Z_][\w-]*)/g)) styled.add(m[1]);

// ── Отчёт ─────────────────────────────────────────────────────────
const deadCss = [...styled].filter((c) => !used.has(c) && !js.includes(c) && !c.startsWith('specular-button--')).sort();
const unstyled = [...used]
  .filter((c) => !styled.has(c) && !stateClasses.test(c) && !jsHooks.has(c))
  .sort();

const list = (arr) => (arr.length ? arr.map((c) => "  ." + c).join("\n") : "  (нет)");

console.log("CSS-правила, чьи классы нигде не используются:");
console.log(list(deadCss));
console.log("\nКлассы в разметке или скрипте, у которых нет стилей:");
console.log(list(unstyled));

// ── Картинки без ссылок ───────────────────────────────────────────
const imagesDir = path.join(root, "images");
if (fs.existsSync(imagesDir)) {
  const referenced = new Set(
    [...(html + rawCss + js).matchAll(/images\/([\w.-]+)/g)].map((m) => m[1])
  );
  const orphans = fs.readdirSync(imagesDir).filter((f) => !referenced.has(f));
  console.log("\nФайлы в images/, на которые никто не ссылается:");
  console.log(orphans.length ? orphans.map((f) => "  " + f).join("\n") : "  (нет)");
}

const total = deadCss.length + unstyled.length;
console.log(`\nЗамечаний по классам: ${total}${total ? "" : ""}`);
