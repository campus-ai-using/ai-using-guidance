(function () {
  "use strict";

  var STORAGE_KEY = "school-session-v1";
  var toastTimer = null;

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
      label.append("课堂：");
      var name = document.createElement("strong");
      name.textContent = session.session.name;
      label.appendChild(name);
      label.append(" · 编号 ");
      var code = document.createElement("strong");
      code.textContent = session.student.code;
      label.appendChild(code);
      banner.appendChild(label);
    } else {
      var warn = document.createElement("span");
      warn.textContent = "还没有加入课堂，答题不会被老师看到。";
      banner.appendChild(warn);
    }

    var spacer = document.createElement("span");
    spacer.className = "school-status__spacer";
    banner.appendChild(spacer);

    var link = document.createElement("a");
    link.href = "../index.html";
    link.textContent = session ? "课堂首页" : "去加入课堂";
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
      showToast("未加入课堂，这次答题只保存在本机。", true);
      return;
    }

    fetch("/api/attempts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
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
            throw new Error(data.error || "提交失败");
          }
          return data;
        });
      })
      .then(function () {
        showToast("已提交给老师。");
      })
      .catch(function (error) {
        if (String(error.message).indexOf("登录状态") !== -1) {
          clearSession();
          renderBanner(null);
        }
        showToast(error.message || "提交失败，请检查网络。", true);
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
        Authorization: "Bearer " + session.token
      }
    })
      .then(function (response) {
        if (response.status === 401) {
          clearSession();
          renderBanner(null);
          showToast("课堂连接已失效，请重新加入。", true);
          return null;
        }
        return response.json();
      })
      .catch(function () {
        showToast("暂时连不上课堂服务，答题会先保存在本机。", true);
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
