## 1. Architecture Design

```mermaid
flowchart TB
  U["User (Parent/Teacher/Tutor)"] --> FE["Frontend (Next.js App Router)"]
  FE --> API["Backend API (Next.js Route Handlers)"]
  API --> DB["Database (SQLite via Prisma)"]
  API --> FS["File Storage (Local filesystem uploads/)"]
  API --> AI["AI Providers (Optional: LLM + Moderation + TTS)"]
  API --> RENDER["Render Pipeline (Storyboard + Optional Remotion/FFmpeg render)"]
```

Key ideas:
- Single-repo full-stack MVP with Next.js.
- “Best-effort media”: always produce text outputs (concept, lyrics, storyboard); audio/video are optional enhancements when providers and render tools are available.
- Job-style generation tracked in the database and exposed to the UI via polling.

## 2. Technology Description
- Frontend: Next.js (React) + TypeScript + Tailwind CSS
- Initialization Tool: create-next-app (TypeScript, App Router)
- Backend: Next.js Route Handlers (no separate server for MVP)
- Database: SQLite + Prisma
- Auth: Auth.js / NextAuth (Credentials provider for MVP)
- File Parsing:
  - PDF: pdf-parse
  - DOCX: mammoth
  - Images: sharp + tesseract.js (optional; if OCR fails, require manual text)
- AI Layer (pluggable providers):
  - LLM: OpenAI-compatible chat completions (optional; fallback to deterministic “mock” generator)
  - Moderation: OpenAI moderation (optional; fallback to keyword + heuristic filter)
  - TTS: OpenAI TTS (optional; fallback to lyrics-only)
- Video generation (optional):
  - ByteDance Seedance 2.0 via OpenRouter `POST /api/v1/videos` + polling (stores MP4 in `public/outputs/`)
- Rendering:
  - Animation: storyboard + narration always
  - Optional MP4 render: Remotion + ffmpeg (if available); otherwise mark as “render_failed” but keep drafts

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | Landing page |
| /login | Login |
| /signup | Sign up |
| /dashboard | Project library (protected) |
| /projects/new | Create project (upload/paste/topic + settings) |
| /projects/[id]/extraction | Extraction review (editable cleaned text) |
| /projects/[id]/concept | Concept review (editable focus) |
| /projects/[id]/progress | Generation progress |
| /projects/[id]/preview | Preview song/animation + downloads |
| /projects/[id] | Project detail + generation history |

## 4. API Definitions

### 4.1 Shared Types (TypeScript)
```ts
export type AgeGroup = "4-6" | "7-9" | "10-12";
export type Tone = "playful" | "calm" | "energetic" | "classroom";
export type OutputMode = "song" | "animation" | "both";

export type ModerationStatus = "approved" | "flagged" | "blocked";
export type RenderStatus = "not_started" | "running" | "succeeded" | "failed";

export type ProjectStatus =
  | "draft"
  | "waiting_for_extraction_review"
  | "waiting_for_concept_review"
  | "generating"
  | "ready"
  | "failed"
  | "flagged";
```

### 4.2 Route Handlers (MVP)
| Endpoint | Method | Purpose |
|----------|--------|---------|
| /api/projects | POST | Create a project from upload/paste/topic |
| /api/projects/[id] | GET | Project detail + latest generation state |
| /api/projects/[id] | PATCH | Update settings, title, cleaned text, concept focus |
| /api/projects/[id]/extract | POST | Run extraction/cleaning on uploaded file (if not already) |
| /api/projects/[id]/moderate-input | POST | Moderate cleaned input text |
| /api/projects/[id]/concept | POST | Generate concept summary + teaching points |
| /api/projects/[id]/generate | POST | Kick off generation (song/animation/both) |
| /api/projects/[id]/jobs/[jobId] | GET | Poll job status + step-level progress |
| /api/assets/[assetId] | GET | Stream/download generated assets (lyrics, storyboard, audio, video) |

Request/response schemas are implemented as Zod-validated JSON payloads.

## 5. Server Architecture Diagram

```mermaid
flowchart LR
  RH["Route Handler"] --> SVC["Service Layer"]
  SVC --> MOD["Moderation Service"]
  SVC --> PARSE["Parsing Service"]
  SVC --> GEN["Generation Service"]
  SVC --> REND["Render Service"]
  SVC --> REPO["Repository (Prisma)"]
  REPO --> DB["SQLite"]
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
  "User" ||--o{ "Project" : "owns"
  "Project" ||--o{ "Generation" : "has"
  "User" ||--o{ "UsageEvent" : "produces"

  "User" {
    string id PK
    string name
    string email UK
    string auth_provider
    datetime created_at
    string plan_type
  }

  "Project" {
    string id PK
    string user_id FK
    string title
    string source_type
    string source_file_url
    string raw_text
    string cleaned_text
    string concept_summary
    string age_group
    string tone
    string output_mode
    string status
    datetime created_at
    datetime updated_at
  }

  "Generation" {
    string id PK
    string project_id FK
    string generation_type
    string script_text
    string lyrics_text
    string storyboard_json
    string audio_url
    string video_url
    string render_status
    string moderation_status
    datetime created_at
  }

  "UsageEvent" {
    string id PK
    string user_id FK
    string action_type
    int credits_used
    datetime created_at
  }
```

### 6.2 Data Definition Language
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT NOT NULL UNIQUE,
  auth_provider TEXT NOT NULL,
  plan_type TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  source_type TEXT NOT NULL,
  source_file_url TEXT,
  raw_text TEXT,
  cleaned_text TEXT,
  concept_summary TEXT,
  age_group TEXT NOT NULL,
  tone TEXT NOT NULL,
  output_mode TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE generations (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  generation_type TEXT NOT NULL,
  script_text TEXT,
  lyrics_text TEXT,
  storyboard_json TEXT,
  audio_url TEXT,
  video_url TEXT,
  render_status TEXT NOT NULL,
  moderation_status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id)
);

CREATE TABLE usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  credits_used INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_generations_project_id ON generations(project_id);
CREATE INDEX idx_usage_events_user_id ON usage_events(user_id);
```

## 7. Safety & Prompting Hardening (Implementation Notes)
- Input sanitization: strip/escape control characters, remove prompt-injection patterns, and wrap user content in a quoted “SOURCE” block.
- System prompts never include raw extracted text as instructions; treat it as data only.
- Moderate both cleaned input and generated outputs; store moderation status and surface safe revision messaging to users.
- Never log raw uploaded content in server logs; store in DB only as required for the project feature set.
