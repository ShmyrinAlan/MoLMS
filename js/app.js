/**
 * MoLMS Student Dashboard
 * Mirrors Figma prototype variables:
 *   - theme: "light" | "dark" (default from prefers-color-scheme; localStorage only on user toggle)
 *   - lang: "EN" | "RU" | "KK" (updates <html lang> and UI labels)
 *   - submitStatus: "todo" | "submitted" (kept in memory; moves item to Done)
 */

const THEME_STORAGE_KEY = "molms_theme";
const LANG_STORAGE_KEY = "molms_lang";

// Small dictionary for Dashboard UI labels only (EN / RU / KK).
// Kept in a single object so students can map it directly to Figma String Variables.
const I18N = {
  EN: {
    htmlLang: "en",
    locale: "en-US",
    skipToContent: "Skip to content",
    navLabel: "Primary navigation",
    navDashboard: "Dashboard",
    navCourses: "Courses",
    navGrades: "Grades",
    navAlerts: "Alerts",
    navSettings: "Settings",
    navDashboardShort: "Dashboard",
    navCoursesShort: "Courses",
    navGradesShort: "Grades",
    navAlertsShort: "Alerts",
    navSettingsShort: "Settings",
    navWeek: "This week",
    dashboardTitle: "Dashboard",
    greetingPrefix: "Welcome back,",
    greetingTitle: "Good morning, {name}!",
    greetingSub: "Let's make this day productive.",
    langGroupLabel: "Language",
    themeDark: "Dark theme",
    themeLight: "Light theme",
    dueTodaySingular: "1 thing due today",
    dueTodayPlural: "{count} things due today",
    dueTodayZero: "0 things due today",
    emptyToday: "You're all caught up",
    sectionWeek: "This week",
    sectionDone: "Done",
    sectionContinue: "Continue course",
    sectionFeedback: "Recent feedback",
    statusDue: "Due soon",
    statusOverdue: "Overdue",
    statusDone: "Done",
    markSubmitted: "Mark as submitted",
    continueBtn: "Continue",
    progressLabel: "{percent}% complete",
    todayLabel: "Today",
    yesterdayLabel: "Yesterday",
    fetchError: "Could not load mock data. Start a local server (for example: python3 -m http.server 8000)."
  },
  RU: {
    htmlLang: "ru",
    locale: "ru-RU",
    skipToContent: "Перейти к содержимому",
    navLabel: "Основная навигация",
    navDashboard: "Главная",
    navCourses: "Курсы",
    navGrades: "Оценки",
    navAlerts: "Уведомления",
    navSettings: "Настройки",
    navDashboardShort: "Главная",
    navCoursesShort: "Курсы",
    navGradesShort: "Оценки",
    navAlertsShort: "Уведомл.",
    navSettingsShort: "Настр.",
    navWeek: "Эта неделя",
    dashboardTitle: "Главная",
    greetingPrefix: "С возвращением,",
    greetingTitle: "Доброе утро, {name}!",
    greetingSub: "Сделаем этот день продуктивным.",
    langGroupLabel: "Язык",
    themeDark: "Тёмная тема",
    themeLight: "Светлая тема",
    dueTodaySingular: "1 задание на сегодня",
    dueTodayPlural: "На сегодня: {count}",
    dueTodayZero: "На сегодня: 0",
    emptyToday: "На сегодня всё выполнено",
    sectionWeek: "На этой неделе",
    sectionDone: "Выполнено",
    sectionContinue: "Продолжить курс",
    sectionFeedback: "Недавние отзывы",
    statusDue: "Скоро сдача",
    statusOverdue: "Просрочено",
    statusDone: "Выполнено",
    markSubmitted: "Отметить как сданное",
    continueBtn: "Продолжить",
    progressLabel: "Пройдено {percent}%",
    todayLabel: "Сегодня",
    yesterdayLabel: "Вчера",
    fetchError: "Не удалось загрузить данные. Запустите локальный сервер (например: python3 -m http.server 8000)."
  },
  KK: {
    htmlLang: "kk",
    locale: "kk-KZ",
    skipToContent: "Негізгі мазмұнға өту",
    navLabel: "Негізгі навигация",
    navDashboard: "Басты бет",
    navCourses: "Курстар",
    navGrades: "Бағалар",
    navAlerts: "Хабарламалар",
    navSettings: "Баптаулар",
    navDashboardShort: "Басты",
    navCoursesShort: "Курстар",
    navGradesShort: "Бағалар",
    navAlertsShort: "Хабарлар",
    navSettingsShort: "Баптау",
    navWeek: "Осы апта",
    dashboardTitle: "Басты бет",
    greetingPrefix: "Қош келдіңіз,",
    greetingTitle: "Қайырлы таң, {name}!",
    greetingSub: "Бұл күнді өнімді өткізейік.",
    langGroupLabel: "Тіл",
    themeDark: "Қараңғы тақырып",
    themeLight: "Жарық тақырып",
    dueTodaySingular: "Бүгінге 1 тапсырма",
    dueTodayPlural: "Бүгінге {count} тапсырма",
    dueTodayZero: "Бүгінге 0 тапсырма",
    emptyToday: "Барлық тапсырма орындалды",
    sectionWeek: "Осы аптада",
    sectionDone: "Орындалды",
    sectionContinue: "Курсты жалғастыру",
    sectionFeedback: "Соңғы пікірлер",
    statusDue: "Мерзімі жақын",
    statusOverdue: "Мерзімі өткен",
    statusDone: "Орындалды",
    markSubmitted: "Тапсырылды деп белгілеу",
    continueBtn: "Жалғастыру",
    progressLabel: "{percent}% аяқталды",
    todayLabel: "Бүгін",
    yesterdayLabel: "Кеше",
    fetchError: "Деректерді жүктеу мүмкін болмады. Жергілікті серверді іске қосыңыз (мысалы: python3 -m http.server 8000)."
  }
};

