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

function transformChinese(html, filename) {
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
          <li><a href="../en/modules/${filename}" hreflang="en" lang="en">English</a></li>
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
    `<!DOCTYPE html>\n<!-- 由 school/tools/sync-content.mjs 从 web/modules/${filename} 生成，请改 web/ 后重新同步。 -->`
  );

  return output;
}

function transformEnglish(html, filename) {
  let output = html;

  output = output.replace(
    '<link rel="stylesheet" href="../../css/style.css">',
    '<link rel="stylesheet" href="../../css/style.css">\n  <link rel="stylesheet" href="../../css/school.css">'
  );
  output = output.replace(
    '<script src="../../js/main.js" defer></script>',
    '<script src="../../js/main.js" defer></script>\n  <script src="../../js/school.js" defer></script>'
  );
  output = output.replace(
    "<small>Be a friend to AI—and its coach</small>",
    "<small>Campus Edition · Be a friend to AI—and its coach</small>"
  );
  output = output.replace(
    / · AI Classroom<\/title>/,
    " · AI Classroom (Campus edition)</title>"
  );
  output = output.replace(
    /<nav class="site-nav" aria-label="Main navigation">[\s\S]*?<\/nav>/,
    `<nav class="site-nav" aria-label="Main navigation">
        <ul>
          <li><a href="../index.html">Class home</a></li>
          <li><a href="1-effective.html">Four modules</a></li>
          <li><a href="../index.html#join">Join class</a></li>
          <li><a href="../../modules/${filename}" hreflang="zh-CN" lang="zh-CN">中文</a></li>
        </ul>
      </nav>`
  );
  output = output.replace(
    '<li><a href="../index.html#modules">Four modules</a></li>',
    '<li><a href="1-effective.html">Four modules</a></li>'
  );
  output = output.replace(
    '<span><small>After four modules</small>Check my progress</span>',
    '<span><small>After four modules</small>Back to class home</span>'
  );
  output = output.replace(
    'href="../index.html#progress"',
    'href="../index.html"'
  );
  output = output.replace(
    /<h3>About<\/h3>\s*<ul>[\s\S]*?<\/ul>/,
    `<h3>About</h3>
          <ul>
            <li><a href="../index.html">Class home</a></li>
            <li><a href="../index.html#join">Join class</a></li>
          </ul>`
  );
  output = output.replace(
    "<p>AI Classroom is a free AI literacy website that helps primary school students use AI effectively, critically, and responsibly while thinking independently.</p>",
    "<p>The AI Classroom Campus Edition runs on the teacher's computer over the local network and keeps class data on that computer.</p>"
  );
  output = output.replace(
    /<p class="footer-bottom">© <span data-year>2026<\/span> AI Classroom · The site itself does not collect personal information · No live AI<\/p>/,
    '<p class="footer-bottom">© <span data-year>2026</span> AI Classroom · Campus Edition · Data stays on the teacher\'s computer</p>'
  );
  output = output.replace(
    "<!DOCTYPE html>",
    `<!DOCTYPE html>\n<!-- Generated from web/en/modules/${filename} by school/tools/sync-content.mjs. Edit web/ and re-sync. -->`
  );

  return output;
}

function syncModules(sourceDir, targetDir, transform) {
  ensureDir(targetDir);
  fs.readdirSync(sourceDir)
    .filter((name) => name.endsWith(".html"))
    .forEach((name) => {
      const source = fs.readFileSync(path.join(sourceDir, name), "utf8");
      const output = transform(source, name);
      fs.writeFileSync(path.join(targetDir, name), output, "utf8");
      console.log(`synced ${path.relative(ROOT_DIR, path.join(sourceDir, name))} -> ${path.relative(ROOT_DIR, path.join(targetDir, name))}`);
    });
}

ensureDir(PUBLIC_DIR);

copyFile(path.join(WEB_DIR, "css", "style.css"), path.join(PUBLIC_DIR, "css", "style.css"));
copyFile(path.join(WEB_DIR, "js", "main.js"), path.join(PUBLIC_DIR, "js", "main.js"));
copyFile(path.join(WEB_DIR, "images", "mascot.svg"), path.join(PUBLIC_DIR, "images", "mascot.svg"));

syncModules(
  path.join(WEB_DIR, "modules"),
  path.join(PUBLIC_DIR, "modules"),
  transformChinese
);

syncModules(
  path.join(WEB_DIR, "en", "modules"),
  path.join(PUBLIC_DIR, "en", "modules"),
  transformEnglish
);

console.log("School content sync complete.");
