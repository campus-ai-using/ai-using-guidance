# 项目文档 · ai-using-guidance

这里是两个子项目共用的工作文档。GitHub 会直接渲染 Markdown；如果部署到 GitHub Pages 后看到的是纯文本，可以回到仓库中查看。

## 两个子项目

| 子项目 | 位置 | 用途 |
|---|---|---|
| 公开静态版 | [`web/`](../web/) | 部署到 GitHub Pages，打开就能用，不收集学生数据 |
| 校园版 | [`school/`](../school/) | 老师电脑运行 Node.js 服务，局域网内学生答题，老师后台查看记录 |

## 文档

| 文档 | 用途 |
|---|---|
| [内容大纲](content-outline.md) | 四个模块的故事、讲解、互动和测验设计 |
| [模块制作模板](module-template.md) | 复制页面结构、互动组件和测验题目的写法 |
| [课堂测试方案](testing-plan.md) | 两个版本的测试流程、匿名记录、反馈渠道和隐私要求 |
| [合作者 Review 清单](review-checklist.md) | 内容、语气、隐私、技术和无障碍检查项 |
| [反馈记录](feedback/README.md) | 如何保存和整理匿名反馈 |
| [改进记录](changelog.md) | 每次根据反馈做了什么修改 |
| [设计规范](design-system.md) | 颜色、字号、组件和文案语气 |

## 当前状态

- 公开静态版：已完成，中英文两个版本（`web/` 和 `web/en/`）
- 校园版：已完成，位于 `school/`，包含中英文界面
- 启动器：Windows / macOS / Linux 脚本已就绪
- 反馈渠道：公开 GitHub Issue + 项目邮箱（主要 `butelebao7@gmail.com`，备用 `khankhulun@gmail.com`）
- 课堂测试：尚未开始
- GitHub Pages：尚未启用

## 反馈渠道

- **GitHub Issue**：适合内容建议、错别字、页面 bug。Issue 是公开的，不要写学生或学校信息。
- **项目邮箱 1（主要）**：`butelebao7@gmail.com`，课堂测试汇总、老师观察记录。
- **项目邮箱 2（备用）**：`khankhulun@gmail.com`，家长反馈、合作沟通。
- **校园版老师后台**：直接查看匿名编号的答题记录，不经过邮箱。

邮箱链接位于 `web/teachers.html` 的“反馈方式”部分。
