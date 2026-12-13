<div align="center">
  <img src="web/images/mascot.svg" width="110" alt="Xiao Wen the robot">
</div>

<h1 align="center">ai-using-guidance</h1>

<p align="center">
  <strong>AI 小课堂 (AI Classroom)</strong><br>
  Free AI literacy for primary school students<br>
  <em>Be a friend to AI—and its coach.</em>
</p>

<p align="center">
  <a href="https://campus-ai-using.github.io/ai-using-guidance/en/">English site</a> ·
  <a href="https://campus-ai-using.github.io/ai-using-guidance/">Chinese site</a> ·
  <a href="school/README.md">Campus edition (Chinese)</a> ·
  <a href="https://github.com/campus-ai-using/ai-using-guidance/issues/new">Feedback</a>
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-active-0f766e?style=flat-square">
  <img alt="Public site" src="https://img.shields.io/badge/public%20site-live-0f766e?style=flat-square">
  <img alt="Languages" src="https://img.shields.io/badge/languages-Chinese%20%7C%20English-f59e0b?style=flat-square">
  <img alt="Campus" src="https://img.shields.io/badge/campus-Node.js-339933?style=flat-square&logo=node.js&logoColor=white">
  <img alt="Privacy" src="https://img.shields.io/badge/privacy-no%20student%20tracking-126c34?style=flat-square">
</p>

---

## At a Glance

| Item               | Details                                                                    |
| ------------------ | -------------------------------------------------------------------------- |
| **Public edition** | Bilingual static website deployed on GitHub Pages                          |
| **Campus edition** | Teacher's computer + LAN, Node.js backend, teacher dashboard               |
| **Four modules**   | Effective use · Critical thinking · Responsible use · Independent thinking |
| **Stack**          | Vanilla HTML / CSS / JS · Node.js 18+ · local JSON                         |
| **Privacy**        | Public edition collects no data; campus edition uses anonymous codes only  |
| **Status**         | Public site live; campus edition complete; classroom testing pending       |

## Architecture

```mermaid
flowchart LR
    A["web/ Chinese"] --> P["GitHub Pages"]
    B["web/en/ English"] --> P
    C["school/ Campus edition"] --> L["Teacher's computer"]
    L --> T["Teacher dashboard /teacher/"]
    L --> S["Student pages / and /en/"]
```

## Quick Links

