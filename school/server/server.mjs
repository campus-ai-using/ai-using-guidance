import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { Store } from "./store.mjs";

const NODE_MAJOR = Number(process.versions.node.split(".")[0]);
if (NODE_MAJOR < 18) {
  console.error(`当前 Node.js 版本是 ${process.version}，需要 18 或更高版本。`);
  console.error("请安装新版 Node.js，或重新运行启动器。");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHOOL_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(SCHOOL_DIR, "public");
const DATA_DIR = path.join(SCHOOL_DIR, "data");
const PORT = Number(process.env.PORT) || 3210;
const HOST = process.env.HOST || "0.0.0.0";
const TEACHER_COOKIE = "teacher_session";
const TEACHER_TTL_MS = 12 * 60 * 60 * 1000;

const store = new Store(DATA_DIR);
const teacherTokens = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".csv": "text/csv; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function nowIso() {
  return new Date().toISOString();
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function safeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

function issueTeacherToken() {
  const token = crypto.randomBytes(32).toString("hex");
  teacherTokens.set(token, Date.now() + TEACHER_TTL_MS);
  return token;
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};
  header.split(";").forEach((part) => {
    const index = part.indexOf("=");
    if (index === -1) {
      return;
    }
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(value);
    }
  });
  return cookies;
}

function teacherToken(req) {
  return parseCookies(req)[TEACHER_COOKIE] || "";
}

function isTeacher(req) {
  const token = teacherToken(req);
  const expiresAt = teacherTokens.get(token);
  if (!expiresAt) {
    return false;
  }
  if (expiresAt < Date.now()) {
    teacherTokens.delete(token);
    return false;
  }
  return true;
}

function isLocalRequest(req) {
  const address = req.socket.remoteAddress || "";
  return (
    address === "127.0.0.1" ||
    address === "::1" ||
    address === "::ffff:127.0.0.1"
  );
}

function wantsEnglish(req) {
  return String(req.headers["accept-language"] || "")
    .toLowerCase()
    .startsWith("en");
}

function msg(req, zh, en) {
  return wantsEnglish(req) ? en : zh;
}

const JOIN_ERRORS_EN = {
  "请填写课堂码和匿名编号":
    "Please enter the class code and anonymous code.",
  "课堂码不存在，请向老师确认":
    "Class code not found. Please check with your teacher.",
  "匿名编号不在这个课堂里，请向老师确认":
    "That anonymous code is not in this class. Please check with your teacher."
};

const ATTEMPT_ERRORS_EN = {
  "登录状态已失效，请重新加入课堂":
    "Your session has expired. Please join the class again.",
  "模块编号不正确": "Invalid module number."
};

function studentToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return String(req.headers["x-student-token"] || "").trim();
}

function setTeacherCookie(res, token) {
  const cookie = `${TEACHER_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(
    TEACHER_TTL_MS / 1000
  )}`;
  res.setHeader("Set-Cookie", cookie);
}

function clearTeacherCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${TEACHER_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
  );
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function sendCsv(res, filename, csv) {
  const body = String(csv || "");
  res.writeHead(200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new Error(msg(req, "请求内容太大", "Request body is too large")));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error(msg(req, "请求格式不正确", "Invalid request format")));
      }
    });
    req.on("error", reject);
  });
}

function lanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  Object.keys(interfaces).forEach((name) => {
    (interfaces[name] || []).forEach((item) => {
      if (item.family === "IPv4" && !item.internal) {
        if (
          item.address.startsWith("169.254.") ||
          item.address.startsWith("198.18.") ||
          item.address.startsWith("198.19.")
        ) {
          return;
        }
        urls.push(`http://${item.address}:${port}`);
      }
    });
  });
  return urls;
}

