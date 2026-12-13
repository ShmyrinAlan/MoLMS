# MoLMS — Student LMS (Prototype)

A mobile-first, accessible Student Dashboard built with plain HTML, CSS, and vanilla JavaScript (no frameworks, no build step, no external CDNs).

## How to Run Locally

Because the app loads `./data/mock.json` with `fetch()`, opening `index.html` directly via `file://` will be blocked by browser CORS rules. Run a local static server from the repository root (the folder containing `index.html`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploying to GitHub Pages

All asset paths (`./css/tokens.css`, `./js/app.js`, `./data/mock.json`, `../fonts/*.woff2`) are relative, so the site works from any repository subpath:

1. Push the repository contents (including `index.html`, `css/`, `js/`, `data/`, `fonts/`) to GitHub.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose your branch (e.g., `master` or `main`) and select **`/ (root)`**, then click **Save**.
5. Wait ~1–2 minutes and open the published `https://<username>.github.io/<repo>/` URL.

---

## File Overview

| File / Folder | Responsibility |
| :--- | :--- |
| `index.html` | Semantic HTML5 shell: skip-to-content link, responsive navigation, header controls (`EN/RU/KK` and theme toggle), and section containers. |
| `css/tokens.css` | Self-hosted `@font-face` rules for Inter and CSS Custom Properties mirroring Figma Variables (`:root` light and `[data-theme="dark"]` palettes, glassmorphism tokens, typography, 8px spacing, `28px` card / `16px` control radii). |
| `css/styles.css` | Mobile-first layout (`320px/360px` base → `768px` tablet → `1440px` desktop), glass cards, `.card--hero` Continue course card, `44×44px` touch targets, `2px` `:focus-visible` ring, and status badges. |
| `js/app.js` | Fetches `./data/mock.json`, computes relative due dates, translates Dashboard labels and personal greeting (`EN`/`RU`/`KK`), manages `theme`/`lang`/`submitStatus` state, and renders cards. |
| `data/mock.json` | 7 mock assignments across 4 courses (using `dueInDays` offsets, plus points/format/instructions), 2 recent feedback items, 1 "Continue course" card, course details, grades and alerts. |
| `login.html` · `course.html` · `assignment.html` · `confirmation.html` · `grades.html` · `notifications.html` · `settings.html` | All other Figma screens (see **Screens** below). Each page has its own script in `js/`. |
| `js/shared.js` | Shared by every page: navigation (bottom bar / sidebar), EN/RU/KK dictionary for the new screens, theme + language saved for all pages, submissions saved in `localStorage`, icons, badges and date helpers. |
| `css/components.css` | Components for the new screens: glass panel, Button (Primary/Secondary/Ghost), Input with error state, tabs, chips, file chip, dropzone, modal, grade table, radio and segmented control. |
| `fonts/` | Self-hosted Inter `.woff2` files (`400`, `500`, `600`, `700`) covering Latin, Cyrillic, and Kazakh (`Ә Ғ Қ Ң Ө Ұ Ү Һ І`) glyphs. |
| `docs/` | Project brief and documentation pack (`MoLMS_Documentation_Pack_v1.2.docx`). |

---

## Screens (Figma → code)

| Figma frame | Page | What works |
| :--- | :--- | :--- |
| Login, Login · error | `login.html` | Any valid e-mail + 8+ character password opens the Dashboard; otherwise the error banner, red field and helper appear. "Need help?" shows a hint. |
| Dashboard, Dashboard Dark, Dashboard · Desktop | `index.html` | Alan's dashboard, aligned with the Figma desktop frame (two-column card grids, 360px right column, Figma cards and feedback cards). The whole card opens the assignment; "Continue" opens the course; submissions from the Assignment page show up in **Done**. |
| Course · Assignments (+ hidden Overview tab) | `course.html?code=UX%20204` | Tabs Overview / Content / Assignments / Grades / People (arrow keys work). Content and People are placeholders. |
| Assignment · Submit, Assignment · Desktop | `assignment.html?id=asg-3` | Attach a PDF/DOCX (button or drag & drop, max 10 MB), remove it, or switch to a text answer. Submit without a file → inline error. Submit → confirm modal → Confirmation. Already submitted → "Submitted" panel. Desktop: breadcrumb + two columns. |
| Confirmation | `confirmation.html?id=asg-3` | Receipt with file name and time; back to Dashboard or view the submission. |
| Grades, Grades · Desktop | `grades.html` | Cards on mobile; stats + table on desktop. A new submission moves the item to "Waiting for grade". |
| Notifications | `notifications.html` | Filters All / Deadlines / Grades / News; unread dots; opening an alert marks it read. |
| Settings | `settings.html` | Language radios and Light/Dark control change the whole app and are remembered; Sign out → Login. |

Breakpoints: mobile first (360px), two-column assignment and grade table from 1024px, left sidebar from 1440px (same as the Dashboard).

Icons: the Figma UI Kit uses the Lucide line icon set; the same icons are inlined as SVG with `currentColor`, so they follow light and dark themes.

### Figma Variables in the new screens

| Variable | Where | Code |
| :--- | :--- | :--- |
| `lang` (EN/RU/KK) | Settings radios, Dashboard switcher | `MoLMS.applyLang()` + `localStorage.molms_lang` — every page opens in the saved language |
| `theme` (light/dark) | Settings segmented control, Dashboard toggle | `MoLMS.applyTheme()` + `localStorage.molms_theme` |
| `submitStatus` | Assignment, Confirmation, Grades, Dashboard | `localStorage.molms_submissions` |
| `answerMode`, `file`, `error`, `modalOpen` | Assignment | `state` object in `js/assignment.js` |
| `courseTab` | Course | `selectTab()` in `js/course.js` (also in the URL `&tab=`) |
| `alertFilter` | Alerts | `state.filter` in `js/notifications.js` |

To reset the demo, clear the site's local storage (DevTools → Application → Local Storage).

---

## Mapping to Figma Tokens & Variables

| Code Implementation | Figma Equivalent | Notes |
| :--- | :--- | :--- |
| `css/tokens.css` (`:root` and `[data-theme="dark"]`) | **Figma Color, Radius & Typography Variables** | Final Light and Dark modes (near-black `#1B1B24` / light-blue `#AFC3EE` accent, glass surfaces, `28px` card radius, `16px` control radius). Two minor layout sizing values in `css/styles.css` remain marked `TODO(figma)`. |
| `state.theme` + `data-theme` on `<html>` | **`theme`** (`light` / `dark`) | Defaults to OS `prefers-color-scheme`; `localStorage` stores only explicit user toggles. |
| `state.lang` + `I18N` dictionary in `js/app.js` | **`lang`** (`EN` / `RU` / `KK`) | Updates `<html lang>` and all Dashboard UI labels + greeting; layout tolerates +30% text length. |
| `item.submitStatus` in `js/app.js` | **`submitStatus`** (`todo` / `submitted`) | Submitting on the Assignment page saves to `localStorage`; the Dashboard reads it, moves the card to **Done** and updates the `aria-live="polite"` counter. |

---

## Code Walkthrough (for Oral Defense)

Read this 2-minute walkthrough before your defense so you can explain every part clearly:

1. **Startup (`initDashboard` in `js/app.js`)**:
   - When the page finishes loading (`DOMContentLoaded`), `getInitialTheme()` checks `localStorage` for a saved user preference; if none exists, it reads the OS preference via `window.matchMedia("(prefers-color-scheme: dark)")`.
   - `applyTheme()` sets `data-theme="light"` or `data-theme="dark"` on `<html>`, which instantly activates the matching CSS variables in `css/tokens.css` (including `--color-on-primary` so button text stays high-contrast in both themes).
   - `bindControls()` attaches click listeners to the `EN / RU / KK` buttons and the theme toggle button.
   - `fetch("./data/mock.json")` loads the mock student profile, assignments, feedback, and active course. If `fetch` fails (for example, opened without a server), `showFetchError()` displays an accessible alert banner.

2. **Relative Dates (`formatDueDate`)**:
   - Instead of hardcoding calendar dates like `"Dec 8"`, `mock.json` stores `dueInDays` (`0` for today, `-1` for yesterday, `2` for two days from now).
   - `formatDueDate()` adds `dueInDays` to `new Date()` and formats it using `Intl.DateTimeFormat` for the active locale (`en-US`, `ru-RU`, or `kk-KZ`). This guarantees "today" is always accurate on defense day.

3. **Grouping, Dynamic Counter & Hero Card (`renderDashboard`, `renderAssignments`, `renderContinueCourse`)**:
   - `renderDashboard()` populates the header date, personalized greeting (`Good morning, Aigerim!` localized in EN/RU/KK), and all Dashboard sections.
   - Assignments are filtered into three lists:
     - **Today**: `submitStatus !== "submitted"` and `dueInDays === 0` (3 items at start).
     - **This week**: `submitStatus !== "submitted"` and `dueInDays !== 0` (includes overdue and upcoming items).
     - **Done**: `submitStatus === "submitted"`.
   - The Today heading (`#today-heading`) has `aria-live="polite"` so screen readers announce when the count changes (e.g., `3 things due today` → `2 things due today`). When it reaches `0`, the compact `"You're all caught up"` empty state appears.
   - `renderContinueCourse()` renders a highlighted `.card--hero` card with a progress bar (`role="progressbar"`) and `.btn-dark` CTA button.

4. **Status Badges & Accessibility (`createStatusBadge`, `css/styles.css`)**:
   - Status is never communicated by color alone: every badge renders an inline `<svg>` icon alongside text (`Due soon`, `Overdue`, `Done`).
   - All interactive controls enforce `min-width: 44px; min-height: 44px`, `:focus-visible` uses a `2px` outline (`var(--color-indigo)`) with `2px` offset, and a `.skip-link` lets keyboard users jump directly to `#main-content`.

5. **Responsive Breakpoints (`css/styles.css`)**:
   - **Base (`320px–360px`)**: single-column glass cards (`28px` radius), `28px` H1, and a fixed bottom navigation bar with icon + text labels.
   - **Tablet (`768px`)**: two-column assignment grids (`card-list--two-col`) and horizontal nav items.
   - **Desktop (`1440px`)**: sticky left sidebar (`240px`) with full text labels, `40px` H1, and a 2-column dashboard layout (assignments on the left, Continue course & Recent feedback on the right).
