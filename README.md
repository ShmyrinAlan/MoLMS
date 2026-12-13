# MoLMS — Student Dashboard (Prototype)

A mobile-first, accessible Student Dashboard skeleton built with plain HTML, CSS, and vanilla JavaScript (no frameworks, no build step, no external CDNs).

## How to Run Locally

Because the app loads `./data/mock.json` with `fetch()`, opening `index.html` directly via `file://` will be blocked by browser CORS rules. Run a local static server from the `mols/` folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploying to GitHub Pages

All asset paths (`./css/tokens.css`, `./js/app.js`, `./data/mock.json`, `../fonts/*.woff2`) are relative, so the site works from any repository subpath:

1. Push the contents of `mols/` (including `index.html`, `css/`, `js/`, `data/`, `fonts/`) to a GitHub repository.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose your branch (e.g., `main`) and the folder containing `index.html` (`/root` or `/docs` depending on where you placed it), then click **Save**.
5. Wait ~1–2 minutes and open the published `https://<username>.github.io/<repo>/` URL.

---

## File Overview

| File | Responsibility |
| :--- | :--- |
| `index.html` | Semantic HTML5 shell: skip-to-content link, responsive navigation, header controls, and empty section containers. |
| `css/tokens.css` | Self-hosted `@font-face` rules for Inter and CSS Custom Properties for colors, typography, 8px spacing, radii, and `[data-theme="dark"]` placeholders. |
| `css/styles.css` | Mobile-first layout (`320px/360px` base → `768px` tablet → `1440px` desktop), `44×44px` touch targets, `2px` indigo focus ring, and status badges. |
| `js/app.js` | Fetches `./data/mock.json`, computes relative due dates, translates Dashboard labels (`EN`/`RU`/`KK`), manages theme/language state, and renders cards. |
| `data/mock.json` | 7 mock assignments across 4 courses (using `dueInDays` offsets), 2 recent feedback items, and 1 "Continue course" card. |
| `fonts/` | Self-hosted Inter `.woff2` files (`400`, `500`, `600`, `700`) covering Latin, Cyrillic, and Kazakh (`Ә Ғ Қ Ң Ө Ұ Ү Һ І`) glyphs. |

---

## Mapping to Figma Tokens & Variables

| Code Implementation | Figma Equivalent | Notes |
| :--- | :--- | :--- |
| `css/tokens.css` (`:root` and `[data-theme="dark"]`) | **Figma Color & Typography Variables** | Light/dark modes. Values awaiting final hi-fi specs are marked `TODO(figma)`. |
| `state.theme` + `data-theme` on `<html>` | **`theme`** (`light` / `dark`) | Defaults to OS `prefers-color-scheme`; `localStorage` stores only explicit user toggles. |
| `state.lang` + `I18N` dictionary in `js/app.js` | **`lang`** (`EN` / `RU` / `KK`) | Updates `<html lang>` and all Dashboard UI labels; layout tolerates +30% text length. |
| `item.submitStatus` in `js/app.js` | **`submitStatus`** (`todo` / `submitted`) | Clicking **Mark as submitted** updates in-memory state, moves the card to **Done**, and updates the `aria-live="polite"` counter. |

---

## Code Walkthrough (for Oral Defense)

Read this 2-minute walkthrough before your defense so you can explain every part clearly:

1. **Startup (`initDashboard` in `js/app.js`)**:
   - When the page finishes loading (`DOMContentLoaded`), `getInitialTheme()` checks `localStorage` for a saved user preference; if none exists, it reads the OS preference via `window.matchMedia("(prefers-color-scheme: dark)")`.
   - `applyTheme()` sets `data-theme="light"` or `data-theme="dark"` on `<html>`, which instantly activates the matching CSS variables in `css/tokens.css`.
   - `bindControls()` attaches click listeners to the `EN / RU / KK` buttons and the theme toggle button.
   - `fetch("./data/mock.json")` loads the mock courses, assignments, and feedback. If `fetch` fails (for example, opened without a server), `showFetchError()` displays an accessible alert banner.

2. **Relative Dates (`formatDueDate`)**:
   - Instead of hardcoding calendar dates like `"Dec 8"`, `mock.json` stores `dueInDays` (`0` for today, `-1` for yesterday, `2` for two days from now).
   - `formatDueDate()` adds `dueInDays` to `new Date()` and formats it using `Intl.DateTimeFormat` for the active locale (`en-US`, `ru-RU`, or `kk-KZ`). This guarantees "today" is always accurate on defense day.

3. **Grouping & Dynamic Counter (`renderAssignments`)**:
   - Assignments are filtered into three lists:
     - **Today**: `submitStatus !== "submitted"` and `dueInDays === 0` (3 items at start).
     - **This week**: `submitStatus !== "submitted"` and `dueInDays !== 0` (includes overdue and upcoming items).
     - **Done**: `submitStatus === "submitted"`.
   - The Today heading (`#today-heading`) has `aria-live="polite"` so screen readers announce when the count changes (e.g., `3 things due today` → `2 things due today`). When it reaches `0`, the compact `"You're all caught up"` empty state appears.

4. **Status Badges & Accessibility (`createStatusBadge`, `css/styles.css`)**:
   - Status is never communicated by color alone: every badge renders an inline `<svg>` icon alongside text (`Due soon`, `Overdue`, `Done`).
   - All interactive controls enforce `min-width: 44px; min-height: 44px`, `:focus-visible` uses a `2px` indigo outline with `2px` offset, and a `.skip-link` lets keyboard users jump directly to `#main-content`.

5. **Responsive Breakpoints (`css/styles.css`)**:
   - **Base (`320px–360px`)**: single-column cards and a fixed bottom navigation bar with icon + text labels.
   - **Tablet (`768px`)**: two-column assignment grids (`card-list--two-col`) and horizontal nav items.
   - **Desktop (`1440px`)**: sticky left sidebar (`240px`) with full text labels and a 2-column dashboard layout (assignments on the left, Continue course & Recent feedback on the right).
