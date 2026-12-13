import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHOOL_DIR = path.resolve(__dirname, "..");
const ROOT_DIR = path.resolve(SCHOOL_DIR, "..");
const WEB_DIR = path.join(ROOT_DIR, "web");
const PUBLIC_DIR = path.join(SCHOOL_DIR, "public");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(from, to) {
  ensureDir(path.dirname(to));
  fs.copyFileSync(from, to);
  console.log(`copied ${path.relative(ROOT_DIR, from)} -> ${path.relative(ROOT_DIR, to)}`);
}

function transformModule(html, filename) {
  let output = html;

  output = output.replace(
    '<link rel="stylesheet" href="../css/style.css">',
    '<link rel="stylesheet" href="../css/style.css">\n  <link rel="stylesheet" href="../css/school.css">'
  );

  output = output.replace(
    '<script src="../js/main.js" defer></script>',
    '<script src="../js/main.js" defer></script>\n  <script src="../js/school.js" defer></script>'
  );

  output = output.replace(
    "<small>和 AI 做朋友，也做它的教练</small>",
    "<small>AI 小课堂 · 校园版</small>"
  );

  output = output.replace(/ · AI 小课堂<\/title>/, " · AI 小课堂（校园版）</title>");

  output = output.replace(
    /<nav class="site-nav" aria-label="主导航">[\s\S]*?<\/nav>/,
    `<nav class="site-nav" aria-label="主导航">
        <ul>
          <li><a href="../index.html">课堂首页</a></li>
          <li><a href="1-effective.html">四个模块</a></li>
          <li><a href="../index.html#join">加入课堂</a></li>
        </ul>
      </nav>`
  );

  output = output.replace(
    '<li><a href="../index.html#modules">四个模块</a></li>',
    '<li><a href="1-effective.html">四个模块</a></li>'
  );

  output = output.replace(
    '<span><small>完成四个模块后</small>看看我的进度</span>',
    '<span><small>完成四个模块后</small>返回课堂首页</span>'
  );
  output = output.replace(
    'href="../index.html#progress"',
    'href="../index.html"'
  );

  output = output.replace(
    /<h3>关于<\/h3>\s*<ul>[\s\S]*?<\/ul>/,
    `<h3>关于</h3>
          <ul>
            <li><a href="../index.html">课堂首页</a></li>
            <li><a href="../index.html#join">加入课堂</a></li>
          </ul>`
  );

  output = output.replace(
    "<p>AI 小课堂是一个免费的 AI 素养学习网站，帮助小学生有效、批判、负责任地使用 AI，并保持独立思考。</p>",
    "<p>AI 小课堂校园版：学生在局域网内学习，数据保存在老师电脑上。</p>"
  );

  output = output.replace(
    /<p class="footer-bottom">© <span data-year>2026<\/span> AI 小课堂 · 网站本身不收集个人信息 · 不连接真实 AI<\/p>/,
    '<p class="footer-bottom">© <span data-year>2026</span> AI 小课堂 · 校园版 · 数据保存在老师电脑上</p>'
  );

  output = output.replace(
    "<!DOCTYPE html>",
    `<!DOCTYPE html>\n<!-- 由 school/tools/sync-content.mjs 从 ${filename} 生成，请改 web/ 后重新同步。 -->`
  );

  return output;
}

ensureDir(PUBLIC_DIR);
ensureDir(path.join(PUBLIC_DIR, "modules"));

copyFile(path.join(WEB_DIR, "css", "style.css"), path.join(PUBLIC_DIR, "css", "style.css"));
copyFile(path.join(WEB_DIR, "js", "main.js"), path.join(PUBLIC_DIR, "js", "main.js"));
copyFile(path.join(WEB_DIR, "images", "mascot.svg"), path.join(PUBLIC_DIR, "images", "mascot.svg"));

const moduleDir = path.join(WEB_DIR, "modules");
fs.readdirSync(moduleDir)
  .filter((name) => name.endsWith(".html"))
  .forEach((name) => {
    const source = fs.readFileSync(path.join(moduleDir, name), "utf8");
    const output = transformModule(source, `web/modules/${name}`);
    fs.writeFileSync(path.join(PUBLIC_DIR, "modules", name), output, "utf8");
    console.log(`synced web/modules/${name} -> school/public/modules/${name}`);
  });

console.log("School content sync complete.");
