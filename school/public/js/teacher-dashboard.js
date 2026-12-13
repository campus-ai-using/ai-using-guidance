(function () {
  "use strict";

  var state = {
    sessions: [],
    selectedId: null,
    session: null,
    selectedStudentId: null,
    refreshTimer: null,
    lanUrls: []
  };

  var sessionList = document.querySelector("[data-session-list]");
  var sessionEmpty = document.querySelector("[data-session-empty]");
  var emptyState = document.querySelector("[data-empty]");
  var sessionPanel = document.querySelector("[data-session-panel]");
  var toast = document.querySelector("[data-toast]");
  var dialog = document.getElementById("new-session-dialog");
  var newSessionForm = document.getElementById("new-session-form");
  var newSessionError = document.getElementById("new-session-error");

  function showToast(message, isError) {
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.className = "toast" + (isError ? " toast--error" : "");
    toast.hidden = false;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3200);
  }

  function joinBaseUrl() {
    var host = window.location.hostname;
    if (
      (host === "localhost" || host === "127.0.0.1" || host === "::1") &&
      state.lanUrls.length
    ) {
      return state.lanUrls[0].replace(/\/$/, "");
    }
    return window.location.origin;
  }

  function formatTime(value) {
    if (!value) {
      return "—";
    }
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "—";
    }
    return date.toLocaleString("zh-CN", { hour12: false });
  }

  function api(path, options) {
    return fetch(path, options || {}).then(function (response) {
      if (response.status === 401) {
        window.location.href = "index.html";
        throw new Error("请先登录");
      }
      return response.json().then(function (data) {
        if (!response.ok) {
          throw new Error(data.error || "请求失败");
        }
        return data;
      });
    });
  }

  function scorePill(attempt) {
    var span = document.createElement("span");
    span.className = "score-pill";
    if (!attempt) {
      span.classList.add("score-pill--empty");
      span.textContent = "—";
      return span;
    }
    span.textContent = attempt.score + "/" + attempt.total;
    if (attempt.score >= attempt.total) {
      span.classList.add("score-pill--good");
    } else if (attempt.score > 0) {
      span.classList.add("score-pill--mid");
    } else {
      span.classList.add("score-pill--empty");
    }
    return span;
  }

  function renderSessionList() {
    if (!sessionList) {
      return;
    }
    sessionList.textContent = "";

    if (!state.sessions.length) {
      if (sessionEmpty) {
        sessionEmpty.hidden = false;
        sessionEmpty.textContent = "还没有课堂。点击“新建课堂”开始。";
      }
      return;
    }

    if (sessionEmpty) {
      sessionEmpty.hidden = true;
    }

    state.sessions.forEach(function (session) {
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "session-item" + (session.id === state.selectedId ? " is-active" : "");

      var name = document.createElement("strong");
      name.textContent = session.name;

      var meta = document.createElement("small");
      meta.textContent =
        session.code +
        " · 已加入 " +
        session.joinedCount +
        "/" +
        session.studentCount +
        " · 答题 " +
        session.attemptCount;

      button.appendChild(name);
      button.appendChild(meta);
      button.addEventListener("click", function () {
        selectSession(session.id);
      });
      li.appendChild(button);
      sessionList.appendChild(li);
    });
  }

  function renderSummary() {
    if (!state.session) {
      return;
    }
    var session = state.session.session;
    var students = state.session.students;
    var joined = students.filter(function (student) {
      return student.joined;
    }).length;
    var attempts = students.reduce(function (sum, student) {
      return sum + student.attemptCount;
    }, 0);
    var lastActivity = students
      .map(function (student) {
        return student.lastSeen;
      })
      .filter(Boolean)
      .sort()
      .pop();

    document.querySelector("[data-session-name]").textContent = session.name;
    document.querySelector("[data-session-code]").textContent = session.code;
    document.querySelector("[data-summary-students]").textContent =
      students.length + " 人";
    document.querySelector("[data-summary-joined]").textContent =
      joined + " 人";
    document.querySelector("[data-summary-attempts]").textContent =
      attempts + " 次";
    document.querySelector("[data-summary-last]").textContent =
      formatTime(lastActivity);
    document.querySelector("[data-join-url]").textContent =
      joinBaseUrl() + "/";

    var networkHint = document.querySelector("[data-network-hint]");
    if (networkHint) {
      var localOnly =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "::1";
      networkHint.textContent =
        localOnly && !state.lanUrls.length
          ? "没有找到局域网地址。请检查老师电脑是否连接 Wi-Fi 或网线。"
          : "学生需要和老师电脑在同一个 Wi-Fi，使用上面这个网址。";
    }
  }

  function renderCodeGrid() {
    var host = document.querySelector("[data-code-grid]");
    if (!host || !state.session) {
      return;
    }
    host.textContent = "";
    state.session.students.forEach(function (student) {
      var li = document.createElement("li");
      li.textContent = student.code;
      if (student.joined) {
        li.classList.add("is-joined");
        li.title = "已加入";
      } else {
        li.title = "未加入";
      }
      host.appendChild(li);
    });
  }

  function renderStudentRows() {
    var tbody = document.querySelector("[data-student-rows]");
    if (!tbody || !state.session) {
      return;
    }
    tbody.textContent = "";

    state.session.students.forEach(function (student) {
      var tr = document.createElement("tr");

      var code = document.createElement("td");
      code.textContent = student.code;
      tr.appendChild(code);

      var joined = document.createElement("td");
      joined.textContent = student.joined ? "已加入" : "未加入";
      if (!student.joined) {
        joined.className = "muted";
      }
      tr.appendChild(joined);

      for (var module = 1; module <= 4; module += 1) {
        ["pre", "post"].forEach(function (stage) {
          var td = document.createElement("td");
          td.appendChild(scorePill(student.latest[module + "-" + stage]));
          tr.appendChild(td);
        });
      }

      var lastSeen = document.createElement("td");
      lastSeen.textContent = formatTime(student.lastSeen);
      tr.appendChild(lastSeen);

      var detail = document.createElement("td");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn--ghost btn--small";
      button.textContent = "详情";
      button.setAttribute("data-student-id", String(student.id));
      detail.appendChild(button);
      tr.appendChild(detail);

      tbody.appendChild(tr);
    });
  }

  function renderDetail() {
    var panel = document.querySelector("[data-detail]");
    var title = document.querySelector("[data-detail-title]");
    var meta = document.querySelector("[data-detail-meta]");
    var list = document.querySelector("[data-detail-attempts]");
    if (!panel || !state.session) {
      return;
    }

    if (!state.selectedStudentId) {
      panel.hidden = true;
      return;
    }

    var student = state.session.students.find(function (item) {
      return item.id === state.selectedStudentId;
    });
    if (!student) {
      panel.hidden = true;
      return;
    }

    panel.hidden = false;
    title.textContent = "学生 " + student.code + " 的答题详情";
    meta.textContent =
      (student.joined ? "已加入" : "未加入") +
      " · 最近活动：" +
      formatTime(student.lastSeen) +
      " · 共 " +
      student.attemptCount +
      " 次提交";
    list.textContent = "";

    if (!student.attempts.length) {
      var empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "这个学生还没有提交过小测。";
      list.appendChild(empty);
      return;
    }

    student.attempts
      .slice()
      .sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      })
      .forEach(function (attempt) {
        var li = document.createElement("li");
        li.className = "attempt-card";

        var head = document.createElement("div");
        head.className = "attempt-card__head";
        var label = document.createElement("span");
        label.textContent =
          "模块 " +
          attempt.module +
          " · " +
          (attempt.stage === "pre" ? "课前" : "课后") +
          " · " +
          attempt.score +
          "/" +
          attempt.total;
        var time = document.createElement("span");
        time.className = "muted";
        time.textContent = formatTime(attempt.createdAt);
        head.appendChild(label);
        head.appendChild(time);
        li.appendChild(head);

        var answers = document.createElement("ul");
        answers.className = "attempt-card__answers";
        (attempt.answers || []).forEach(function (answer) {
          var item = document.createElement("li");
          item.className = answer.correct ? "is-correct" : "is-wrong";
          item.textContent =
            "第 " +
            answer.question +
            " 题：" +
            (answer.text || answer.value || "未答") +
            "（" +
            (answer.correct ? "正确" : "错误") +
            "）";
          answers.appendChild(item);
        });
        if (!answers.children.length) {
          var none = document.createElement("li");
          none.textContent = "没有保存答题选项。";
          answers.appendChild(none);
        }
        li.appendChild(answers);
        list.appendChild(li);
      });
  }

  function renderSession() {
    if (!state.session) {
      if (emptyState) {
        emptyState.hidden = false;
      }
      if (sessionPanel) {
        sessionPanel.hidden = true;
      }
      return;
    }

    if (emptyState) {
      emptyState.hidden = true;
    }
    if (sessionPanel) {
      sessionPanel.hidden = false;
    }

    renderSummary();
    renderCodeGrid();
    renderStudentRows();
    renderDetail();
  }

  function selectSession(id) {
    state.selectedId = id;
    state.selectedStudentId = null;
    renderSessionList();
    loadSession(id);
  }

  function loadSession(id, silent) {
    return api("/api/teacher/sessions/" + id)
      .then(function (data) {
        state.session = data;
        state.lanUrls = Array.isArray(data.lanUrls) ? data.lanUrls : [];
        renderSession();

        var summary = state.sessions.find(function (item) {
          return item.id === state.selectedId;
        });
        if (summary) {
          summary.joinedCount = data.students.filter(function (student) {
            return student.joined;
          }).length;
          summary.attemptCount = data.students.reduce(function (sum, student) {
            return sum + student.attemptCount;
          }, 0);
          summary.lastActivity =
            data.students
              .map(function (student) {
                return student.lastSeen;
              })
              .filter(Boolean)
              .sort()
              .pop() || null;
          renderSessionList();
        }

        var lastRefresh = document.querySelector("[data-last-refresh]");
        if (lastRefresh) {
          lastRefresh.textContent = "更新于 " + formatTime(new Date().toISOString());
        }
      })
      .catch(function (error) {
        if (!silent) {
          showToast(error.message, true);
        }
      });
  }

  function loadSessions(selectId) {
    return api("/api/teacher/sessions")
      .then(function (data) {
        state.sessions = data.sessions;
        if (selectId) {
          state.selectedId = selectId;
        } else if (
          !state.selectedId ||
          !state.sessions.some(function (session) {
            return session.id === state.selectedId;
          })
        ) {
          state.selectedId = state.sessions.length ? state.sessions[0].id : null;
        }

        renderSessionList();

        if (state.selectedId) {
          return loadSession(state.selectedId);
        }

        state.session = null;
        renderSession();
        return null;
      })
      .catch(function (error) {
        showToast(error.message, true);
      });
  }

  function openNewSessionDialog() {
    if (newSessionError) {
      newSessionError.hidden = true;
    }
    if (dialog && dialog.showModal) {
      dialog.showModal();
      var nameInput = document.getElementById("session-name");
      if (nameInput) {
        nameInput.focus();
      }
    }
  }

  function closeNewSessionDialog() {
    if (dialog && dialog.close) {
      dialog.close();
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        textarea.remove();
      }
    });
  }

  document.addEventListener("click", function (event) {
    var refresh = event.target.closest("[data-refresh]");
    if (refresh) {
      loadSessions(state.selectedId);
      showToast("已刷新。");
      return;
    }

    var logout = event.target.closest("[data-logout]");
    if (logout) {
      fetch("/api/teacher/logout", { method: "POST" })
        .finally(function () {
          window.location.href = "index.html";
        });
      return;
    }

    var newSession = event.target.closest("[data-new-session]");
    if (newSession) {
      openNewSessionDialog();
      return;
    }

    var closeDialog = event.target.closest("[data-close-dialog]");
    if (closeDialog) {
      closeNewSessionDialog();
      return;
    }

    var detailButton = event.target.closest("[data-student-id]");
    if (detailButton) {
      state.selectedStudentId = Number(detailButton.getAttribute("data-student-id"));
      renderDetail();
      var panel = document.querySelector("[data-detail]");
      if (panel) {
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    var closeDetail = event.target.closest("[data-close-detail]");
    if (closeDetail) {
      state.selectedStudentId = null;
      renderDetail();
      return;
    }

    var copy = event.target.closest("[data-copy-url]");
    if (copy) {
      copyText(joinBaseUrl() + "/")
        .then(function () {
          showToast("学生入口网址已复制。");
        })
        .catch(function () {
          showToast("复制失败，请手动选择网址。", true);
        });
      return;
    }

    var exportScores = event.target.closest("[data-export-scores]");
    if (exportScores && state.selectedId) {
      window.location.href =
        "/api/teacher/sessions/" + state.selectedId + "/export/scores.csv";
      return;
    }

    var exportAttempts = event.target.closest("[data-export-attempts]");
    if (exportAttempts && state.selectedId) {
      window.location.href =
        "/api/teacher/sessions/" + state.selectedId + "/export/attempts.csv";
    }
  });

  if (newSessionForm) {
    newSessionForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("session-name").value.trim();
      var count = Number(document.getElementById("session-count").value);

      if (!name) {
        newSessionError.textContent = "请填写课堂名称。";
        newSessionError.hidden = false;
        return;
      }
      if (!Number.isFinite(count) || count < 1 || count > 100) {
        newSessionError.textContent = "编号数量需要在 1–100 之间。";
        newSessionError.hidden = false;
        return;
      }

      var button = document.getElementById("create-session-submit");
      button.disabled = true;
      button.textContent = "正在创建…";

      api("/api/teacher/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, studentCount: count })
      })
        .then(function (created) {
          closeNewSessionDialog();
          newSessionForm.reset();
          showToast("课堂已创建。");
          return loadSessions(created.session.id);
        })
        .catch(function (error) {
          newSessionError.textContent = error.message;
          newSessionError.hidden = false;
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = "创建课堂";
        });
    });
  }

  loadSessions();

  state.refreshTimer = window.setInterval(function () {
    if (document.visibilityState === "visible" && state.selectedId) {
      loadSession(state.selectedId, true);
    }
  }, 5000);

  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
