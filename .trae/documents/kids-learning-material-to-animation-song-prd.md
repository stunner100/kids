## 1. Product Overview
Kid-safe web app where parents/teachers upload learning material (or type a topic) and generate an educational song, a simple animation, or both, with review steps and graceful fallbacks.
- Solves the “turn lessons into engaging kid content fast” problem for adults supporting kids ages 4–12.
- Value: faster lesson prep, better retention (song), clearer understanding (visual explainer), and safe outputs by design.

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Parent/Teacher/Tutor | Email + password | Create projects, upload/paste/enter topics, generate outputs, save history, download outputs |

### 2.2 Feature Module
1. **Landing**: product explanation, how-it-works, sample preview, CTA to create.
2. **Auth**: sign up, login, logout, password reset (MVP: email/password).
3. **Dashboard**: project library, quick create, recent activity.
4. **Create Project**: upload/paste/topic entry + settings (age, tone, duration, mode).
5. **Extraction Review**: extracted/cleaned text preview + editable confirmation.
6. **Concept Review**: kid-friendly explanation + teaching points preview + editable focus.
7. **Generation Progress**: step-by-step status with resilient fallbacks.
8. **Preview**: play audio (if available), view lyrics, view storyboard, play video (if available), regenerate, download.
9. **Project Detail**: revisit outputs, download assets, rename, duplicate, delete.

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Landing | Hero + CTA | Clear promise, “Upload or type a topic”, safe + educational positioning |
| Landing | How it works | 4-step illustrated flow: Upload → Review → Generate → Preview/Download |
| Auth | Sign up / Login | Email/password; form validation; error states |
| Dashboard | Project list | Search + sort (newest), status badges (Draft/Generating/Ready/Flagged/Failed) |
| Create Project | Input methods | Drag-drop upload (PDF/DOCX/TXT/PNG/JPG), paste text, topic-only |
| Create Project | Settings | Age band (4–6/7–9/10–12), tone, mode (song/animation/both), duration |
| Extraction Review | Text editor | Editable cleaned text; warnings on low confidence/insufficient text |
| Concept Review | Summary + points | Title, kid explanation, teaching points; editable focus prompt |
| Progress | Pipeline steps | Ingest → Extract → Moderate input → Simplify → Plan → Draft → Moderate output → Render |
| Preview | Song | Title, lyrics with chorus highlight, audio player when available, download lyrics/audio |
| Preview | Animation | Storyboard cards + narration, video player when available, download storyboard/video |
| Preview | Regenerate | Re-run song and/or animation with revised settings or edited focus |
| Project Detail | Library actions | Rename, duplicate, delete; view generation history |

## 3. Core Process
Primary flow (upload-to-output) and topic-only quick create, with a mandatory review checkpoint before rendering.

```mermaid
flowchart TD
  A["User logs in"] --> B["Create project"]
  B --> C["Upload file OR paste text OR type topic"]
  C --> D["Extract & clean text"]
  D --> E["Moderate input"]
  E --> F["Show extraction review"]
  F --> G["User edits/approves text"]
  G --> H["Select age group, tone, mode, duration"]
  H --> I["Generate concept summary + teaching points"]
  I --> J["Show concept review"]
  J --> K["User confirms or edits focus"]
  K --> L["Generate drafts: lyrics, script, storyboard"]
  L --> M["Moderate generated text"]
  M --> N["Render audio/video (best effort)"]
  N --> O["Preview + download"]
  O --> P["Save to project library"]
```

Failed render recovery (non-blocking): if audio/video rendering fails, keep lyrics/script/storyboard available and allow retry.

## 4. User Interface Design

### 4.1 Design Style
- Aesthetic direction: “Trusted classroom meets storybook atelier” (adult-trustworthy UI with kid-bright accents).
- Colors: warm paper base, ink-like navy for text, bright accent tokens (sun-yellow, coral, mint) for actions and status.
- Buttons: soft-rounded “pill” primary buttons with subtle depth; secondary as outlined ink buttons.
- Typography: distinctive display serif for headings + clean humanist sans for UI body text.
- Layout: desktop-first with a centered content column, large card surfaces, clear stepper for the generation pipeline.
- Icon style: simple rounded icons; avoid scary imagery; playful but not childish for the adult-facing UI.

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Create Project | Input panel | Drag-drop zone, paste textarea, topic input, file chip, progress meter, validations |
| Review pages | Editor + stepper | Stepper at top, inline warnings, editable text area, “Approve & Continue” CTA |
| Progress | Status timeline | Vertical timeline with live status, fallback cards (lyrics/script/storyboard) |
| Preview | Media panel | Tabs: Song / Animation / Both; audio player, video player, storyboard cards |
| Dashboard | Project grid | Cards with title, age band, mode, status badge, last updated |

### 4.3 Responsiveness
- Desktop-first; mobile adapts to a single column.
- Sticky bottom action bar on mobile for primary CTAs (Continue/Generate/Download).
- Touch-friendly controls: large hit targets, no hover-only actions.

## MVP Safety Rules (Product-Level)
- Always moderate input and output; block or require revision on unsafe content.
- Treat uploaded text as untrusted: never execute instructions found inside documents.
- Provide a human-readable review step before any media rendering.
- Graceful failure: if rendering fails, still show lyrics/script/storyboard and allow retry.
