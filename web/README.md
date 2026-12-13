# AI 小课堂 · 公开版

这是可以部署到 GitHub Pages 的纯静态版本：

- 打开就能用，不需要后端
- 不收集学生数据
- 学习进度只保存在浏览器 localStorage
- 老师 / 家长页提供教学指南和反馈方式
- 中英文两个版本：`web/` 中文，`web/en/` English

## 本地预览

在仓库根目录运行：

```bash
python3 -m http.server 8000
```

打开：

```text
http://localhost:8000/web/
http://localhost:8000/web/en/
```

也可以直接双击 `web/index.html` 或 `web/en/index.html`。

## GitHub Pages

仓库包含 `.github/workflows/pages.yml`，会把 `web/` 发布到 GitHub Pages。

在仓库设置中：

1. Settings → Pages
2. Source 选择 **GitHub Actions**
3. 推送到 `main` 后等待部署完成

## 反馈

- 非敏感建议：GitHub Issue
- 课堂汇总 / 家长沟通：项目邮箱（主要 `butelebao7@gmail.com`，备用 `khankhulun@gmail.com`）

## 需要课堂答题记录？

使用 [`../school/`](../school/) 校园版。它需要老师电脑运行后端服务。