| I want to…              | Go to                                                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Try it now              | [English site](https://campus-ai-using.github.io/ai-using-guidance/en/) · [Chinese site](https://campus-ai-using.github.io/ai-using-guidance/) |
| Run it locally          | [Quick start](#quick-start)                                                                                                                    |
| View the campus edition | [Campus edition guide (Chinese)](school/README.md)                                                                                             |
| Give feedback           | [Feedback and contact](#feedback)                                                                                                              |

---

> A free AI literacy project that helps primary school students learn to use AI effectively, critically and responsibly, while maintaining their own independent thinking.

## 1. Project Overview

Many primary school students are already using AI, but few are taught **how to use it well**: AI makes mistakes, some information should never be shared with AI, using AI for homework may count as cheating, and students need to learn how to use AI to learn rather than to let it do the work for them.

This project uses four short modules, stories, interactive exercises, and pre-lesson/post-lesson quizzes to guide children toward healthy AI habits.

**Target users**

| Role            | Description                                                                    |
| --------------- | ------------------------------------------------------------------------------ |
| Primary users   | Upper-grade students at partner primary schools (approximately 9–12 years old) |
| Secondary users | Teachers (for classroom use), parents (using it with their children)           |

**SMART goals**

- Complete at least **4** educational modules
- Invite at least **10 students** to take part in testing
- Make at least **3 improvements** based on feedback
- Complete the project within **13 weeks**

## 2. Two Editions

The project is split into two independent subprojects that share the same four modules.

| Edition                   | Location  | Access                                                                    | Data                                                  |
| ------------------------- | --------- | ------------------------------------------------------------------------- | ----------------------------------------------------- |
| **Public static edition** | `web/`    | GitHub Pages; works directly in a browser                                 | Stored only in the student's browser localStorage     |
| **Campus edition**        | `school/` | Runs on the teacher's computer; students access it over the local network | Stored on the teacher's computer under `school/data/` |

### 2.1 Public Static Edition

- Brand: **AI 小课堂 (AI Classroom)**
- Chinese site: <https://campus-ai-using.github.io/ai-using-guidance/>
- English site: <https://campus-ai-using.github.io/ai-using-guidance/en/>
- No registration, no backend, no third-party analytics
- The teacher/parent page provides a teaching guide, discussion questions, and feedback channels
- It does not include a classroom observation record sheet; use the campus edition when full records are needed

### 2.2 Campus Edition

- Backend: Node.js + a local JSON database, **with no npm dependencies**
- The teacher's computer runs the service; students access it on the same Wi-Fi
- The teacher dashboard is available separately at `/teacher/`; a password is set on first use
- Students use **anonymous codes** and do not enter their real names
- Student pages **do not expose the teacher dashboard**
- Teachers can view each anonymous code's Module 1–4 pre-lesson/post-lesson scores and selected answer for every question, and export CSV files
- Chinese and English interfaces: Chinese entry `/`, English entry `/en/`
- iPad and phone are access devices only; the service must run on a Windows, macOS, or Linux computer

<a id="quick-start"></a>

## 3. Quick Start

### 3.1 Public Static Edition

Visit:

```text
https://campus-ai-using.github.io/ai-using-guidance/
```

Local preview:

```bash
cd ai-using-guidance
python3 -m http.server 8000
```

Open:

```text
http://localhost:8000/web/
```

You can also open `web/index.html` directly.

### 3.2 Campus Edition

| OS      | How to start                                                                       |
| ------- | ---------------------------------------------------------------------------------- |
| Windows | Double-click `school/launcher/start-windows.bat`                                   |
| macOS   | Double-click `school/launcher/start-macos.command`; if blocked, right-click → Open |
| Linux   | `bash school/launcher/start-linux.sh`                                              |

The launcher will:

1. Check whether Node.js is available
2. Use it if present
3. Otherwise download the pinned Node.js version (v24.24.0) and verify it
4. If the download fails, use the offline package in `school/launcher/offline/`
5. Start the service and open the teacher dashboard

Teacher dashboard:

```text
http://localhost:3210/teacher/
```

Student entry point (use the local network address shown in the teacher dashboard):

```text
http://<teacher-computer-LAN-IP>:3210/
```

English entry points:

```text
http://<teacher-computer-LAN-IP>:3210/en/
http://localhost:3210/en/teacher/
```

First use:

1. Open the teacher dashboard on the teacher's computer
2. Set a teacher password (at least 6 characters)
3. Create a class and enter the class name and number of anonymous codes
4. Give students the student URL and class code
5. Students enter the class code and anonymous code to join

> The first password setup must be completed on the teacher's computer. Other devices cannot complete the initial setup.

## 4. Four Learning Modules

| #   | Module          | What we tell children                             | Interaction                            |
| --- | --------------- | ------------------------------------------------- | -------------------------------------- |
| 1   | **Effective**   | How to talk to AI so it understands               | Prompt comparison + rewriting exercise |
| 2   | **Critical**    | AI can be wrong—can you spot it?                  | Find-the-error game                    |
| 3   | **Responsible** | Which secrets should you never tell AI?           | Scenario-based multiple choice         |
| 4   | **Independent** | AI is a coach, not someone who does your homework | Scenario choices + consequence display |

Every module follows the same structure:

1. **Scenario**: a short, relatable story
2. **Explanation**: explain one idea in simple language
3. **Interactive practice**: choice / find-the-error / rewriting
4. **Quiz**: 3 questions before the lesson and 3 after the lesson
5. **One-sentence takeaway**: a phrase children can repeat

## 5. Technical Design

| Item              | Public static edition   | Campus edition                                      |
| ----------------- | ----------------------- | --------------------------------------------------- |
| Frontend          | Vanilla HTML / CSS / JS | Reuses the four modules from the public edition     |
| Hosting           | GitHub Pages            | Runs locally on the teacher's computer              |
| Backend           | None                    | Node.js 18+ (built-in modules, no npm dependencies) |
| Database          | None                    | Local JSON file                                     |
| Data location     | Browser localStorage    | `school/data/school-data.json`                      |
| Teacher dashboard | None                    | `/teacher/`, password-protected                     |
| Deployment        | GitHub Actions          | One-click launch scripts                            |

**Campus edition data file**

```text
school/data/school-data.json
```

- Ignored by `.gitignore`; it is not committed to the repository
- Backup: copy this file
- Migration: copy the entire `school/` folder
- Reset: stop the service and delete this file

## 6. Repository Structure

```text
ai-using-guidance/
├── index.html                  # Local entry point; redirects to web/
├── web/                        # Public static edition: AI Classroom
│   ├── index.html
│   ├── teachers.html           # Teacher/parent guide and feedback
│   ├── en/                     # English edition
│   ├── modules/                # Four modules
│   ├── css/
│   ├── js/
│   ├── images/
│   └── README.md
├── school/                     # Campus edition
│   ├── server/                 # Node.js backend
│   ├── public/                 # Student pages + teacher dashboard (including en/)
│   ├── launcher/               # Windows/macOS/Linux launchers + offline package docs
│   ├── tools/sync-content.mjs  # Sync module content from web/
│   ├── data/                   # Local database (not committed)
│   └── README.md
├── docs/                       # Shared project documentation
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/pages.yml     # Deploy web/ to GitHub Pages
├── .gitignore
├── README.md
└── README.en.md
```

## 7. Privacy and Safety

- **The public edition collects no personal information**: no registration, names, schools, photos, or contact details are required
- **The campus edition uses anonymous codes only**: students do not enter their real names
- Campus edition data is stored only on the teacher's computer and is not sent to the internet
- The teacher dashboard requires a password; first-time setup is restricted to the teacher's computer
- Student pages do not display an entry to the teacher dashboard
- No third-party analytics, advertising, social plugins, or external fonts
- Neither edition connects to a live AI chat; every "AI answer" is a pre-written example
- GitHub Issues are public; never include student names, schools, photos, or raw classroom data
- Use the campus teacher dashboard for classroom data, or send aggregated results through the project email

<a id="feedback"></a>

## 8. Feedback and Contact

| Channel                      | Purpose                                      | Notes                                                           |
| ---------------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| **Primary email**            | `butelebao7@gmail.com`                       | Classroom test summaries, teacher observations, general contact |
| **Backup email**             | `khankhulun@gmail.com`                       | Use if the primary email does not reply                         |
| **GitHub Issues**            | Content suggestions, typos, page bugs        | Public; do not include student information                      |
| **Campus teacher dashboard** | View anonymous answer records and export CSV | Data stays on the teacher's computer                            |

> For anything involving students, raw classroom data, or identifiable information, use email or the campus dashboard—not a public Issue.

## 9. Test Status

Self-test results as of 2026-12-13:

| Item                                               | Status                                                |
| -------------------------------------------------- | ----------------------------------------------------- |
| Public edition: four modules                       | Passed                                                |
| English public pages (quizzes, progress, reset)    | Passed                                                |
| Chinese/English language switch links              | Passed                                                |
| Pre-lesson/post-lesson quizzes                     | Passed; full score 3/3                                |
| Find-the-error interaction                         | Passed                                                |
| Learning progress / reset progress                 | Passed                                                |
| Campus edition: first-time password setup          | Passed                                                |
| Campus edition: login / create class               | Passed                                                |
| Campus edition: Chinese and English interfaces     | Passed                                                |
| Student joins class / submits quiz                 | Passed                                                |
| Teacher dashboard: scores and per-question options | Passed                                                |
| Export scores / answer-details CSV                 | Passed                                                |
| Student pages: no teacher entry                    | Passed                                                |
| 320 / 390 / 1440 px widths                         | No horizontal overflow                                |
| GitHub Pages deployment                            | Successful                                            |
| Launcher without Node.js (auto-download)           | Tested on Linux                                       |
| Windows / macOS launchers                          | Syntax and logic checked; real-device testing pending |
| Classroom test with at least 10 students           | Not started                                           |
| At least 3 improvements                            | Not started                                           |

## 10. Documentation

| Document                                                  | Purpose                                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [Project documentation index](docs/README.md)             | Index of all working documents                                                 |
| [Content outline](docs/content-outline.md)                | Stories, explanations, interactions, and quiz design for the four modules      |
| [Module template](docs/module-template.md)                | Page skeleton, quiz questions, multiple-choice and find-the-error interactions |
| [Classroom testing plan](docs/testing-plan.md)            | Test process, anonymous records, feedback channels, and privacy requirements   |
| [Collaborator review checklist](docs/review-checklist.md) | Content, tone, privacy, technical, and accessibility checks                    |
| [Design system](docs/design-system.md)                    | Colors, typography, components, and tone of voice                              |
| [Feedback records](docs/feedback/README.md)               | Templates and principles for anonymous feedback                                |
| [Changelog](docs/changelog.md)                            | What was changed after each round of feedback                                  |

> The linked working documents and the campus edition guide are currently written in Chinese.

## 11. Current Progress

- [x] Define project direction and SMART goals
- [x] Contact partner schools
- [x] Complete outlines for the four modules
- [x] Complete Modules 1–4
- [x] Complete the public static edition (`web/`)
- [x] Complete the Chinese and English public editions
- [x] Complete the campus edition (`school/`: backend, teacher dashboard, launchers, Chinese/English UI)
- [x] Add project contact emails
- [x] Deploy to GitHub Pages
- [ ] Collaborator review
- [ ] Real-device testing on Windows / macOS
- [ ] Classroom test (at least 10 students)
- [ ] Complete at least 3 improvements
- [ ] Finalize the division of labor and project summary

## 12. Known Limitations

- The campus edition is designed for the **same local network** only; it does not provide public internet access
- Data is stored in a local JSON file, which is suitable for small-scale use by a class or a single school
- The teacher dashboard refreshes every 5 seconds; it is not real-time push
- There is no built-in QR code; teachers must write the URL and class code on the board or print them
- There is only one teacher password; there is no multi-teacher account system
- Module stories are currently draft examples; collaborators should adapt them based on real classroom experience
- The public edition does not include a classroom observation record sheet; use the campus edition for full records

## 13. How to Contribute

1. Clone the repository:

   ```bash
   git clone https://github.com/campus-ai-using/ai-using-guidance.git
   ```

2. Create a branch for new work:

   ```bash
   git checkout -b feature-name
   ```

3. After changing modules in the public edition, sync them to the campus edition:

   ```bash
   node school/tools/sync-content.mjs
   ```

4. Run the campus edition locally:

   ```bash
   node school/server/server.mjs
   ```

5. Open a Pull Request and ask another member to review it before merging.

6. Do not commit:
   - `school/data/school-data.json`
   - `school/launcher/runtime/`
   - Any student names, photos, original homework, or raw classroom data

## 14. Original 13-Week Plan (Kept for Project History)

<details>
<summary>Expand to view</summary>

| Week  | Task                                                                                     | Deliverable                        |
| ----- | ---------------------------------------------------------------------------------------- | ---------------------------------- |
| 1–2   | Research existing AI literacy resources; define outlines for the four modules            | Module outline document            |
| 3–4   | Learn HTML, CSS, and JS; sketch the website                                              | Sketch, homepage framework         |
| 5     | Complete Module 1                                                                        | Module 1 page                      |
| 6     | Complete Module 2                                                                        | Module 2 page                      |
| 7     | Complete Module 3                                                                        | Module 3 page                      |
| 8     | Complete Module 4                                                                        | Module 4 page                      |
| 9     | Launch GitHub Pages; ask teachers to try it; prepare the parent notice and questionnaire | Accessible website link            |
| 10    | Classroom test (at least 10 students)                                                    | Quiz data + feedback questionnaire |
| 11–12 | Make at least 3 improvements based on feedback                                           | `docs/changelog.md`                |
| 13    | Wrap up, organize data, and write the project reflection                                 | Final website + summary            |

</details>

---

**Project name**: `ai-using-guidance` · **Course name**: AI 小课堂 (AI Classroom)
**Primary contact**: butelebao7@gmail.com · **Backup contact**: khankhulun@gmail.com
