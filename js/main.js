/* Campus-ai-health 全站脚本（原生 JavaScript，无需任何工具）
 *
 * 功能：
 * 1. 模块页「一步一屏」：.step 元素一次只显示一个，[data-next] / [data-prev] 翻页
 * 2. 选择题：.question 里的 .choice 按钮
 *    - 练习题（不在 .quiz 里）：可以多次尝试，每次都展示这个选择会带来什么
 *    - 测验题（在 .quiz 里）：只能选一次，用来比较课前 / 课后成绩
 *    - 正确选项加 data-correct；每个选项用 data-feedback 写"选了会怎样"
 * 3. [data-clone-of="某个id"]：把课前测验原样复制成课后测验，题目只需写一遍
 * 4. 进度只保存在本机浏览器（localStorage），不上传任何数据
 */
(function () {
  "use strict";

  var STORAGE_KEY = "campus-ai-health-progress";
  var MODULES = ["1-effective", "2-critical", "3-responsible", "4-independent"];

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) {
      /* 隐私模式等情况下无法保存，网站照常使用 */
    }
  }

  function updateModule(moduleId, changes) {
    var p = loadProgress();
    p[moduleId] = Object.assign({}, p[moduleId], changes);
    saveProgress(p);
  }

  var moduleId = document.body.dataset.module;

  /* ---------- 1. 复制课后测验（必须在绑定事件前） ---------- */
  document.querySelectorAll("[data-clone-of]").forEach(function (el) {
    var src = document.getElementById(el.dataset.cloneOf);
    if (src) el.innerHTML = src.innerHTML;
  });

  /* ---------- 2. 一步一屏 ---------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var current = 0;
  var stepBar = document.querySelector(".step-bar");

  function showStep(n, moveFocus) {
    current = Math.max(0, Math.min(n, steps.length - 1));
    steps.forEach(function (s, i) {
      s.hidden = i !== current;
    });
    if (stepBar) stepBar.textContent = "第 " + (current + 1) + " / " + steps.length + " 步";
    window.scrollTo(0, 0);
    var heading = steps[current].querySelector("h1, h2");
    if (heading && moveFocus) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  if (steps.length) {
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) showStep(current + 1, true);
      else if (e.target.closest("[data-prev]")) showStep(current - 1, true);
    });
    showStep(0);
  }

  /* ---------- 3. 选择题 ---------- */
  function finishQuizIfDone(quiz) {
    var questions = quiz.querySelectorAll(".question");
    var answered = quiz.querySelectorAll('.question[data-answered="true"]');
    if (answered.length !== questions.length) return;

    var score = quiz.querySelectorAll(".choice.is-good").length;
    var result = quiz.querySelector(".quiz-result");
    if (result) {
      result.textContent = "你答对了 " + score + " / " + questions.length + " 题。";
      result.hidden = false;
    }
    if (moduleId && quiz.dataset.quiz) {
      var change = {};
      change[quiz.dataset.quiz] = score + "/" + questions.length;
      updateModule(moduleId, change);
    }
  }

  document.addEventListener("click", function (e) {
    var choice = e.target.closest(".choice");
    if (!choice || choice.disabled) return;
    var question = choice.closest(".question");
    if (!question || question.dataset.answered === "true") return;

    var isCorrect = choice.hasAttribute("data-correct");
    var quiz = question.closest(".quiz");
    var feedback = question.querySelector(".feedback");

    choice.classList.add(isCorrect ? "is-good" : "is-think");
    if (feedback) {
      feedback.textContent =
        choice.dataset.feedback || (isCorrect ? "说得好！" : "我们换个方法想想看。");
      feedback.hidden = false;
    }

    if (quiz || isCorrect) {
      // 测验只答一次；练习选到好的做法就结束
      question.dataset.answered = "true";
      question.querySelectorAll(".choice").forEach(function (c) {
        c.disabled = true;
      });
      if (quiz) finishQuizIfDone(quiz);
    } else {
      // 练习：这个选项看过后果了，可以再选别的
      choice.disabled = true;
    }
  });

  /* ---------- 4. 完成模块 ---------- */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-complete]") && moduleId) {
      updateModule(moduleId, { done: true });
    }
  });

  /* ---------- 5. 首页：显示进度 ---------- */
  var progressText = document.querySelector(".progress-text");
  if (progressText) {
    var p = loadProgress();
    var doneCount = 0;
    document.querySelectorAll(".module-card[data-module]").forEach(function (card) {
      if (p[card.dataset.module] && p[card.dataset.module].done) {
        card.classList.add("is-done");
        doneCount++;
      }
    });
    progressText.textContent =
      doneCount === MODULES.length
        ? "太棒了！4 个模块你全部完成了！"
        : "你已经完成了 " + doneCount + " / " + MODULES.length + " 个模块";
  }

  /* ---------- 6. 老师页：本机测验结果 ---------- */
  var resultsBody = document.getElementById("local-results");
  if (resultsBody) {
    var progress = loadProgress();
    resultsBody.querySelectorAll("tr[data-module]").forEach(function (row) {
      var m = progress[row.dataset.module] || {};
      row.querySelector(".pre").textContent = m.pre || "—";
      row.querySelector(".post").textContent = m.post || "—";
      row.querySelector(".done").textContent = m.done ? "✓" : "—";
    });
  }

  /* ---------- 7. 清除本机进度 ---------- */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-reset]")) {
      if (window.confirm("确定要清除这台设备上的学习进度吗？")) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (err) {}
        window.location.reload();
      }
    }
  });
})();
