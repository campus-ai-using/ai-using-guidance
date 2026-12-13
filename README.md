<div align="center">
  <img src="web/images/mascot.svg" width="110" alt="小问机器人">
</div>

<h1 align="center">ai-using-guidance</h1>

<p align="center">
  <strong>AI 小课堂</strong><br>
  给小学生的免费 AI 素养课<br>
  <em>Be a friend to AI—and its coach.</em>
</p>

<p align="center">
  <a href="https://campus-ai-using.github.io/ai-using-guidance/">中文站</a> ·
  <a href="https://campus-ai-using.github.io/ai-using-guidance/en/">English site</a> ·
  <a href="school/README.md">校园版</a> ·
  <a href="https://github.com/campus-ai-using/ai-using-guidance/issues/new">反馈</a>
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-active-0f766e?style=flat-square">
  <img alt="Public site" src="https://img.shields.io/badge/public%20site-live-0f766e?style=flat-square">
  <img alt="Languages" src="https://img.shields.io/badge/languages-%E4%B8%AD%E6%96%87%20%7C%20English-f59e0b?style=flat-square">
  <img alt="Campus" src="https://img.shields.io/badge/campus-Node.js-339933?style=flat-square&logo=node.js&logoColor=white">
  <img alt="Privacy" src="https://img.shields.io/badge/privacy-no%20student%20tracking-126c34?style=flat-square">
</p>

---

## 项目一览

| 项目         | 说明                                           |
| ------------ | ---------------------------------------------- |
| **公开版**   | 中英文静态网站，部署在 GitHub Pages            |
| **校园版**   | 老师电脑 + 局域网，Node.js 后端，老师后台      |
| **四个模块** | 有效使用 · 批判思考 · 负责任 · 独立思考        |
| **技术栈**   | 原生 HTML / CSS / JS · Node.js 18+ · 本地 JSON |
| **隐私**     | 公开版不收集信息；校园版只使用匿名编号         |
| **状态**     | 公开版已上线；校园版已完成；课堂测试待开始     |

## 架构

```mermaid
flowchart LR
    A["web/ 中文"] --> P["GitHub Pages"]
    B["web/en/ English"] --> P
    C["school/ 校园版"] --> L["老师电脑"]
    L --> T["老师后台 /teacher/"]
    L --> S["学生页面 / 和 /en/"]
```

## 快速入口

