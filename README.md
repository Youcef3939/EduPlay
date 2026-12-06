<div align="center">
  <img src="apps/web/public/logo.svg" alt="EduPlay Logo" width="96" height="96" />
  <h1>EduPlay</h1>
  <p>
    <strong>An interactive learning web application that helps students master lessons through structured text, visual diagrams, embedded videos, an in-lesson tutor, and interactive quizzes.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 14" />
    <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/GSAP-3.15-88CE02?style=for-the-badge&logo=greensock&logoColor=black" alt="GSAP" />
    <img src="https://img.shields.io/badge/Database-None_(File--Based)-4F46E5?style=for-the-badge" alt="Zero Database" />
  </p>
</div>

---

## Table of Contents

- [Overview](#overview)
- [Demo Credentials](#demo-credentials)
- [Key Features](#key-features)
- [Available Subjects & Content](#available-subjects--content)
- [Tech Stack & Design System](#tech-stack--design-system)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Content Authoring Guide](#content-authoring-guide)
- [Routes & API Reference](#routes--api-reference)

---

## Overview

**EduPlay** is a Next.js App Router monorepo designed around a zero-database, file-based content architecture. All courses, quizzes, and media assets live in plain folders at the repository root (`courses/`, `quizzes/`, `media/`) and are read server-side with Node `fs`.

Students sign in to browse subjects, read lessons split into unlockable levels with express key-takeaway cards, watch embedded YouTube explainers, ask questions to a built-in lesson tutor, and validate their understanding through animated quizzes with instant feedback.

---

## Demo Credentials

Use the built-in student account to unlock `/subjects`, courses, and quizzes:

| Field | Value |
| :--- | :--- |
| **Username** | `student` |
| **Password** | `eduplay123` |

Authentication uses an `HttpOnly` cookie (`eduplay_session`) enforced by Next.js middleware (`apps/web/middleware.ts`).

---

## Key Features

- **Animated Landing Page (`/`)**
  - Built with GSAP & ScrollTrigger (and respects `prefers-reduced-motion`).
  - Features an interactive SVG graph hero (`InteractiveGraphHero.tsx`), an interactive 3-step walkthrough (`InteractiveHowItWorks.tsx`), animated stats counters, and a live multi-subject Mini-Quiz preview (`MiniQuiz.tsx`).
- **Protected Student Workspace**
  - Middleware keeps `/` and `/login` public while redirecting unauthenticated visitors to `/login` for `/subjects/*`.
  - Authenticated users visiting `/login` are automatically routed to `/subjects`.
- **Searchable Subject Catalogue (`/subjects`)**
  - Live search across subject names, descriptions, and topics, plus tab filters (`SubjectsList.tsx`).
  - Displays estimated study time, chapter titles, and topic tags for each subject.
- **Level-Based Course Reader (`/subjects/[subjectId]`)**
  - **Express Summary:** Automatically extracts key ideas into an *"L'essentiel à retenir"* card grid.
  - **Progressive Levels:** Splits `##` markdown sections into sequential levels with progress persisted in `localStorage`.
  - **Rich Media:** Renders course illustrations from `public/media/` and embeds YouTube videos or playlists directly in a responsive 16:9 `<iframe>`.
- **Built-In Subject Tutor (`SubjectTutor.tsx`)**
  - Floating Q&A assistant inside every course page that searches the active lesson's sections via keyword matching, cites the matching section, and provides subject-specific prompt suggestions.
- **Interactive Quiz Runner (`/subjects/[subjectId]/quiz`)**
  - Normalizes quiz JSON files through a dedicated adapter (`normalizeQuizData` in `apps/web/lib/content.ts`).
  - Features an animated progress bar, instant correct/incorrect option feedback, and a score count-up results screen.

---

## Available Subjects & Content

All four subjects defined in `apps/web/lib/subjects.ts` are active and backed by files at the repository root:

| Subject | Route | Course File | Quiz Questions | Media Included |
| :--- | :--- | :--- | :---: | :--- |
| **Math** | `/subjects/math` | `courses/math/graphe_orientes_non_orientes.txt` | 5 | Diagram (`graphes_orientes.png`) + YouTube video |
| **English** | `/subjects/english` | `courses/english/study_skills.txt` | 10 | Diagram (`study_skills.png`) + YouTube playlist |
| **Informatique** | `/subjects/informatique` | `courses/informatique/introduction_informatique.txt` | 10 | YouTube video |
| **Multimedia** | `/subjects/multimedia` | `courses/multimedia/chapter1_introduction_multimedia.txt` | 5 | 2 Diagrams (`domaine_multimedia.png`, `types_de_medias.png`) + YouTube video |

> `/subjects/math` and `/subjects/math/quiz` are available both as explicit routes and via the dynamic `/subjects/[subjectId]` and `/subjects/[subjectId]/quiz` routes.

---

## Tech Stack & Design System

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript 5.6 |
| **UI & Styling** | Tailwind CSS 3.4, `clsx`, `tailwind-merge`, `lucide-react` |
| **Animations** | GSAP 3.15 (`@gsap/react`, `ScrollTrigger`) |
| **Typography** | Nunito (Google Fonts) |
| **Content Layer** | Node.js `fs` (server-side) + prebuild media sync script |

### Color Palette

Defined in `apps/web/tailwind.config.ts`:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `primary` | `#4F46E5` | Indigo — primary buttons, links, brand accents |
| `accent` | `#F59E0B` | Amber — quiz CTAs, badges, highlights |
| `success` | `#10B981` | Emerald — correct answers, completion states |
| `danger` | `#EF4444` | Red — incorrect answers, logout & errors |
| `background` | `#F8FAFC` | Page background |
| `text` | `#0F172A` | Primary body text |
| `muted` | `#64748B` | Secondary labels and metadata |
| `locked` | `#CBD5E1` | Disabled / locked states |

---

## Architecture

EduPlay walks up from `process.cwd()` via `getMonorepoRoot()` in `apps/web/lib/content.ts` until it locates `README.md` and `courses/`, ensuring server-side content loading works regardless of working directory. Before `dev` and `build`, `scripts/copy-media.js` copies root `media/` assets into `apps/web/public/media/` so static images resolve reliably in both local development and serverless deployments (such as Vercel).

```mermaid
%% Generated by https://gitdiagram.com/youcef3939/eduplay
flowchart TD

subgraph group_discovery["Discovery and access"]
  node_landing["Landing page<br/>[page.tsx]"]
  node_landing_view["Landing experience"]
  node_landing_nav["Landing navigation<br/>[LandingNavbar.tsx]"]
  node_howto["How it works"]
  node_mini_quiz["Landing mini-quiz<br/>[MiniQuiz.tsx]"]
  node_login_page["Login page<br/>[page.tsx]"]
end

subgraph group_learning["Learning experience"]
  node_subjects_page["Subject catalogue<br/>[page.tsx]"]
  node_subjects_list["Subject browser<br/>[SubjectsList.tsx]"]
  node_subject_page["Course route<br/>[page.tsx]"]
  node_course_viewer["Course viewer<br/>[CourseViewer.tsx]"]
  node_subject_tutor["Subject tutor<br/>[SubjectTutor.tsx]"]
  node_quiz_routes["Quiz routes<br/>[page.tsx]"]
  node_quiz_runner["Quiz runner<br/>[QuizRunner.tsx]"]
end

subgraph group_content["Learning content"]
  node_quiz_data["Quiz datasets"]
  node_course_data["Course materials"]
  node_media_store["Media library"]
  node_content_lib["Content access<br/>[content.ts]"]
  node_subjects_lib["Subject definitions<br/>[subjects.ts]"]
end

subgraph group_platform["App services"]
  node_auth_api["Session endpoints<br/>[route.ts]"]
  node_logout_api["Logout endpoint<br/>[route.ts]"]
  node_middleware["Access middleware<br/>[middleware.ts]"]
  node_media_api["Media delivery<br/>[route.ts]"]
end

node_student(("Student"))

node_student -->|"opens"| node_landing
node_landing -->|"renders"| node_landing_view
node_landing -->|"loads quiz data"| node_content_lib
node_landing_view -->|"renders"| node_landing_nav
node_landing_view -->|"renders"| node_mini_quiz
node_landing_view -->|"renders"| node_howto
node_student -->|"signs in"| node_login_page
node_login_page -->|"posts credentials"| node_auth_api
node_landing_nav -->|"posts logout"| node_logout_api
node_student -.->|"browses subjects"| node_subjects_page
node_subjects_page -.->|"renders"| node_subjects_list
node_student -.->|"opens lesson"| node_subject_page
node_subject_page -->|"renders course"| node_course_viewer
node_subject_page -->|"loads course"| node_content_lib
node_subject_page -->|"checks subject"| node_subjects_lib
node_course_viewer -.->|"presents lesson"| node_course_data
node_course_viewer -.->|"requests media"| node_media_api
node_course_viewer -.->|"uses tutoring"| node_subject_tutor
node_student -.->|"takes quiz"| node_quiz_routes
node_quiz_routes -.->|"runs quiz"| node_quiz_runner
node_quiz_runner -.->|"uses questions"| node_quiz_data
node_quiz_runner -.->|"shows results"| node_student
node_media_api -->|"gets repository root"| node_content_lib
node_media_api -->|"reads files"| node_media_store

click node_landing "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/page.tsx"
click node_landing_view "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/LandingClientView.tsx"
click node_landing_nav "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/LandingNavbar.tsx"
click node_howto "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/InteractiveHowItWorks.tsx"
click node_mini_quiz "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/MiniQuiz.tsx"
click node_login_page "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/login/page.tsx"
click node_auth_api "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/api/auth/login/route.ts"
click node_logout_api "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/api/auth/logout/route.ts"
click node_middleware "https://github.com/youcef3939/eduplay/blob/main/apps/web/middleware.ts"
click node_subjects_page "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/subjects/page.tsx"
click node_subjects_list "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/SubjectsList.tsx"
click node_subject_page "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/subjects/%5BsubjectId%5D/page.tsx"
click node_course_viewer "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/CourseViewer.tsx"
click node_subject_tutor "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/SubjectTutor.tsx"
click node_quiz_routes "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/subjects/%5BsubjectId%5D/quiz/page.tsx"
click node_quiz_runner "https://github.com/youcef3939/eduplay/blob/main/apps/web/components/QuizRunner.tsx"
click node_quiz_data "https://github.com/youcef3939/eduplay/tree/main/quizzes"
click node_course_data "https://github.com/youcef3939/eduplay/tree/main/courses"
click node_media_store "https://github.com/youcef3939/eduplay/tree/main/media"
click node_media_api "https://github.com/youcef3939/eduplay/blob/main/apps/web/app/api/media/%5B...slug%5D/route.ts"
click node_content_lib "https://github.com/youcef3939/eduplay/blob/main/apps/web/lib/content.ts"
click node_subjects_lib "https://github.com/youcef3939/eduplay/blob/main/apps/web/lib/subjects.ts"

classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a
class node_landing,node_landing_view,node_landing_nav,node_howto,node_mini_quiz,node_login_page toneBlue
class node_subjects_page,node_subjects_list,node_subject_page,node_course_viewer,node_subject_tutor,node_quiz_routes,node_quiz_runner toneAmber
class node_quiz_data,node_course_data,node_media_store,node_content_lib,node_subjects_lib toneMint
class node_auth_api,node_logout_api,node_middleware,node_media_api toneRose
class node_student toneIndigo
```

---

## Project Structure

```text
EduPlay/
├── apps/
│   └── web/                          # Next.js 14 App Router application
│       ├── app/
│       │   ├── api/
│       │   │   ├── auth/login/       # POST credential check & session cookie
│       │   │   ├── auth/logout/      # POST clears session cookie
│       │   │   └── media/[...slug]/  # Fallback media route handler
│       │   ├── login/                # Student sign-in page
│       │   ├── subjects/
│       │   │   ├── page.tsx          # Subject catalogue page
│       │   │   ├── math/             # Math course & quiz routes
│       │   │   └── [subjectId]/      # Dynamic course & quiz routes
│       │   ├── layout.tsx            # Root layout & Nunito Google Font
│       │   └── page.tsx              # Public landing page
│       ├── components/               # Interactive UI, GSAP views, Tutor & Quiz
│       ├── lib/
│       │   ├── content.ts            # Server-side course & quiz loaders
│       │   └── subjects.ts           # Subject metadata registry
│       ├── public/
│       │   ├── logo.svg              # EduPlay brand icon & favicon
│       │   └── media/                # Synced static media (copied at dev/prebuild)
│       ├── middleware.ts             # Route protection & auth redirects
│       └── tailwind.config.ts        # Theme colors, typography & shadows
├── courses/                          # Plain-text / Markdown course lessons by subject
├── quizzes/                          # JSON quiz datasets by subject
├── media/                            # Source images & YouTube video link files by subject
├── scripts/
│   └── copy-media.js                 # Copies root media/ -> apps/web/public/media/
├── package.json                      # Root convenience scripts (--prefix apps/web)
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm**

### Local Development

1. **Install web app dependencies:**

   ```bash
   cd apps/web
   npm install
   ```

2. **Start the development server** (from `apps/web` or from the repository root):

   ```bash
   # From apps/web:
   npm run dev

   # Or from the monorepo root:
   npm run dev
   ```

   > Running `dev` automatically executes `scripts/copy-media.js` first so all course illustrations are available under `/media/...`.

3. **Open the app:**

   Visit [http://localhost:3000](http://localhost:3000) and sign in with `student` / `eduplay123` to explore `/subjects`.

### Production Build

```bash
# From apps/web (or root via `npm run build` / `npm run start`):
npm run build
npm run start
```

> `prebuild` automatically runs `node ../../scripts/copy-media.js` before `next build`.

---

## Content Authoring Guide

To add or edit a subject without touching UI code:

1. **Course text (`courses/<subjectId>/<lesson>.txt`)**
   - Line 1 becomes the course heading (`# Title`).
   - Separate paragraphs with blank lines.
   - Start subsections with `## Section Title` to turn them into sequential learning levels.
   - Optional: add a `## Résumé` (or `## Summary`) section with bullet points to populate the *"L'essentiel à retenir"* summary cards.

2. **Quiz (`quizzes/<subjectId>/<quiz>.json`)**
   ```json
   {
     "subject": "Math",
     "topic": "Graphes orientés et non orientés",
     "questions": [
       {
         "question": "Question text?",
         "options": ["Option A", "Option B", "Option C", "Option D"],
         "answer": 0
       }
     ]
   }
   ```
   `normalizeQuizData` supports `answer` (0-based index or matching option string), `answerIndex`, and `correctIndex`.

3. **Media (`media/<subjectId>/`)**
   - Place diagrams (`.png`, `.jpg`, `.jpeg`, `.svg`, `.webp`) inside `media/<subjectId>/images/`.
   - Add a `*video_link*.txt` file containing a single YouTube watch, short (`youtu.be`), or playlist URL to automatically render an embedded 16:9 player.

4. **Register the subject**
   - Add or update the entry in `apps/web/lib/subjects.ts` with `active: true`.

---

## Routes & API Reference

| Route / Endpoint | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Animated landing page with mini-quiz preview |
| `/login` | Public (redirects if logged in) | Student authentication page |
| `/subjects` | Protected | Searchable & filterable subject catalogue |
| `/subjects/[subjectId]` | Protected | Level-based course reader, video player, and tutor |
| `/subjects/[subjectId]/quiz` | Protected | Interactive quiz runner and score summary |
| `POST /api/auth/login` | Public | Validates demo credentials and sets `eduplay_session` |
| `POST /api/auth/logout` | Public | Clears `eduplay_session` cookie |
| `GET /api/media/[...slug]` | Public (path-traversal safe) | Serves files directly from root `media/` |
