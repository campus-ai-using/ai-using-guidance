# 模块制作模板

这份文档给负责写模块页面的人使用。可以直接复制 `web/modules/1-effective.html`，再替换内容；也可以参考下面的最小结构。

> 修改 `web/modules/` 后，运行 `node school/tools/sync-content.mjs`，把内容同步到校园版 `school/public/modules/`。不要直接改校园版的模块副本。

## 1. 页面骨架

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>模块 X · 名称 · ai-using-guidance</title>
  <link rel="icon" href="../images/mascot.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../css/style.css">
  <script src="../js/main.js" defer></script>
</head>
<body data-page="module" data-module="X">
  <!-- 顶部导航：复制模块 1，改 aria-current -->
  <main id="main">
    <div class="container">
      <!-- 面包屑 -->
      <header class="module-hero module-hero--X">
        <p class="eyebrow">模块 X · 英文名 中文名</p>
        <h1>给孩子的标题</h1>
        <p class="lede">一句话说明这个模块要解决什么问题。</p>
      </header>

      <div class="module-layout">
        <aside class="module-sidebar" aria-label="本模块步骤">
          <h2>本模块步骤</h2>
          <ol>
            <li><a href="#story">场景</a></li>
            <li><a href="#explain">讲解</a></li>
            <li><a href="#practice">互动</a></li>
            <li><a href="#quiz">小测验</a></li>
            <li><a href="#remember">一句话记住</a></li>
          </ol>
        </aside>

        <div class="module-content">
          <!-- 课前小测、五个 section、翻页 -->
        </div>
      </div>
    </div>
  </main>
  <!-- 页脚：复制模块 1 -->
</body>
</html>
```

`module-hero--1` 到 `--4` 分别对应四种配色。`data-module` 必须是 `1`–`4`，进度记录会用到。

## 2. 课前小测

课前小测放在 `<details>` 里，默认收起，由老师打开：

```html
<details class="pre-quiz">
  <summary>课前小测：先试试看（老师可打开）</summary>
  <p class="muted">不用紧张，答错也没关系。</p>

  <div class="quiz" data-quiz data-module="X" data-stage="pre">
    <!-- 3 个 fieldset -->
  </div>
</details>
```

## 3. 小测验题目

```html
<fieldset class="quiz__question" data-question data-answer="b"
  data-feedback-correct="答对时的解释。"
  data-feedback-incorrect="答错时的解释，要说明为什么，而不是只说错了。">
  <legend><span class="quiz__num" aria-hidden="true">1</span>题目文字？</legend>
  <div class="quiz__options">
    <label class="option">
      <input type="radio" name="mX-post-q1" value="a">
      <span>选项 A</span>
    </label>
    <label class="option">
      <input type="radio" name="mX-post-q1" value="b">
      <span>选项 B</span>
    </label>
    <label class="option">
      <input type="radio" name="mX-post-q1" value="c">
      <span>选项 C</span>
    </label>
  </div>
  <p class="quiz__feedback" data-question-feedback hidden></p>
</fieldset>
```

要点：

- `data-answer` 写正确选项的 `value`；
- 同一题的 `name` 必须一致，不同题不能重复；
- 课前用 `mX-pre-q1`，课后用 `mX-post-q1`；
- 每题都必须有正确和错误的解释，语气温和；
- 底部按钮：

```html
<div class="quiz__actions">
  <button class="btn btn--primary" type="button" data-quiz-submit>看看我答对几题</button>
  <button class="btn btn--ghost" type="button" data-quiz-reset hidden>再试一次</button>
</div>
<p class="quiz__result" data-quiz-result role="status" aria-live="polite"></p>
```

课后小测的容器加上 `data-complete-on-submit="true"`，提交后会把模块记为“已完成”：

```html
<div class="quiz" data-quiz data-module="X" data-stage="post" data-complete-on-submit="true">
```

## 4. 选择题互动（不是测验）

适合“比一比”“你会怎么做”这类没有分数的练习：

```html
<div class="choice" data-choice>
  <div class="choice__options">
    <button class="choice-card" type="button" data-correct="false"
      data-feedback="选这个可能会发生什么。">
      <span class="choice-card__label">做法 A</span>
      <span class="choice-card__text">具体描述</span>
    </button>
    <button class="choice-card" type="button" data-correct="true"
      data-feedback="为什么这样更好。">
      <span class="choice-card__label">做法 B</span>
      <span class="choice-card__text">具体描述</span>
    </button>
  </div>
  <p class="choice__feedback" data-choice-feedback role="status" aria-live="polite" hidden></p>
</div>
```

## 5. 找错误互动

适合“AI 说错了什么”这类练习。每个 `button.error-line` 是一句话，`data-error="true"` 的那一句是错误所在：

```html
<div class="error-hunt" data-error-hunt>
  <p class="error-hunt__hint muted">点一下有错误的那一句。</p>
  <div class="ai-answer">
    <p class="ai-answer__label">AI 的回答</p>
    <p class="error-hunt__text">
      <button class="error-line" type="button" data-error="false"
        data-feedback="这句没问题。">正确的一句话。</button>
      <button class="error-line" type="button" data-error="true"
        data-feedback="找到了！这里错了，因为……">有错误的一句话。</button>
      <button class="error-line" type="button" data-error="false"
        data-feedback="这句也没问题。">另一句正确的话。</button>
    </p>
  </div>
  <p class="choice__feedback" data-error-feedback role="status" aria-live="polite" hidden></p>
</div>
```

要点：

- 每段只放 **1 个** `data-error="true"`；
- 错误句要有清楚、可核对的解释；
- 错误示例要适合小学生，避免争议性话题；
- 句子之间留空格，否则按钮文字会连在一起。

## 6. 一句话记住

```html
<section class="lesson-section" id="remember">
  <p class="lesson-section__label">05 · 一句话记住</p>
  <div class="takeaway">
    <span class="takeaway__star" aria-hidden="true">★</span>
    <p>一句 25 字以内、孩子能复述的口诀。</p>
  </div>
</section>
```

## 7. 完成前检查

- [ ] `data-module` 与模块编号一致
- [ ] 课前、课后各 3 题，答案和解释都填了
- [ ] 所有 `name` 唯一
- [ ] 如果用了找错误互动，每段只有 1 个 `data-error="true"`
- [ ] 没有外部图片、字体、脚本或统计代码
- [ ] 键盘可以完成所有操作
- [ ] 手机和投影仪上都能看清
- [ ] 请另一位成员试玩一遍
