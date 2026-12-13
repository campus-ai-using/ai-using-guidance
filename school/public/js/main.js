/* =========================================================
   AI 小课堂 · 主脚本
   - 学习进度只保存在浏览器 localStorage
   - 不发送任何数据，不连接任何服务器
   ========================================================= */

(function () {
  "use strict";

  var STORAGE_KEY = "campus-ai-progress-v1";
  var MEMORY_STORE = null;
  var LANG = (document.documentElement.lang || "zh")
    .toLowerCase()
    .indexOf("en") === 0
    ? "en"
    : "zh";

  var MODULE_NAMES = {
    zh: {
      "1": "有效使用",
      "2": "批判思考",
      "3": "负责任",
      "4": "独立思考"
    },
    en: {
      "1": "Effective use",
      "2": "Critical thinking",
      "3": "Responsible use",
      "4": "Independent thinking"
    }
  };

  var TEXT = {
    zh: {
      notStarted: "未开始",
      inProgress: "学习中",
      completed: "已完成",
      pre: "课前",
      post: "课后",
      noQuizRecords: "还没有小测记录。完成一次小测后，这里会显示结果。",
      unanswered: function (count) {
        return "还有 " + count + " 道题没有选答案，选完再提交吧。";
      },
      quizResult: function (score, total) {
        return (
          "你答对了 " +
          score +
          " / " +
          total +
          " 题。" +
          (score === total
            ? "全部正确，太棒了！"
            : "看看下面的解释，再试一次也可以。")
        );
      },
      resetConfirm: "要清除这台设备上的学习进度和小测记录吗？清除后不能恢复。",
      cleared: "已清除",
      clearProgress: "清除本机进度",
      summaryLabel: function (moduleId, name, stage) {
        return "模块 " + moduleId + " · " + name + "（" + stage + "）";
      }
    },
    en: {
      notStarted: "Not started",
      inProgress: "In progress",
      completed: "Completed",
      pre: "Pre-lesson",
      post: "Post-lesson",
      noQuizRecords:
        "No quiz records yet. Complete a quiz and the result will appear here.",
      unanswered: function (count) {
        return count === 1
          ? "There is 1 unanswered question. Choose an answer before submitting."
          : "There are " +
              count +
              " unanswered questions. Choose an answer for each question before submitting.";
      },
      quizResult: function (score, total) {
        return (
          "You got " +
          score +
          " / " +
          total +
          " correct." +
          (score === total
            ? " Perfect!"
            : " Read the explanations below, then try again if you like.")
        );
      },
      resetConfirm:
        "Clear the learning progress and quiz records on this device? This cannot be undone.",
      cleared: "Cleared",
      clearProgress: "Clear progress on this device",
      summaryLabel: function (moduleId, name, stage) {
        return "Module " + moduleId + " · " + name + " (" + stage + ")";
      }
    }
  };

  var T = TEXT[LANG];

  /* ---------- 进度存储 ---------- */

  function freshState() {
    return {
      version: 1,
      visited: [],
      completed: [],
      quizzes: {},
      updatedAt: null
    };
  }

  function normalizeState(value) {
    if (!value || typeof value !== "object") {
      return null;
    }

    return {
      version: 1,
      visited: Array.isArray(value.visited) ? value.visited.map(String) : [],
      completed: Array.isArray(value.completed)
        ? value.completed.map(String)
        : [],
      quizzes:
        value.quizzes && typeof value.quizzes === "object"
          ? value.quizzes
          : {},
      updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : null
    };
  }

  function parseState(raw) {
    if (!raw) {
      return null;
    }

    try {
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      return null;
    }
  }

  function readState() {
    try {
      var stored = parseState(window.localStorage.getItem(STORAGE_KEY));
      if (stored) {
        return stored;
      }
    } catch (error) {
      /* localStorage 不可用时，使用内存副本 */
    }

    return MEMORY_STORE || freshState();
  }

  function writeState(state) {
    state.updatedAt = new Date().toISOString();
    MEMORY_STORE = state;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* 隐私模式或 file:// 下可能无法写入，保留内存副本即可 */
    }

    renderProgress();
  }

  function resetState() {
    MEMORY_STORE = freshState();

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* 忽略无法删除的情况 */
    }
  }

  function addUnique(list, value) {
    if (list.indexOf(value) === -1) {
      list.push(value);
    }
  }

  function markVisited(moduleId) {
    var state = readState();
    if (state.visited.indexOf(moduleId) !== -1) {
      return;
    }

    state.visited.push(moduleId);
    writeState(state);
  }

  function markCompleted(moduleId) {
    var state = readState();
    if (state.completed.indexOf(moduleId) !== -1) {
      return;
    }

    state.completed.push(moduleId);
    writeState(state);
  }

  function saveQuizResult(moduleId, stage, score, total) {
    var state = readState();
    state.quizzes[moduleId + "-" + stage] = {
      score: score,
      total: total,
      at: new Date().toISOString()
    };
    writeState(state);
  }

  /* ---------- 进度展示 ---------- */

  function countCompleted(state) {
    return state.completed.filter(function (id) {
      return Object.prototype.hasOwnProperty.call(MODULE_NAMES[LANG], id);
    }).length;
  }

  function renderProgress() {
    var state = readState();
    var done = countCompleted(state);

    document.querySelectorAll("[data-progress-done]").forEach(function (node) {
      node.textContent = String(done);
    });

    var bar = document.querySelector("[data-progress-bar]");
    if (bar) {
      bar.style.width = Math.min((done / 4) * 100, 100) + "%";

      var progressbar = bar.closest('[role="progressbar"]');
      if (progressbar) {
        progressbar.setAttribute("aria-valuenow", String(done));
      }
    }

    document.querySelectorAll("[data-module-status]").forEach(function (node) {
      var card = node.closest("[data-module-card]");
      var moduleId = card
        ? card.getAttribute("data-module-card")
        : document.body.getAttribute("data-module");

      if (!moduleId) {
        return;
      }

      var isDone = state.completed.indexOf(moduleId) !== -1;
      var isVisited = state.visited.indexOf(moduleId) !== -1;

      node.classList.remove(
        "status-badge--done",
        "status-badge--active",
        "status-badge--soon"
      );

      if (isDone) {
        node.classList.add("status-badge--done");
        node.textContent = T.completed;
      } else if (isVisited) {
        node.classList.add("status-badge--active");
        node.textContent = T.inProgress;
      } else {
        node.textContent = T.notStarted;
      }
    });

    renderQuizSummary(state);
  }

  function renderQuizSummary(state) {
    var host = document.querySelector("[data-quiz-summary]");
    if (!host) {
      return;
    }

    var entries = Object.keys(state.quizzes)
      .map(function (key) {
        var item = state.quizzes[key];
        if (!item || typeof item !== "object") {
          return null;
        }

        var parts = key.split("-");
        var moduleId = parts[0];
        var stage = parts[1] === "pre" ? T.pre : T.post;

        if (
          !Object.prototype.hasOwnProperty.call(MODULE_NAMES[LANG], moduleId)
        ) {
          return null;
        }

        return {
          key: key,
          moduleId: moduleId,
          stage: stage,
          score: Number(item.score) || 0,
          total: Number(item.total) || 0,
          at: typeof item.at === "string" ? item.at : ""
        };
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return String(b.at).localeCompare(String(a.at));
      });

    host.textContent = "";

    if (!entries.length) {
      var empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = T.noQuizRecords;
      host.appendChild(empty);
      return;
    }

    var list = document.createElement("ul");
    list.className = "quiz-summary__list";

    entries.slice(0, 6).forEach(function (entry) {
      var item = document.createElement("li");
      var label = document.createElement("span");
      var score = document.createElement("strong");

      label.textContent = T.summaryLabel(
        entry.moduleId,
        MODULE_NAMES[LANG][entry.moduleId],
        entry.stage
      );
      score.textContent = entry.score + " / " + entry.total;

      item.appendChild(label);
      item.appendChild(score);
      list.appendChild(item);
    });

    host.appendChild(list);
  }

  /* ---------- 选择题互动 ---------- */

  function initChoices() {
    document.querySelectorAll("[data-choice]").forEach(function (choice) {
      var buttons = Array.prototype.slice.call(
        choice.querySelectorAll("[data-correct]")
      );
      var feedback = choice.querySelector("[data-choice-feedback]");

      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", "false");

        button.addEventListener("click", function () {
          var isCorrect = button.getAttribute("data-correct") === "true";

          buttons.forEach(function (other) {
            other.classList.remove("is-correct", "is-incorrect", "is-revealed");
            other.setAttribute("aria-pressed", "false");
          });

          button.classList.add(isCorrect ? "is-correct" : "is-incorrect");
          button.setAttribute("aria-pressed", "true");

          if (!isCorrect) {
            buttons.forEach(function (other) {
              if (other.getAttribute("data-correct") === "true") {
                other.classList.add("is-revealed");
              }
            });
          }

          if (feedback) {
            feedback.hidden = false;
            feedback.textContent = button.getAttribute("data-feedback") || "";
          }
        });
      });
    });
  }

  /* ---------- 找错误互动 ---------- */

  function initErrorHunts() {
    document.querySelectorAll("[data-error-hunt]").forEach(function (hunt) {
      var lines = Array.prototype.slice.call(
        hunt.querySelectorAll("[data-error]")
      );
      var feedback = hunt.querySelector("[data-error-feedback]");

      lines.forEach(function (line) {
        line.setAttribute("aria-pressed", "false");

        line.addEventListener("click", function () {
          if (hunt.classList.contains("is-found")) {
            return;
          }

          var isError = line.getAttribute("data-error") === "true";

          if (isError) {
            hunt.classList.add("is-found");
            lines.forEach(function (other) {
              other.classList.remove("is-tried");
              other.setAttribute(
                "aria-pressed",
                other === line ? "true" : "false"
              );
            });
            line.classList.add("is-error");

            if (feedback) {
              feedback.hidden = false;
              feedback.textContent =
                line.getAttribute("data-feedback") || "找到了！";
            }
          } else {
            line.classList.add("is-tried");
            line.setAttribute("aria-pressed", "true");

            if (feedback) {
              feedback.hidden = false;
              feedback.textContent =
                line.getAttribute("data-feedback") ||
                "这句看起来没问题，再看看别的地方。";
            }
          }
        });
      });
    });
  }

  /* ---------- 小测验 ---------- */

  function clearQuestion(question) {
    question
      .querySelectorAll('input[type="radio"]')
      .forEach(function (input) {
        input.checked = false;
      });

    question.querySelectorAll(".option").forEach(function (label) {
      label.classList.remove("is-correct", "is-incorrect", "is-revealed");
    });

    var feedback = question.querySelector("[data-question-feedback]");
    if (feedback) {
      feedback.hidden = true;
      feedback.textContent = "";
    }
  }

  function initQuizzes() {
    document.querySelectorAll("[data-quiz]").forEach(function (quiz) {
      var moduleId = quiz.getAttribute("data-module") || "";
      var stage = quiz.getAttribute("data-stage") || "post";
      var questions = Array.prototype.slice.call(
        quiz.querySelectorAll("[data-question]")
      );
      var submit = quiz.querySelector("[data-quiz-submit]");
      var reset = quiz.querySelector("[data-quiz-reset]");
      var result = quiz.querySelector("[data-quiz-result]");

      if (!submit || !questions.length || !result) {
        return;
      }

      submit.addEventListener("click", function () {
        var missing = [];
        var score = 0;
        var answers = [];

        questions.forEach(function (question, questionIndex) {
          var options = Array.prototype.slice.call(
            question.querySelectorAll('input[type="radio"]')
          );
          var checked = options.filter(function (input) {
            return input.checked;
          })[0];
          var feedback = question.querySelector("[data-question-feedback]");

          options.forEach(function (input) {
            var label = input.closest(".option");
            if (label) {
              label.classList.remove("is-correct", "is-incorrect", "is-revealed");
            }
          });

          if (!checked) {
            missing.push(question);
            if (feedback) {
              feedback.hidden = true;
              feedback.textContent = "";
            }
            return;
          }

          var answer = question.getAttribute("data-answer");
          var isCorrect = checked.value === answer;
          var selectedLabel = checked.closest(".option");
          var selectedText = selectedLabel
            ? selectedLabel.querySelector("span")
            : null;

          answers.push({
            question: questionIndex + 1,
            value: checked.value,
            text: selectedText ? selectedText.textContent.trim() : "",
            correct: isCorrect
          });

          if (isCorrect) {
            score += 1;
          }

          options.forEach(function (input) {
            var label = input.closest(".option");
            if (!label) {
              return;
            }

            if (input === checked) {
              label.classList.add(isCorrect ? "is-correct" : "is-incorrect");
            }

            if (!isCorrect && input.value === answer) {
              label.classList.add("is-revealed");
            }
          });

          if (feedback) {
            feedback.hidden = false;
            feedback.textContent = isCorrect
              ? question.getAttribute("data-feedback-correct") ||
                "答对了！"
              : question.getAttribute("data-feedback-incorrect") ||
                "再想一想，正确答案已经标出来了。";
          }
        });

        if (missing.length) {
          result.textContent = T.unanswered(missing.length);
          result.className = "quiz__result quiz__result--warn";

          missing[0].scrollIntoView({ block: "center" });
          var firstInput = missing[0].querySelector('input[type="radio"]');
          if (firstInput) {
            firstInput.focus();
          }
          return;
        }

        result.className = "quiz__result";
        result.textContent = T.quizResult(score, questions.length);

        if (moduleId) {
          saveQuizResult(moduleId, stage, score, questions.length);

          if (quiz.getAttribute("data-complete-on-submit") === "true") {
            markCompleted(moduleId);
          }
        }

        document.dispatchEvent(
          new CustomEvent("quiz:submitted", {
            detail: {
              moduleId: moduleId,
              stage: stage,
              score: score,
              total: questions.length,
              answers: answers
            }
          })
        );

        if (reset) {
          reset.hidden = false;
        }
      });

      if (reset) {
        reset.addEventListener("click", function () {
          questions.forEach(clearQuestion);
          result.textContent = "";
          result.className = "quiz__result";
          reset.hidden = true;
          submit.focus();
        });
      }
    });
  }

  /* ---------- 其他交互 ---------- */

  function initResetButton() {
    var button = document.querySelector("[data-reset-progress]");
    if (!button) {
      return;
    }

    button.addEventListener("click", function () {
      var confirmed = window.confirm(T.resetConfirm);

      if (!confirmed) {
        return;
      }

      resetState();
      renderProgress();

      button.textContent = T.cleared;
      window.setTimeout(function () {
        button.textContent = T.clearProgress;
      }, 2000);
    });
  }

  function setYear() {
    document.querySelectorAll("[data-year]").forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- 启动 ---------- */

  function init() {
    var pageModule = document.body.getAttribute("data-module");

    if (pageModule) {
      markVisited(pageModule);
    }

    initChoices();
    initErrorHunts();
    initQuizzes();
    initResetButton();
    renderProgress();
    setYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
