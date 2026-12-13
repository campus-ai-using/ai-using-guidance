(function () {
  "use strict";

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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) {
          throw new Error(data.error || "操作失败");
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
        showError("密码至少需要 6 位。");
        return;
      }
      if (password !== confirm) {
        showError("两次输入的密码不一样。");
        return;
      }

      var button = document.getElementById("setup-submit");
      setBusy(button, true, "正在设置…");
      postJson("/api/teacher/setup", { password: password })
        .then(function () {
          showSuccess("设置成功，正在进入后台…");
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
      setBusy(button, true, "正在登录…");
      postJson("/api/teacher/login", { password: password })
        .then(function () {
          showSuccess("登录成功，正在进入后台…");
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

  fetch("/api/teacher/status")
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
          if (title) title.textContent = "首次设置需要在老师电脑上完成";
          if (desc) {
            desc.textContent =
              "请回到老师电脑，打开启动窗口里显示的老师后台地址，设置密码后再用这台设备登录。";
          }
          if (setupForm) setupForm.hidden = true;
          if (loginForm) loginForm.hidden = true;
          showError("这台设备不能完成首次设置。");
          return;
        }

        if (title) title.textContent = "首次使用：设置老师密码";
        if (desc) desc.textContent = "这个密码只保存在老师电脑上，用来保护学生答题记录。";
        if (setupForm) setupForm.hidden = false;
        if (loginForm) loginForm.hidden = true;
      } else {
        if (title) title.textContent = "登录老师后台";
        if (desc) desc.textContent = "输入第一次使用时设置的老师密码。";
        if (setupForm) setupForm.hidden = true;
        if (loginForm) loginForm.hidden = false;
        var passwordInput = document.getElementById("login-password");
        if (passwordInput) passwordInput.focus();
      }
    })
    .catch(function () {
      if (title) title.textContent = "无法连接校园版服务";
      if (desc) desc.textContent =
        "请确认老师电脑上的启动窗口还在运行，并且你访问的是老师电脑显示的地址。";
      showError("连不上本地服务。请回到老师电脑，重新双击启动文件。");
    });

  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
