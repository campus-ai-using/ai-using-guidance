(function () {
  "use strict";

  var STORAGE_KEY = "school-session-v1";
  var toastTimer = null;
  var LANG = (document.documentElement.lang || "zh")
    .toLowerCase()
    .indexOf("en") === 0
    ? "en"
    : "zh";
  var TEXT = {
    zh: {
      classLabel: "课堂：",
      codeLabel: " · 编号 ",
      notJoined: "还没有加入课堂，答题不会被老师看到。",
      home: "课堂首页",
      join: "去加入课堂",
      notJoinedToast: "未加入课堂，这次答题只保存在本机。",
      submitted: "已提交给老师。",
      sessionExpired: "课堂连接已失效，请重新加入。",
      offline: "暂时连不上课堂服务，答题会先保存在本机。",
      submitFailed: "提交失败，请检查网络。"
    },
    en: {
      classLabel: "Class: ",
      codeLabel: " · Code: ",
      notJoined:
        "You have not joined a class. Your answers will not be visible to the teacher.",
      home: "Class home",
      join: "Join class",
      notJoinedToast:
        "You have not joined a class. This answer is saved only on this device.",
      submitted: "Submitted to your teacher.",
      sessionExpired: "Your class session has expired. Please join again.",
      offline:
        "Cannot reach the class service right now. Your answer is saved on this device first.",
      submitFailed: "Submission failed. Please check the connection."
    }
  };
  var T = TEXT[LANG];

  function readSession() {
    try {
      var parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
      if (!parsed || !parsed.token || !parsed.session || !parsed.student) {
        return null;
      }
      return parsed;
    } catch (error) {
      return null;
    }
  }

  function clearSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* ignore */
    }
  }

  function showToast(message, isError) {
    var existing = document.querySelector(".toast");
    if (existing) {
      existing.remove();
    }
    var toast = document.createElement("div");
    toast.className = "toast" + (isError ? " toast--error" : "");
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.textContent = message;
    document.body.appendChild(toast);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.remove();
    }, 3200);
  }

  function makeBanner(session) {
    var banner = document.createElement("div");
    banner.className = "school-status" + (session ? "" : " school-status--warn");

    var dot = document.createElement("span");
    dot.className = "school-status__dot";
    dot.setAttribute("aria-hidden", "true");
    banner.appendChild(dot);

    if (session) {
      var label = document.createElement("span");
      label.append(T.classLabel);
      var name = document.createElement("strong");
      name.textContent = session.session.name;
      label.appendChild(name);
      label.append(T.codeLabel);
      var code = document.createElement("strong");
      code.textContent = session.student.code;
      label.appendChild(code);
      banner.appendChild(label);
    } else {
      var warn = document.createElement("span");
      warn.textContent = T.notJoined;
      banner.appendChild(warn);
    }

    var spacer = document.createElement("span");
    spacer.className = "school-status__spacer";
    banner.appendChild(spacer);

    var link = document.createElement("a");
    link.href = "../index.html";
    link.textContent = session ? T.home : T.join;
    banner.appendChild(link);

    return banner;
  }

  function renderBanner(session) {
    var container = document.querySelector("main .container");
    if (!container) {
      return;
    }
    var old = container.querySelector(".school-status");
    if (old) {
      old.remove();
    }
    container.prepend(makeBanner(session));
  }

  function submitAttempt(detail) {
    var session = readSession();
    if (!session) {
      showToast(T.notJoinedToast, true);
      return;
    }

    fetch("/api/attempts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": LANG === "en" ? "en" : "zh-CN",
        Authorization: "Bearer " + session.token
      },
      body: JSON.stringify({
        module: Number(detail.moduleId),
        stage: detail.stage,
        score: detail.score,
        total: detail.total,
        answers: detail.answers
      })
    })
      .then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok) {
            var error = new Error(data.error || T.submitFailed);
            error.status = response.status;
            throw error;
          }
          return data;
        });
      })
      .then(function () {
        showToast(T.submitted);
      })
      .catch(function (error) {
        if (
          error.status === 401 ||
          String(error.message).indexOf("登录状态") !== -1
        ) {
          clearSession();
          renderBanner(null);
        }
        showToast(error.message || T.submitFailed, true);
      });
  }

  function validateSession(session) {
    if (!session) {
      renderBanner(null);
      return;
    }

    renderBanner(session);

    fetch("/api/student/me", {
      headers: {
        "Accept-Language": LANG === "en" ? "en" : "zh-CN",
        Authorization: "Bearer " + session.token
      }
    })
      .then(function (response) {
        if (response.status === 401) {
          clearSession();
          renderBanner(null);
          showToast(T.sessionExpired, true);
          return null;
        }
        return response.json();
      })
      .catch(function () {
        showToast(T.offline, true);
      });
  }

  document.addEventListener("quiz:submitted", function (event) {
    submitAttempt(event.detail || {});
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      validateSession(readSession());
    });
  } else {
    validateSession(readSession());
  }
})();
