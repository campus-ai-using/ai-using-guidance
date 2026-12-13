(function () {
  "use strict";

  var STORAGE_KEY = "school-session-v1";
  var PROGRESS_KEY = "campus-ai-progress-v1";
  var LANG = (document.documentElement.lang || "zh")
    .toLowerCase()
    .indexOf("en") === 0
    ? "en"
    : "zh";
  var TEXT = {
    zh: {
      busy: "正在进入…",
      submit: "进入课堂",
      joinFailed: "加入失败",
      success: "加入成功，正在进入课堂…",
      network:
        "连不上课堂服务。请确认老师电脑已经启动，并且你和老师在同一个 Wi-Fi。",
      required: "请填写课堂码和匿名编号。"
    },
    en: {
      busy: "Joining…",
      submit: "Join class",
      joinFailed: "Could not join",
      success: "Joined! Entering the class…",
      network:
        "Cannot reach the class service. Make sure the teacher's computer is running and you are on the same Wi-Fi.",
      required: "Please enter the class code and anonymous code."
    }
  };
  var T = TEXT[LANG];
  var form = document.getElementById("join-form");
  var errorBox = document.getElementById("join-error");
  var successBox = document.getElementById("join-success");
  var joinedPanel = document.getElementById("joined-panel");
  var joinedSession = document.getElementById("joined-session");
  var joinedCode = document.getElementById("joined-code");
  var switchButton = document.getElementById("switch-session");
  var submitButton = document.getElementById("join-submit");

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

  function saveSession(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch (error) {
      /* ignore */
    }
  }

  function clearSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* ignore */
    }
  }

  function clearLocalProgress() {
    try {
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch (error) {
      /* ignore */
    }
  }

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

  function renderJoined(session) {
    if (!joinedPanel || !joinedSession || !joinedCode) {
      return;
    }
    if (!session) {
      joinedPanel.hidden = true;
      return;
    }
    joinedPanel.hidden = false;
    joinedSession.textContent =
      session.session.name + "（" + session.session.code + "）";
    joinedCode.textContent = session.student.code;
  }

  function setBusy(isBusy) {
    if (submitButton) {
      submitButton.disabled = isBusy;
      submitButton.textContent = isBusy ? T.busy : T.submit;
    }
  }

  function join(sessionCode, studentCode) {
    setBusy(true);
    showError("");
    if (errorBox) {
      errorBox.hidden = true;
    }

    fetch("/api/join", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": LANG === "en" ? "en" : "zh-CN"
      },
      body: JSON.stringify({ sessionCode: sessionCode, studentCode: studentCode })
    })
      .then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok) {
            throw new Error(data.error || T.joinFailed);
          }
          return data;
        });
      })
      .then(function (data) {
        var previous = readSession();
        var sameStudent =
          previous &&
          previous.session &&
          previous.student &&
          previous.session.code === data.session.code &&
          previous.student.code === data.student.code;
        if (!sameStudent) {
          clearLocalProgress();
        }
        saveSession(data);
        renderJoined(data);
        showSuccess(T.success);
        window.setTimeout(function () {
          window.location.href = "modules/1-effective.html";
        }, 500);
      })
      .catch(function (error) {
        var message = error && error.message ? error.message : "";
        if (!message || message === "Failed to fetch") {
          message = T.network;
        }
        showError(message);
      })
      .finally(function () {
        setBusy(false);
      });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var sessionCode = String(
        (document.getElementById("session-code") || {}).value || ""
      )
        .trim()
        .toUpperCase();
      var studentCode = String(
        (document.getElementById("student-code") || {}).value || ""
      ).trim();

      if (!sessionCode || !studentCode) {
        showError(T.required);
        return;
      }

      join(sessionCode, studentCode);
    });
  }

  if (switchButton) {
    switchButton.addEventListener("click", function () {
      clearSession();
      clearLocalProgress();
      renderJoined(null);
      if (errorBox) {
        errorBox.hidden = true;
      }
      if (successBox) {
        successBox.hidden = true;
      }
      var sessionInput = document.getElementById("session-code");
      if (sessionInput) {
        sessionInput.focus();
      }
    });
  }

  var existing = readSession();
  renderJoined(existing);

  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