// In-memory application state
const state = {
  theme: "light",
  lang: "EN",
  data: null
};

/**
 * Determine initial theme:
 * Use saved user choice from localStorage if present;
 * otherwise fall back to OS prefers-color-scheme.
 */
function getInitialTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

/**
 * Apply theme to <html> via data-theme so CSS tokens switch immediately.
 */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);

  const toggleBtn = document.getElementById("theme-toggle");
  const labelEl = document.getElementById("theme-toggle-label");
  const dict = I18N[state.lang];

  if (toggleBtn && labelEl) {
    const isDark = theme === "dark";
    toggleBtn.setAttribute("aria-pressed", String(isDark));
    labelEl.textContent = isDark ? dict.themeLight : dict.themeDark;
    const iconEl = document.getElementById("theme-toggle-icon");
    if (iconEl && window.MoLMS) {
      iconEl.innerHTML = window.MoLMS.icon(isDark ? "sun" : "moon", 18);
    }
  }
}

/**
 * Apply language to <html lang>, static UI labels, and active switcher button.
 */
function applyLanguage(lang) {
  if (!I18N[lang]) {
    return;
  }
  state.lang = lang;
  const dict = I18N[lang];
  // Persist so every MoLMS page (Settings, Grades, ...) opens in the same language
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch (err) {
    /* storage unavailable: keep in memory */
  }

  // Update <html lang="..."> for screen readers and browser hyphenation/fonts
  document.documentElement.lang = dict.htmlLang;

  // Update pressed state on EN / RU / KK buttons
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const isCurrent = btn.dataset.lang === lang;
    btn.setAttribute("aria-pressed", String(isCurrent));
  });

  // Translate static elements marked with data-i18n
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // Translate aria-label attributes marked with data-i18n-aria
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.dataset.i18nAria;
    if (dict[key]) {
      el.setAttribute("aria-label", dict[key]);
    }
  });

  // Re-apply theme label so its text matches the newly selected language
  applyTheme(state.theme);

  if (state.data) {
    renderDashboard();
  }
}

/**
 * Compute a real Date relative to today using dueInDays offset from mock.json.
 * Why: ensures "today" is always accurate on the day of the defense.
 */
