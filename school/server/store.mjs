import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function nowIso() {
  return new Date().toISOString();
}

function freshData() {
  return {
    version: 1,
    createdAt: nowIso(),
    settings: {
      passwordHash: null,
      salt: null,
      createdAt: null
    },
    sessions: [],
    students: [],
    attempts: []
  };
}

function normalizeData(value) {
  const data = value && typeof value === "object" ? value : {};
  return {
    version: 1,
    createdAt: typeof data.createdAt === "string" ? data.createdAt : nowIso(),
    settings:
      data.settings && typeof data.settings === "object"
        ? {
            passwordHash:
              typeof data.settings.passwordHash === "string"
                ? data.settings.passwordHash
                : null,
            salt:
              typeof data.settings.salt === "string"
                ? data.settings.salt
                : null,
            createdAt:
              typeof data.settings.createdAt === "string"
                ? data.settings.createdAt
                : null
          }
        : { passwordHash: null, salt: null, createdAt: null },
    sessions: Array.isArray(data.sessions) ? data.sessions : [],
    students: Array.isArray(data.students) ? data.students : [],
    attempts: Array.isArray(data.attempts) ? data.attempts : []
  };
}

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function padCode(number) {
  return String(number).padStart(2, "0");
}

function randomToken() {
  return crypto.randomBytes(32).toString("hex");
}

function uniqueSessionCode(sessions) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    let code = "";
    for (let i = 0; i < 6; i += 1) {
      code += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
    }
    if (!sessions.some((session) => session.code === code)) {
      return code;
    }
  }
  throw new Error("无法生成课堂码，请重试");
}

function publicStudent(student) {
  return {
    id: student.id,
    code: student.code,
    joined: Boolean(student.joinedAt),
    joinedAt: student.joinedAt || null,
    lastSeen: student.lastSeen || null
  };
}

function latestAttempts(attempts) {
  const map = {};
  attempts
    .slice()
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
    .forEach((attempt) => {
      map[`${attempt.module}-${attempt.stage}`] = attempt;
    });
  return map;
}

function csvCell(value) {
  const text = String(value == null ? "" : value).replace(/\r?\n/g, " ");
  return `"${text.replace(/"/g, '""')}"`;
}

function answerSummary(answers) {
  if (!Array.isArray(answers)) {
    return "";
  }
  return answers
    .map((answer) => {
      const mark = answer.correct ? "正确" : "错误";
      return `Q${answer.question}: ${answer.text || answer.value || ""}（${mark}）`;
    })
    .join(" | ");
}