| 我想……     | 去哪里                                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 直接体验   | [中文站](https://campus-ai-using.github.io/ai-using-guidance/) · [English site](https://campus-ai-using.github.io/ai-using-guidance/en/) |
| 本地运行   | [快速开始](#quick-start)                                                                                                                 |
| 查看校园版 | [校园版说明](school/README.md)                                                                                                           |
| 反馈       | [反馈与联系](#feedback)                                                                                                                  |

---

> 一个免费的 AI 素养学习项目：帮助小学生有效、批判、负责任地使用 AI，并保持独立思考。
>
> A free AI literacy project that helps primary school students learn to use AI effectively, critically and responsibly, while keeping their own independent thinking.

## 1. 项目简介

现在很多小学生已经在接触 AI，但很少有人教他们**怎么用好 AI**：AI 会出错、哪些信息不能告诉 AI、用 AI 写作业算不算作弊、怎样用 AI 帮自己学会而不是替自己做。

这个项目用 4 个短模块，配合故事、互动和课前 / 课后小测，引导孩子形成好的 AI 使用习惯。

**目标用户**

| 角色     | 说明                                     |
| -------- | ---------------------------------------- |
| 主要用户 | 合作小学的高年级学生（约 9–12 岁）       |
| 次要用户 | 老师（课堂使用）、家长（和孩子一起使用） |

**SMART 目标**

- 完成至少 **4 个**教育模块
- 邀请至少 **10 名学生**参与测试
- 根据反馈完成至少 **3 项改进**
- 在 **13 周**内完成

## 2. 两个版本

项目分成两个独立的子项目，共用同一套四个模块的内容。

| 版本           | 位置      | 访问方式                             | 数据                          |
| -------------- | --------- | ------------------------------------ | ----------------------------- |
| **公开静态版** | `web/`    | GitHub Pages，打开浏览器就能用       | 只存在学生本机 localStorage   |
| **校园版**     | `school/` | 老师电脑运行服务，学生通过局域网访问 | 保存在老师电脑 `school/data/` |

### 2.1 公开静态版

- 品牌：**AI 小课堂**
- 中文在线地址：<https://campus-ai-using.github.io/ai-using-guidance/>
- 英文在线地址：<https://campus-ai-using.github.io/ai-using-guidance/en/>
- 无需注册、无后端、无第三方统计
- 老师 / 家长页提供教学指南、讨论问题和反馈方式
- 没有课堂观察记录表；需要完整答题记录时使用校园版

### 2.2 校园版

- 后端：Node.js + 本地 JSON 数据库，**无 npm 依赖**
- 老师电脑启动服务，学生在同一 Wi-Fi 下访问
- 老师后台独立在 `/teacher/`，首次使用设置密码
- 学生使用**匿名编号**，不填写真实姓名
- 学生页面**没有老师后台入口**
- 老师可以查看每个编号的模块 1–4 课前 / 课后成绩、每道题选项，并导出 CSV
- 中文 / 英文两个界面：中文入口 `/`，英文入口 `/en/`
- iPad / 手机只作为访问终端；服务需要运行在 Windows / macOS / Linux 电脑上

<a id="quick-start"></a>

## 3. 快速开始

### 3.1 公开静态版

直接访问：

```text
https://campus-ai-using.github.io/ai-using-guidance/
```

本地预览：

```bash
cd ai-using-guidance
python3 -m http.server 8000
```

打开：

```text
http://localhost:8000/web/
```

也可以直接打开 `web/index.html`。

### 3.2 校园版

| 系统    | 启动方式                                                        |
| ------- | --------------------------------------------------------------- |
| Windows | 双击 `school/launcher/start-windows.bat`                        |
| macOS   | 双击 `school/launcher/start-macos.command`；被拦截时右键 → 打开 |
| Linux   | `bash school/launcher/start-linux.sh`                           |

启动器会：

1. 检查电脑上有没有 Node.js
2. 有就直接用
3. 没有就下载固定版本 Node.js（v24.24.0）并校验
4. 下载失败时使用 `school/launcher/offline/` 离线包
5. 启动服务并打开老师后台

老师后台：

```text
http://localhost:3210/teacher/
```

学生入口（以老师后台显示的局域网地址为准）：

```text
http://<老师电脑局域网 IP>:3210/
```

英文入口：

```text
http://<老师电脑局域网 IP>:3210/en/
http://localhost:3210/en/teacher/
```

第一次使用：

1. 在老师电脑上打开老师后台
2. 设置老师密码（至少 6 位）
3. 新建课堂，填写课堂名称和匿名编号数量
4. 把学生入口网址和课堂码发给学生
5. 学生输入课堂码 + 匿名编号加入

> 首次设置密码必须在老师电脑上完成；其他设备不能代替老师电脑完成首次设置。

## 4. 四个学习模块

| #   | 模块                     | 给孩子的说法                  | 互动形式            |
| --- | ------------------------ | ----------------------------- | ------------------- |
| 1   | **Effective** 有效使用   | 怎么跟 AI 说话，它才听得懂    | 问法对比 + 改写练习 |
| 2   | **Critical** 批判思考    | AI 也会说错话，你能发现吗？   | “找错误”游戏        |
| 3   | **Responsible** 负责任   | 哪些秘密不能告诉 AI？         | 情景选择题          |
| 4   | **Independent** 独立思考 | AI 是教练，不是替你做作业的人 | 情景选择 + 后果展示 |

每个模块统一结构：

1. **场景**：一个贴近生活的小故事
2. **讲解**：用简单的话讲清楚一个道理
3. **互动练习**：选择 / 找错误 / 改写
4. **小测验**：课前、课后各 3 题
5. **一句话记住**：孩子能复述的口诀

## 5. 技术方案

| 项目     | 公开静态版           | 校园版                               |
| -------- | -------------------- | ------------------------------------ |
| 前端     | 原生 HTML / CSS / JS | 复用公开版四个模块                   |
| 托管     | GitHub Pages         | 老师电脑本地运行                     |
| 后端     | 无                   | Node.js 18+（内置模块，无 npm 依赖） |
| 数据库   | 无                   | 本地 JSON 文件                       |
| 数据位置 | 浏览器 localStorage  | `school/data/school-data.json`       |
| 老师后台 | 无                   | `/teacher/`，密码登录                |
| 部署     | GitHub Actions       | 一键启动脚本                         |

**校园版数据文件**

```text
school/data/school-data.json
```

- 已加入 `.gitignore`，不会提交到仓库
- 备份：直接复制这个文件
- 迁移：复制整个 `school/` 文件夹
- 重置：停止服务后删除该文件

## 6. 目录结构

```text
ai-using-guidance/
├── index.html                  # 本地入口，自动跳转到 web/
├── web/                        # 公开静态版：AI 小课堂
│   ├── index.html
│   ├── teachers.html           # 老师 / 家长教学指南与反馈
│   ├── en/                     # English edition
│   ├── modules/                # 四个模块
│   ├── css/
│   ├── js/
│   ├── images/
│   └── README.md
├── school/                     # 校园版
│   ├── server/                 # Node.js 后端
│   ├── public/                 # 学生页面 + 老师后台（含 en/ 英文版）
│   ├── launcher/               # Windows / macOS / Linux 启动器 + 离线包说明
│   ├── tools/sync-content.mjs  # 从 web/ 同步模块内容
│   ├── data/                   # 本地数据库（不提交）
│   └── README.md
├── docs/                       # 两个子项目共用的工作文档
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/pages.yml     # 部署 web/ 到 GitHub Pages
├── .gitignore
├── README.md
└── README.en.md
```

## 7. 隐私与安全

- **公开版不收集任何个人信息**：不需要注册，不要求姓名、学校、照片或联系方式
- **校园版只使用匿名编号**：不填写学生真实姓名
- 校园版数据只保存在老师电脑，不发送到互联网
- 老师后台需要密码；首次设置只允许在老师电脑上完成
- 学生页面不显示老师后台入口
- 不使用第三方统计、广告、社交插件或外部字体
- 两个版本都不接入真实 AI 聊天，所有“AI 回答”都是预先写好的示例
- GitHub Issue 是公开的，不要写学生姓名、学校、照片或课堂原始数据
- 课堂数据请使用校园版老师后台，或通过项目邮箱提交汇总结果

<a id="feedback"></a>

## 8. 反馈与联系

| 渠道               | 用途                             | 注意                             |
| ------------------ | -------------------------------- | -------------------------------- |
| **主要邮箱**       | `butelebao7@gmail.com`           | 课堂测试汇总、老师观察、一般联系 |
| **备用邮箱**       | `khankhulun@gmail.com`           | 主邮箱没回复时使用               |
| **GitHub Issue**   | 内容建议、错别字、页面 bug       | 公开，不要写学生信息             |
| **校园版老师后台** | 查看匿名编号的答题记录、导出 CSV | 数据只保存在老师电脑             |

> 涉及学生、课堂原始数据或可识别身份的信息，请走邮箱或校园版后台，不要发公开 Issue。

## 9. 测试状态

截至 2026-12-13 的自测结果：

| 项目                                 | 状态                               |
| ------------------------------------ | ---------------------------------- |
| 公开版四个模块                       | 通过                               |
| 公开版英文页面（测验 / 进度 / 重置） | 通过                               |
| 中英文切换链接                       | 通过                               |
| 课前 / 课后小测                      | 通过，满分 3/3                     |
| “找错误”互动                         | 通过                               |
| 学习进度 / 清除进度                  | 通过                               |
| 校园版首次设置密码                   | 通过                               |
| 校园版登录 / 新建课堂                | 通过                               |
| 校园版中英文界面                     | 通过                               |
| 学生加入课堂 / 提交小测              | 通过                               |
| 老师后台查看成绩与每题选项           | 通过                               |
| 导出成绩 / 答题明细 CSV              | 通过                               |
| 学生页面无老师入口                   | 通过                               |
| 320 / 390 / 1440 宽度                | 无横向溢出                         |
| GitHub Pages 部署                    | 已成功                             |
| 启动器无 Node 自动下载               | Linux 实测通过                     |
| Windows / macOS 启动器               | 语法与逻辑检查通过，待真实设备实测 |
| 至少 10 名学生课堂测试               | 未开始                             |
| 至少 3 项改进                        | 未开始                             |

## 10. 文档

| 文档                                           | 用途                                   |
| ---------------------------------------------- | -------------------------------------- |
| [项目文档入口](docs/README.md)                 | 所有工作文档的索引                     |
| [内容大纲](docs/content-outline.md)            | 四个模块的故事、讲解、互动和测验设计   |
| [模块制作模板](docs/module-template.md)        | 页面骨架、测验题、选择题、找错误互动   |
| [课堂测试方案](docs/testing-plan.md)           | 测试流程、匿名记录、反馈渠道和隐私要求 |
| [合作者 Review 清单](docs/review-checklist.md) | 内容、语气、隐私、技术和无障碍检查     |
| [设计规范](docs/design-system.md)              | 颜色、字号、组件和文案语气             |
| [反馈记录](docs/feedback/README.md)            | 匿名反馈的记录模板和整理原则           |
| [改进记录](docs/changelog.md)                  | 每次根据反馈做了什么修改               |

## 11. 当前进度

- [x] 确定项目方向和 SMART 目标
- [x] 联系合作学校
- [x] 完成 4 个模块大纲
- [x] 完成模块 1–4
- [x] 完成公开静态版 `web/`
- [x] 完成公开版中英文两个版本
- [x] 完成校园版 `school/`（后端、老师后台、启动器、中英文界面）
- [x] 填写项目联系邮箱
- [x] 部署 GitHub Pages
- [ ] 合作者 review
- [ ] Windows / macOS 真实设备测试
- [ ] 课堂测试（≥ 10 名学生）
- [ ] 完成 ≥ 3 项改进
- [ ] 确定最终分工和项目总结

## 12. 已知限制

- 校园版只面向**同一局域网**，不提供公网访问
- 数据使用本地 JSON 文件，适合一个班 / 一所学校的小规模使用
- 老师后台每 5 秒自动刷新，不是实时推送
- 没有内置二维码，老师需要把网址和课堂码写在黑板或打印出来
- 只有一个老师密码，没有多教师账号体系
- 模块故事目前是示例草稿，建议合作者结合真实课堂经验再调整
- 公开版没有课堂观察记录表；需要完整记录请使用校园版

## 13. 如何协作

1. 克隆仓库：

   ```bash
   git clone https://github.com/campus-ai-using/ai-using-guidance.git
   ```

2. 新功能先建分支：

   ```bash
   git checkout -b feature-name
   ```

3. 修改公开版模块后，同步到校园版：

   ```bash
   node school/tools/sync-content.mjs
   ```

4. 本地运行校园版：

   ```bash
   node school/server/server.mjs
   ```

5. 完成后发起 Pull Request，请另一位成员 review 后再合并。

6. 不要提交：
   - `school/data/school-data.json`
   - `school/launcher/runtime/`
   - 任何学生姓名、照片、作业原件或课堂原始数据

## 14. 原始 13 周计划（保留作项目记录）

<details>
<summary>展开查看</summary>

| 周次  | 任务                                                | 交付物              |
| ----- | --------------------------------------------------- | ------------------- |
| 1–2   | 调研现有 AI 素养资源；确定 4 个模块的大纲           | 模块大纲文档        |
| 3–4   | 学习 HTML、CSS、JS；画网站草图                      | 草图、首页框架      |
| 5     | 完成模块 1                                          | 模块 1 页面         |
| 6     | 完成模块 2                                          | 模块 2 页面         |
| 7     | 完成模块 3                                          | 模块 3 页面         |
| 8     | 完成模块 4                                          | 模块 4 页面         |
| 9     | 上线 GitHub Pages；请老师试用；准备家长告知书和问卷 | 可访问的网站链接    |
| 10    | 课堂测试（至少 10 名学生）                          | 测验数据 + 反馈问卷 |
| 11–12 | 根据反馈做至少 3 项改进                             | `docs/changelog.md` |
| 13    | 收尾，整理数据，写项目反思                          | 最终版网站 + 总结   |

</details>

---

**项目名**：`ai-using-guidance`　**课程名**：AI 小课堂
**主要联系**：butelebao7@gmail.com　**备用联系**：khankhulun@gmail.com