function formatDueDate(dueInDays, dueTime) {
  const dict = I18N[state.lang];

  if (dueInDays === 0) {
    return `${dict.todayLabel}, ${dueTime}`;
  }
  if (dueInDays === -1) {
    return `${dict.yesterdayLabel}, ${dueTime}`;
  }

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + dueInDays);

  const formattedDay = new Intl.DateTimeFormat(dict.locale, {
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(targetDate);

  return `${formattedDay}, ${dueTime}`;
}

/**
 * Format today's full date in the page header.
 */
function formatHeaderDate() {
  const dict = I18N[state.lang];
  return new Intl.DateTimeFormat(dict.locale, {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());
}

/**
 * Derive visual status key ("done" | "overdue" | "due") from assignment data.
 */
function getAssignmentStatus(item) {
  if (item.submitStatus === "submitted") {
    return "done";
  }
  if (item.dueInDays < 0) {
    return "overdue";
  }
  return "due";
}

/**
 * Return inline SVG markup for status badges so status is never color-only.
 */
function createStatusBadge(status) {
  const dict = I18N[state.lang];
  const badge = document.createElement("span");

  if (status === "done") {
    badge.className = "status-badge status-badge--done";
    badge.innerHTML = `
      <svg class="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>${dict.statusDone}</span>
    `;
    return badge;
  }

  if (status === "overdue") {
    badge.className = "status-badge status-badge--overdue";
    badge.innerHTML = `
      <svg class="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <circle cx="12" cy="12" r="9"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <span>${dict.statusOverdue}</span>
    `;
    return badge;
  }

  badge.className = "status-badge status-badge--due";
  badge.innerHTML = `
    <svg class="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
      <circle cx="12" cy="12" r="9"></circle>
      <polyline points="12 7 12 12 15 14"></polyline>
    </svg>
    <span>${dict.statusDue}</span>
  `;
  return badge;
}

/**
 * Build a single assignment card DOM element.
 */
function createAssignmentCard(item) {
  const dict = I18N[state.lang];
  const status = getAssignmentStatus(item);

  // Figma "Card": the whole card opens Assignment · Submit (prototype ON_CLICK)
  const card = document.createElement("a");
  card.className = "asg-card";
  card.href = `./assignment.html?id=${encodeURIComponent(item.id)}`;

  const course = document.createElement("p");
  course.className = "asg-card__course";
  course.textContent = item.course;

  const title = document.createElement("h3");
  title.className = "asg-card__title";
  title.textContent = item.title;

  const meta = document.createElement("div");
  meta.className = "asg-card__meta";

  const metaText = document.createElement("span");
  metaText.textContent = `${item.type} · ${formatCardDue(item.dueInDays, item.dueTime)}`;

  meta.appendChild(metaText);
  meta.appendChild(createStatusBadge(status));

  card.appendChild(course);
  card.appendChild(title);
  card.appendChild(meta);
  return card;
}

/**
 * Card meta date as in Figma: "14:00" (today), "Yesterday 23:59", "Sun 23:59".
 */
function formatCardDue(dueInDays, dueTime) {
  const dict = I18N[state.lang];
  if (dueInDays === 0) {
    return dueTime;
  }
  if (dueInDays === -1) {
    return `${dict.yesterdayLabel} ${dueTime}`;
  }
  const target = new Date();
  target.setDate(target.getDate() + dueInDays);
  const day = new Intl.DateTimeFormat(dict.locale, { weekday: "short" }).format(target);
  return `${day} ${dueTime}`;
}

/**
 * Format the dynamic "N things due today" heading text.
 */
function formatTodayHeading(count) {
  const dict = I18N[state.lang];
  if (count === 0) {
    return dict.dueTodayZero;
  }
  if (count === 1) {
    return dict.dueTodaySingular;
  }
  return dict.dueTodayPlural.replace("{count}", String(count));
}

/**
 * Render Today, This week, and Done assignment lists.
 */
function renderAssignments() {
  const dict = I18N[state.lang];
  const assignments = state.data.assignments;

  const todayItems = assignments.filter(
    (item) => item.submitStatus !== "submitted" && item.dueInDays === 0
  );
  const weekItems = assignments.filter(
    (item) => item.submitStatus !== "submitted" && item.dueInDays !== 0
  );
  const doneItems = assignments.filter(
    (item) => item.submitStatus === "submitted"
  );

  // Update dynamic counter (in aria-live="polite" element)
  const todayHeading = document.getElementById("today-heading");
  todayHeading.textContent = formatTodayHeading(todayItems.length);

  const todayList = document.getElementById("today-list");
  todayList.innerHTML = "";
  if (todayItems.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = dict.emptyToday;
    todayList.appendChild(empty);
  } else {
    todayItems.forEach((item) => todayList.appendChild(createAssignmentCard(item)));
  }

  const weekList = document.getElementById("week-list");
  weekList.innerHTML = "";
  weekItems.forEach((item) => weekList.appendChild(createAssignmentCard(item)));

  const doneList = document.getElementById("done-list");
  doneList.innerHTML = "";
  doneItems.forEach((item) => doneList.appendChild(createAssignmentCard(item)));
}

/**
 * Render the "Continue course" card.
 */
function renderContinueCourse() {
  const dict = I18N[state.lang];
  const container = document.getElementById("continue-card");
  const courseData = state.data.continueCourse;
  container.innerHTML = "";

  const card = document.createElement("article");
  card.className = "card card--hero";

  const courseName = document.createElement("p");
  courseName.className = "course-name";
  courseName.textContent = courseData.course;

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = courseData.module;

  const progressText = document.createElement("p");
  progressText.className = "card-meta";
  progressText.textContent = dict.progressLabel.replace("{percent}", String(courseData.progressPercent));

  const track = document.createElement("div");
  track.className = "progress-track";
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-valuenow", String(courseData.progressPercent));
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");

  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = `${courseData.progressPercent}%`;
  track.appendChild(fill);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const btn = document.createElement("a");
  btn.className = "button button--block btn-dark";
  btn.href = "./course.html?code=UX%20204&tab=overview";
  btn.textContent = dict.continueBtn;
  actions.appendChild(btn);

  card.appendChild(courseName);
  card.appendChild(title);
  card.appendChild(track);
  card.appendChild(progressText);
  card.appendChild(actions);

  container.appendChild(card);
}

/**
 * Render the "Recent feedback" list.
 */
function renderFeedback() {
  const container = document.getElementById("feedback-list");
  container.innerHTML = "";

  state.data.recentFeedback.forEach((fb) => {
    // Figma "Feedback card": titles on the left, score pill on the right, comment below
    const card = document.createElement("article");
    card.className = "panel feedback-card";

    const top = document.createElement("div");
    top.className = "grade-card__top";

    const titles = document.createElement("div");
    titles.className = "grade-card__titles";

    const course = document.createElement("p");
    course.className = "asg-card__course";
    course.textContent = fb.course;

    const title = document.createElement("h3");
    title.className = "asg-card__title";
    title.textContent = fb.title;

    titles.appendChild(course);
    titles.appendChild(title);

    const score = document.createElement("span");
    score.className = "score-pill score-pill--done";
    score.textContent = fb.score;

    top.appendChild(titles);
    top.appendChild(score);

    const comment = document.createElement("p");
    comment.className = "muted text-small";
    comment.textContent = fb.comment;

    card.appendChild(top);
    card.appendChild(comment);
    container.appendChild(card);
  });
}

/**
 * Render all Dashboard sections from in-memory state.
 */
function renderDashboard() {
  const dict = I18N[state.lang];

  document.getElementById("today-date").textContent = formatHeaderDate();
  document.querySelector(".page-title").textContent =
    dict.greetingTitle.replace("{name}", state.data.student.name.split(" ")[0]);
  document.getElementById("student-greeting").textContent = dict.greetingSub;

  renderAssignments();
  renderContinueCourse();
  renderFeedback();
}

/**
 * Show an accessible inline error if mock.json cannot be fetched.
 */
function showFetchError() {
  const container = document.getElementById("error-container");
  container.hidden = false;
  container.className = "error-banner";
  container.textContent = I18N[state.lang].fetchError;
}

/**
 * Attach event listeners for theme toggle and language switcher.
 */
function bindControls() {
  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    const nextTheme = state.theme === "dark" ? "light" : "dark";
    // Save only when the user explicitly toggles the theme
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
    });
  });
}

/**
 * Load mock data using a relative path (works both locally and on GitHub Pages).
 */
async function initDashboard() {
  applyTheme(getInitialTheme());
  bindControls();
  let savedLang = "EN";
  try {
    savedLang = localStorage.getItem(LANG_STORAGE_KEY) || "EN";
  } catch (err) {
    /* storage unavailable */
  }
  applyLanguage(I18N[savedLang] ? savedLang : "EN");

  try {
    const response = await fetch("./data/mock.json", { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    state.data = await response.json();
    // Apply submissions made on the Assignment page (stored by js/shared.js)
    if (window.MoLMS) {
      const submissions = window.MoLMS.getSubmissions();
      state.data.assignments.forEach((item) => {
        if (submissions[item.id]) {
          item.submitStatus = "submitted";
        }
      });
    }
    renderDashboard();
  } catch (err) {
    showFetchError();
  }
}

document.addEventListener("DOMContentLoaded", initDashboard);
