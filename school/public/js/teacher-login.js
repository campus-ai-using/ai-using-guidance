(function () {
  "use strict";

  var LANG = (document.documentElement.lang || "zh")
    .toLowerCase()
    .indexOf("en") === 0
    ? "en"
    : "zh";
  var TEXT = {
    zh: {
      operationFailed: "操作失败",
      passwordMin: "密码至少需要 6 位。",
      passwordMismatch: "两次输入的密码不一样。",
      setting: "正在设置…",
      setupSuccess: "设置成功，正在进入后台…",
      loggingIn: "正在登录…",
      loginSuccess: "登录成功，正在进入后台…",
      setupRemoteTitle: "首次设置需要在老师电脑上完成",
      setupRemoteDesc:
        "请回到老师电脑，打开启动窗口里显示的老师后台地址，设置密码后再用这台设备登录。",
      setupRemoteError: "这台设备不能完成首次设置。",
      setupTitle: "首次使用：设置老师密码",
      setupDesc: "这个密码只保存在老师电脑上，用来保护学生答题记录。",
      loginTitle: "登录老师后台",
      loginDesc: "输入第一次使用时设置的老师密码。",
      connectTitle: "无法连接校园版服务",
      connectDesc:
        "请确认老师电脑上的启动窗口还在运行，并且你访问的是老师电脑显示的地址。",
      connectError: "连不上本地服务。请回到老师电脑，重新双击启动文件。"
    },
    en: {
      operationFailed: "Operation failed",
      passwordMin: "Password must be at least 6 characters.",
      passwordMismatch: "The two passwords do not match.",
      setting: "Saving…",
      setupSuccess: "Password set. Opening the dashboard…",
      loggingIn: "Signing in…",
      loginSuccess: "Signed in. Opening the dashboard…",
      setupRemoteTitle: "First-time setup must be completed on the teacher's computer",
      setupRemoteDesc:
        "Go back to the teacher's computer, open the teacher dashboard address shown in the launch window, and set the password there before signing in from this device.",
      setupRemoteError: "This device cannot complete first-time setup.",
      setupTitle: "First use: set a teacher password",
      setupDesc:
        "This password is stored only on the teacher's computer and protects student records.",
      loginTitle: "Sign in to the teacher dashboard",
      loginDesc: "Enter the teacher password you set on first use.",
      connectTitle: "Cannot reach the campus service",
      connectDesc:
        "Make sure the launch window on the teacher's computer is still running and that you are using the address shown there.",
      connectError:
        "Cannot reach the local service. Go back to the teacher's computer and restart the launcher."
    }
  };
  var T = TEXT[LANG];
  var title = document.getElementById("login-title");
  var desc = document.getElementById("login-desc");
  var errorBox = document.getElementById("login-error");
  var successBox = document.getElementById("login-success");
  var setupForm = document.getElementById("setup-form");
  var loginForm = document.getElementById("login-form");

  function showError(message) {
    if (successBox) {
      successBox.hidden = true;
    }
    if (errorBox) {
      errorBox.textContent = message;
      errorBox.hidden = false;
    }
  }

  function showSuccess(message) {
    if (errorBox) {
      errorBox.hidden = true;
    }
    if (successBox) {
      successBox.textContent = message;
      successBox.hidden = false;
    }
  }

  function setBusy(button, busy, text) {
    if (!button) {
      return;
    }
    button.disabled = busy;
    if (busy) {
      button.dataset.originalText = button.textContent;
      button.textContent = text;
    } else if (button.dataset.originalText) {
      button.textContent = button.dataset.originalText;
    }
  }

  function postJson(url, body) {
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": LANG === "en" ? "en" : "zh-CN"
      },
      body: JSON.stringify(body || {})
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) {
          throw new Error(data.error || T.operationFailed);
        }
        return data;
      });
    });
  }

  function enterDashboard() {
    window.location.href = "dashboard.html";
  }

  if (setupForm) {
    setupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var password = document.getElementById("setup-password").value;
      var confirm = document.getElementById("setup-confirm").value;

      if (password.length < 6) {
        showError(T.passwordMin);
        return;
      }
      if (password !== confirm) {
        showError(T.passwordMismatch);
        return;
      }

      var button = document.getElementById("setup-submit");
      setBusy(button, true, T.setting);
      postJson("/api/teacher/setup", { password: password })
        .then(function () {
          showSuccess(T.setupSuccess);
          window.setTimeout(enterDashboard, 400);
        })
        .catch(function (error) {
          showError(error.message);
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var password = document.getElementById("login-password").value;
      var button = document.getElementById("login-submit");
      setBusy(button, true, T.loggingIn);
      postJson("/api/teacher/login", { password: password })
        .then(function () {
          showSuccess(T.loginSuccess);
          window.setTimeout(enterDashboard, 400);
        })
        .catch(function (error) {
          showError(error.message);
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  fetch("/api/teacher/status", {
    headers: { "Accept-Language": LANG === "en" ? "en" : "zh-CN" }
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (status) {
      if (status.authenticated) {
        enterDashboard();
        return;
      }

      if (status.setupRequired) {
        if (status.canSetup === false) {
          if (title) title.textContent = T.setupRemoteTitle;
          if (desc) {
            desc.textContent = T.setupRemoteDesc;
          }
          if (setupForm) setupForm.hidden = true;
          if (loginForm) loginForm.hidden = true;
          showError(T.setupRemoteError);
          return;
        }

        if (title) title.textContent = T.setupTitle;
        if (desc) desc.textContent = T.setupDesc;
        if (setupForm) setupForm.hidden = false;
        if (loginForm) loginForm.hidden = true;
      } else {
        if (title) title.textContent = T.loginTitle;
        if (desc) desc.textContent = T.loginDesc;
        if (setupForm) setupForm.hidden = true;
        if (loginForm) loginForm.hidden = false;
        var passwordInput = document.getElementById("login-password");
        if (passwordInput) passwordInput.focus();
      }
    })
    .catch(function () {
      if (title) title.textContent = T.connectTitle;
      if (desc) desc.textContent = T.connectDesc;
      showError(T.connectError);
    });

  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