function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (error) {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  if (decoded === "/teacher") {
    decoded = "/teacher/";
  }
  if (decoded.endsWith("/")) {
    decoded += "index.html";
  }

  const filePath = path.normalize(path.join(PUBLIC_DIR, decoded));
  if (
    filePath !== PUBLIC_DIR &&
    !filePath.startsWith(PUBLIC_DIR + path.sep)
  ) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("没有找到这个页面");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

async function handleApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, { ok: true, time: nowIso() });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/teacher/status") {
    sendJson(res, 200, {
      setupRequired: !store.hasPassword(),
      canSetup: isLocalRequest(req),
      authenticated: isTeacher(req),
      lanUrls: lanUrls(PORT)
    });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/teacher/setup") {
    if (!isLocalRequest(req)) {
      sendJson(res, 403, {
        error: msg(
          req,
          "首次设置需要在老师电脑上完成，请回到启动服务的电脑操作",
          "First-time setup must be completed on the teacher's computer."
        )
      });
      return true;
    }

    if (store.hasPassword()) {
      sendJson(res, 409, {
        error: msg(
          req,
          "老师密码已经设置过了，请直接登录",
          "The teacher password has already been set. Please sign in."
        )
      });
      return true;
    }

    const body = await readJsonBody(req);
    const password = String(body.password || "");
    if (password.length < 6) {
      sendJson(res, 400, {
        error: msg(req, "密码至少需要 6 位", "Password must be at least 6 characters.")
      });
      return true;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    store.setPassword(hashPassword(password, salt), salt);
    const token = issueTeacherToken();
    setTeacherCookie(res, token);
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/teacher/login") {
    if (!store.hasPassword()) {
      sendJson(res, 409, {
        error: msg(
          req,
          "还没有设置老师密码，请先完成首次设置",
          "The teacher password has not been set. Complete first-time setup first."
        )
      });
      return true;
    }

    const body = await readJsonBody(req);
    const password = String(body.password || "");
    const salt = store.data.settings.salt;
    const expected = store.data.settings.passwordHash;
    const actual = hashPassword(password, salt);

    if (!safeEqualHex(actual, expected)) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      sendJson(res, 401, {
        error: msg(req, "密码不正确", "Incorrect password.")
      });
      return true;
    }

    const token = issueTeacherToken();
    setTeacherCookie(res, token);
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/teacher/logout") {
    const token = teacherToken(req);
    teacherTokens.delete(token);
    clearTeacherCookie(res);
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (pathname.startsWith("/api/teacher/") && !isTeacher(req)) {
    sendJson(res, 401, {
      error: msg(req, "请先登录老师后台", "Please sign in to the teacher dashboard first.")
    });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/teacher/sessions") {
    sendJson(res, 200, { sessions: store.getSessions() });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/teacher/sessions") {
    const body = await readJsonBody(req);
    const created = store.createSession(body.name, body.studentCount);
    sendJson(res, 201, created);
    return true;
  }

  const sessionMatch = pathname.match(
    /^\/api\/teacher\/sessions\/(\d+)(?:\/(export\/(?:scores|attempts)\.csv))?$/
  );
  if (sessionMatch) {
    const sessionId = Number(sessionMatch[1]);
    const exportKind = sessionMatch[2];

    if (req.method === "GET" && !exportKind) {
      const data = store.getSession(sessionId);
      if (!data) {
        sendJson(res, 404, {
          error: msg(req, "课堂不存在", "Class not found.")
        });
        return true;
      }
      sendJson(res, 200, { ...data, lanUrls: lanUrls(PORT) });
      return true;
    }

    if (req.method === "GET" && exportKind) {
      const data = store.getSession(sessionId);
      if (!data) {
        sendJson(res, 404, {
          error: msg(req, "课堂不存在", "Class not found.")
        });
        return true;
      }
      if (exportKind === "export/scores.csv") {
        sendCsv(
          res,
          `class-${sessionId}-scores.csv`,
          store.exportScoresCsv(sessionId)
        );
      } else {
        sendCsv(
          res,
          `class-${sessionId}-attempts.csv`,
          store.exportAttemptsCsv(sessionId)
        );
      }
      return true;
    }
  }

  if (req.method === "POST" && pathname === "/api/join") {
    const body = await readJsonBody(req);
    try {
      const result = store.join(body.sessionCode, body.studentCode);
      sendJson(res, 200, result);
    } catch (error) {
      const message = wantsEnglish(req)
        ? JOIN_ERRORS_EN[error.message] ||
          "Could not join. Please check the class code and anonymous code."
        : error.message;
      sendJson(res, 400, { error: message });
    }
    return true;
  }

  if (req.method === "GET" && pathname === "/api/student/me") {
    const data = store.getStudentAttempts(studentToken(req));
    if (!data) {
      sendJson(res, 401, {
        error: msg(
          req,
          "登录状态已失效，请重新加入课堂",
          "Your session has expired. Please join the class again."
        )
      });
      return true;
    }
    sendJson(res, 200, data);
    return true;
  }

  if (req.method === "POST" && pathname === "/api/attempts") {
    try {
      const body = await readJsonBody(req);
      const attempt = store.saveAttempt(studentToken(req), body);
      sendJson(res, 201, { ok: true, attempt });
    } catch (error) {
      const message = wantsEnglish(req)
        ? ATTEMPT_ERRORS_EN[error.message] ||
          "Could not save the answer. Please try again."
        : error.message;
      sendJson(res, 400, { error: message });
    }
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const handled = await handleApi(req, res, url.pathname);
    if (handled) {
      return;
    }
    serveStatic(req, res, url.pathname);
  } catch (error) {
    console.error("[server]", error);
    if (!res.headersSent) {
      sendJson(res, 500, {
        error: msg(
          req,
          "服务器出错了，请查看启动窗口的提示",
          "The server encountered an error. Check the launch window for details."
        )
      });
    } else {
      res.end();
    }
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`端口 ${PORT} 已被占用。`);
    console.error("请关闭占用该端口的程序，或用 PORT=3211 重新启动。");
  } else {
    console.error("服务器启动失败：", error);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  const urls = lanUrls(PORT);
  console.log("");
  console.log("========================================");
  console.log("  AI 小课堂 · 校园版");
  console.log("========================================");
  console.log(`老师后台：http://localhost:${PORT}/teacher/`);
  console.log(`学生入口：http://localhost:${PORT}/`);
  if (urls.length) {
    console.log("");
    console.log("同一 Wi-Fi 下的学生 / 老师可以访问：");
    urls.forEach((url) => console.log(`  ${url}/`));
  } else {
    console.log("未找到局域网地址，请确认电脑已连接 Wi-Fi 或网线。");
  }
  console.log("");
  console.log("按 Ctrl+C 可以停止服务。");
  console.log("");
});