export class Store {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.file = path.join(dataDir, "school-data.json");
    this.tmpFile = `${this.file}.tmp`;
    fs.mkdirSync(dataDir, { recursive: true });
    this.data = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.file)) {
        return normalizeData(JSON.parse(fs.readFileSync(this.file, "utf8")));
      }
    } catch (error) {
      console.error("[store] 数据文件读取失败，将使用空数据：", error.message);
    }

    const data = freshData();
    this.write(data);
    return data;
  }

  write(data = this.data) {
    fs.writeFileSync(this.tmpFile, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(this.tmpFile, this.file);
  }

  save() {
    this.write(this.data);
  }

  hasPassword() {
    return Boolean(this.data.settings.passwordHash && this.data.settings.salt);
  }

  setPassword(passwordHash, salt) {
    this.data.settings.passwordHash = passwordHash;
    this.data.settings.salt = salt;
    this.data.settings.createdAt = nowIso();
    this.save();
  }

  createSession(name, studentCount) {
    const count = Math.max(1, Math.min(100, Number(studentCount) || 30));
    const session = {
      id: nextId(this.data.sessions),
      name: String(name || "").trim().slice(0, 60) || "未命名课堂",
      code: uniqueSessionCode(this.data.sessions),
      studentCount: count,
      createdAt: nowIso(),
      archived: false
    };

    this.data.sessions.push(session);

    let studentId = nextId(this.data.students);
    for (let i = 1; i <= count; i += 1) {
      this.data.students.push({
        id: studentId,
        sessionId: session.id,
        code: padCode(i),
        token: null,
        joinedAt: null,
        lastSeen: null
      });
      studentId += 1;
    }

    this.save();
    return this.getSession(session.id);
  }

  getSessions() {
    return this.data.sessions
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((session) => {
        const students = this.data.students.filter(
          (student) => student.sessionId === session.id
        );
        const attempts = this.data.attempts.filter(
          (attempt) => attempt.sessionId === session.id
        );
        return {
          ...session,
          joinedCount: students.filter((student) => student.joinedAt).length,
          attemptCount: attempts.length,
          lastActivity:
            attempts
              .map((attempt) => attempt.createdAt)
              .sort()
              .pop() || null
        };
      });
  }

  getSession(sessionId) {
    const id = Number(sessionId);
    const session = this.data.sessions.find((item) => item.id === id);
    if (!session) {
      return null;
    }

    const students = this.data.students
      .filter((student) => student.sessionId === id)
      .sort((a, b) => String(a.code).localeCompare(String(b.code)))
      .map((student) => {
        const attempts = this.data.attempts
          .filter((attempt) => attempt.studentId === student.id)
          .sort((a, b) =>
            String(a.createdAt).localeCompare(String(b.createdAt))
          );
        return {
          ...publicStudent(student),
          attemptCount: attempts.length,
          latest: latestAttempts(attempts),
          attempts
        };
      });

    return {
      session,
      students
    };
  }

  join(sessionCode, studentCode) {
    const normalizedSession = String(sessionCode || "").trim().toUpperCase();
    const normalizedStudent = String(studentCode || "").trim();

    if (!normalizedSession || !normalizedStudent) {
      throw new Error("请填写课堂码和匿名编号");
    }

    const session = this.data.sessions.find(
      (item) => item.code === normalizedSession && !item.archived
    );
    if (!session) {
      throw new Error("课堂码不存在，请向老师确认");
    }

    const student = this.data.students.find(
      (item) =>
        item.sessionId === session.id &&
        String(item.code).toUpperCase() === normalizedStudent.toUpperCase()
    );
    if (!student) {
      throw new Error("匿名编号不在这个课堂里，请向老师确认");
    }

    if (!student.token) {
      student.token = randomToken();
    }
    if (!student.joinedAt) {
      student.joinedAt = nowIso();
    }
    student.lastSeen = nowIso();
    this.save();

    return {
      token: student.token,
      session: {
        id: session.id,
        name: session.name,
        code: session.code
      },
      student: publicStudent(student)
    };
  }

  findStudentByToken(token) {
    if (!token) {
      return null;
    }
    const student = this.data.students.find((item) => item.token === token);
    if (!student) {
      return null;
    }
    const session = this.data.sessions.find(
      (item) => item.id === student.sessionId
    );
    if (!session) {
      return null;
    }
    return { student, session };
  }

  saveAttempt(token, payload) {
    const found = this.findStudentByToken(token);
    if (!found) {
      throw new Error("登录状态已失效，请重新加入课堂");
    }

    const moduleNumber = Number(payload.module);
    const stage = payload.stage === "pre" ? "pre" : "post";
    const score = Math.max(0, Number(payload.score) || 0);
    const total = Math.max(1, Number(payload.total) || 1);

    if (![1, 2, 3, 4].includes(moduleNumber)) {
      throw new Error("模块编号不正确");
    }

    const attempt = {
      id: nextId(this.data.attempts),
      studentId: found.student.id,
      sessionId: found.session.id,
      module: moduleNumber,
      stage,
      score,
      total,
      answers: Array.isArray(payload.answers) ? payload.answers : [],
      createdAt: nowIso()
    };

    this.data.attempts.push(attempt);
    found.student.lastSeen = nowIso();
    this.save();
    return attempt;
  }

  getStudentAttempts(token) {
    const found = this.findStudentByToken(token);
    if (!found) {
      return null;
    }
    return {
      session: {
        id: found.session.id,
        name: found.session.name,
        code: found.session.code
      },
      student: publicStudent(found.student),
      attempts: this.data.attempts
        .filter((attempt) => attempt.studentId === found.student.id)
        .sort((a, b) =>
          String(a.createdAt).localeCompare(String(b.createdAt))
        )
    };
  }

  exportScoresCsv(sessionId) {
    const data = this.getSession(sessionId);
    if (!data) {
      return null;
    }

    const header = [
      "匿名编号",
      "是否加入",
      "模块1课前",
      "模块1课后",
      "模块2课前",
      "模块2课后",
      "模块3课前",
      "模块3课后",
      "模块4课前",
      "模块4课后",
      "最近活动"
    ];

    const rows = data.students.map((student) => {
      const cells = [student.code, student.joined ? "已加入" : "未加入"];
      for (let module = 1; module <= 4; module += 1) {
        for (const stage of ["pre", "post"]) {
          const attempt = student.latest[`${module}-${stage}`];
          cells.push(attempt ? `${attempt.score}/${attempt.total}` : "");
        }
      }
      cells.push(student.lastSeen || "");
      return cells.map(csvCell).join(",");
    });

    return `\uFEFF${[header.map(csvCell).join(","), ...rows].join("\r\n")}`;
  }

  exportAttemptsCsv(sessionId) {
    const data = this.getSession(sessionId);
    if (!data) {
      return null;
    }

    const header = [
      "匿名编号",
      "模块",
      "阶段",
      "得分",
      "总题数",
      "提交时间",
      "答案"
    ];

    const rows = [];
    data.students.forEach((student) => {
      student.attempts.forEach((attempt) => {
        rows.push(
          [
            student.code,
            `模块 ${attempt.module}`,
            attempt.stage === "pre" ? "课前" : "课后",
            attempt.score,
            attempt.total,
            attempt.createdAt,
            answerSummary(attempt.answers)
          ]
            .map(csvCell)
            .join(",")
        );
      });
    });

    return `\uFEFF${[header.map(csvCell).join(","), ...rows].join("\r\n")}`;
  }
}
