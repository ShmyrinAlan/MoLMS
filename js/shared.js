/**
 * MoLMS — shared layer for every page
 * -----------------------------------
 * Loaded on every page before the page script. It owns:
 *   - the navigation (bottom bar on mobile, sidebar on desktop), rendered into <nav data-nav="...">
 *   - Figma Variables that must survive page changes:
 *       theme        "light" | "dark"        -> localStorage "molms_theme"  (same key as js/app.js)
 *       lang         "EN" | "RU" | "KK"      -> localStorage "molms_lang"
 *       submissions  { [assignmentId]: {...} } -> localStorage "molms_submissions"
 *       readAlerts   [notificationId]        -> localStorage "molms_read_alerts"
 *   - the EN / RU / KK dictionary for the new screens
 *   - small helpers (icons, badges, due-date formatting, data loading)
 *
 * Page scripts use it through the global `MoLMS` object.
 */
(function () {
  "use strict";

  const KEYS = {
    theme: "molms_theme",
    lang: "molms_lang",
    submissions: "molms_submissions",
    readAlerts: "molms_read_alerts"
  };

  /* ------------------------------------------------------------------
   * Storage helpers (storage can be unavailable, e.g. private mode)
   * ------------------------------------------------------------------ */
  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* ignore: prototype keeps working in memory */
    }
  }

  function readRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function writeRaw(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      /* ignore */
    }
  }

  /* ------------------------------------------------------------------
   * Icons — the same line icons as the Figma UI Kit (Lucide set),
   * inlined so they inherit `currentColor` in light and dark themes.
   * ------------------------------------------------------------------ */
  const ICONS = {
    home: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    book: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
    chart: '<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    sliders: '<path d="M10 8h4"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M17 16h4"/><path d="M19 12V3"/><path d="M19 21v-5"/><path d="M3 14h4"/><path d="M5 10V3"/><path d="M5 21v-7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    upload: '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    file: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    message: '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
  };

  function icon(name, size, extraClass) {
    const px = size || 20;
    const cls = extraClass ? `icon ${extraClass}` : "icon";
    return `<svg class="${cls}" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
  }

  /* ------------------------------------------------------------------
   * Dictionary (mirrors Figma String Variables; mock data stays English)
   * ------------------------------------------------------------------ */
  const I18N = {
    EN: {
      htmlLang: "en", locale: "en-US",
      skipToContent: "Skip to content", navLabel: "Primary navigation",
      navDashboard: "Dashboard", navCourses: "Courses", navGrades: "Grades", navAlerts: "Alerts", navSettings: "Settings",
      navDashboardShort: "Dashboard", navCoursesShort: "Courses", navGradesShort: "Grades", navAlertsShort: "Alerts", navSettingsShort: "Settings",
      statusDue: "Due soon", statusOverdue: "Overdue", statusSubmitted: "Submitted",
      today: "Today", yesterday: "Yesterday",
      dueTodayAt: "Due today · {time}", dueYesterdayAt: "Was due yesterday · {time}", dueOnAt: "Due {day} · {time}",
      back: "Back",
      // Login
      loginTitle: "Sign in to MoLMS", loginSub: "Use your university account to see what is due today.",
      emailLabel: "University e-mail", emailPlaceholder: "name@narxoz.kz", emailHelper: "Use the e-mail from your student card",
      emailInvalid: "Enter a valid university e-mail",
      passwordLabel: "Password", passwordPlaceholder: "Enter your password", passwordHelper: "At least 8 characters",
      passwordInvalid: "Incorrect e-mail or password",
      signInSso: "Sign in with university SSO", needHelp: "Need help?",
      helpText: "Forgot your password? Contact your university IT help desk.",
      loginNote: "Prototype uses mock data. SSO is a placeholder.",
      loginErrorBanner: "Sign-in failed. Check your e-mail and password, then try again.",
      // Course
      instructorLine: "Instructor: {name} · {cohort} (mock data)", courseTabsLabel: "Course sections",
      tabOverview: "Overview", tabContent: "Content", tabAssignments: "Assignments", tabGrades: "Grades", tabPeople: "People",
      aboutCourse: "About this course", yourProgress: "Your progress",
      moduleProgress: "Module {m} of {n} · {p}% complete", continueBtn: "Continue",
      tabEmpty: "This section is not part of the prototype yet.", gradedMeta: "Graded · {score}",
      noCourseGrades: "No grades in this course yet.",
      moduleDone: "Completed", moduleCurrent: "In progress", moduleUpcoming: "Not started", moduleItems: "{n} materials", roleInstructor: "Instructor", roleAssistant: "Teaching assistant", roleStudent: "Student", roleYou: "Student · you", yourCourses: "Your courses",
      // Assignment
      typeLabel: "Type", pointsLabel: "Points", formatLabel: "Format", courseLabel: "Course", instructions: "Instructions",
      yourSubmission: "Your submission", noFile: "No file attached yet", attachFile: "Attach file", submit: "Submit",
      textInstead: "Enter a text answer instead", fileInstead: "Attach a file instead", textAnswerLabel: "Your answer",
      textAnswerName: "Text answer",
      errNoFile: "Attach a file to submit", errNoText: "Write an answer to submit",
      errFileType: "Use a PDF or DOCX file", errFileSize: "The file is larger than 10 MB",
      removeFile: "Remove file {name}",
      confirmTitle: "Submit this assignment?", confirmBody: "You will not be able to change the file after you submit.",
      cancel: "Cancel", close: "Close",
      submittedJustNow: "Submitted just now", submittedAt: "Submitted {when}",
      submittedBody: "{file} · your instructor can see it now.",
      notFound: "Assignment not found. Go back to the Dashboard and pick another one.",
      // Confirmation
      submittedTitle: "Submitted!", confirmationText: "{title} · {course}. Your file arrived. You can see it on the assignment page.",
      fileLabel: "File", statusLabel: "Status", receivedLabel: "Received", todayJustNow: "Today, just now",
      backToDashboard: "Back to Dashboard", viewSubmission: "View submission",
      // Grades
      gradesTitle: "Grades", gradesSub: "Latest grade and feedback for each course",
      statGraded: "Graded", statWaiting: "Waiting for grade", statOverdue: "Overdue",
      colCourse: "Course", colAssignment: "Assignment", colScore: "Score", colFeedback: "Feedback",
      waitingFeedback: "Submitted {when} · waiting for your instructor.",
      overdueFeedback: "Not submitted. Ask your instructor about late work.",
      justNow: "just now",
      // Alerts
      alertsTitle: "Alerts", alertsSub: "Deadlines, grades and announcements in one place", filterLabel: "Filter alerts",
      filterAll: "All", filterDeadlines: "Deadlines", filterGrades: "Grades", filterNews: "News",
      groupToday: "Today", groupEarlier: "Earlier", unread: "Unread", alertsEmpty: "Nothing here yet.",
      // Settings
      settingsTitle: "Settings", languageTitle: "Language", themeTitle: "Theme",
      themeLightShort: "Light", themeDarkShort: "Dark", signOut: "Sign out", studentYear: "Student · {year}",
      loadError: "Could not load mock data. Start a local server (for example: python3 -m http.server 8000)."
    },
    RU: {
      htmlLang: "ru", locale: "ru-RU",
      skipToContent: "Перейти к содержимому", navLabel: "Основная навигация",
      navDashboard: "Главная", navCourses: "Курсы", navGrades: "Оценки", navAlerts: "Уведомления", navSettings: "Настройки",
      navDashboardShort: "Главная", navCoursesShort: "Курсы", navGradesShort: "Оценки", navAlertsShort: "Уведомл.", navSettingsShort: "Настр.",
      statusDue: "Скоро сдача", statusOverdue: "Просрочено", statusSubmitted: "Сдано",
      today: "Сегодня", yesterday: "Вчера",
      dueTodayAt: "Сдать сегодня · {time}", dueYesterdayAt: "Нужно было сдать вчера · {time}", dueOnAt: "Сдать {day} · {time}",
      back: "Назад",
      loginTitle: "Вход в MoLMS", loginSub: "Войдите через университетский аккаунт, чтобы увидеть задания на сегодня.",
      emailLabel: "Университетская почта", emailPlaceholder: "name@narxoz.kz", emailHelper: "Почта указана на студенческом билете",
      emailInvalid: "Введите корректную университетскую почту",
      passwordLabel: "Пароль", passwordPlaceholder: "Введите пароль", passwordHelper: "Не менее 8 символов",
      passwordInvalid: "Неверная почта или пароль",
      signInSso: "Войти через SSO университета", needHelp: "Нужна помощь?",
      helpText: "Забыли пароль? Обратитесь в IT-поддержку университета.",
      loginNote: "Прототип использует тестовые данные. SSO — заглушка.",
      loginErrorBanner: "Не удалось войти. Проверьте почту и пароль и попробуйте снова.",
      instructorLine: "Преподаватель: {name} · {cohort} (тестовые данные)", courseTabsLabel: "Разделы курса",
      tabOverview: "Обзор", tabContent: "Материалы", tabAssignments: "Задания", tabGrades: "Оценки", tabPeople: "Участники",
      aboutCourse: "О курсе", yourProgress: "Ваш прогресс",
      moduleProgress: "Модуль {m} из {n} · пройдено {p}%", continueBtn: "Продолжить",
      tabEmpty: "Этот раздел пока не входит в прототип.", gradedMeta: "Оценено · {score}",
      noCourseGrades: "По этому курсу оценок пока нет.",
      moduleDone: "Пройден", moduleCurrent: "В процессе", moduleUpcoming: "Не начат", moduleItems: "Материалов: {n}", roleInstructor: "Преподаватель", roleAssistant: "Ассистент", roleStudent: "Студент", roleYou: "Студент · вы", yourCourses: "Ваши курсы",
      typeLabel: "Тип", pointsLabel: "Баллы", formatLabel: "Формат", courseLabel: "Курс", instructions: "Задание",
      yourSubmission: "Ваша работа", noFile: "Файл ещё не прикреплён", attachFile: "Прикрепить файл", submit: "Отправить",
      textInstead: "Ответить текстом", fileInstead: "Прикрепить файл", textAnswerLabel: "Ваш ответ",
      textAnswerName: "Текстовый ответ",
      errNoFile: "Прикрепите файл, чтобы отправить", errNoText: "Напишите ответ, чтобы отправить",
      errFileType: "Нужен файл PDF или DOCX", errFileSize: "Файл больше 10 МБ",
      removeFile: "Удалить файл {name}",
      confirmTitle: "Отправить задание?", confirmBody: "После отправки файл нельзя будет изменить.",
      cancel: "Отмена", close: "Закрыть",
      submittedJustNow: "Отправлено только что", submittedAt: "Отправлено {when}",
      submittedBody: "{file} · преподаватель уже видит работу.",
      notFound: "Задание не найдено. Вернитесь на главную и выберите другое.",
      submittedTitle: "Отправлено!", confirmationText: "{title} · {course}. Файл получен. Его можно посмотреть на странице задания.",
      fileLabel: "Файл", statusLabel: "Статус", receivedLabel: "Получено", todayJustNow: "Сегодня, только что",
      backToDashboard: "На главную", viewSubmission: "Посмотреть работу",
      gradesTitle: "Оценки", gradesSub: "Последние оценки и отзывы по каждому курсу",
      statGraded: "Оценено", statWaiting: "Ждут оценки", statOverdue: "Просрочено",
      colCourse: "Курс", colAssignment: "Задание", colScore: "Оценка", colFeedback: "Отзыв",
      waitingFeedback: "Отправлено {when} · ждёт проверки преподавателем.",
      overdueFeedback: "Не сдано. Уточните у преподавателя про позднюю сдачу.",
      justNow: "только что",
      alertsTitle: "Уведомления", alertsSub: "Сроки, оценки и объявления в одном месте", filterLabel: "Фильтр уведомлений",
      filterAll: "Все", filterDeadlines: "Сроки", filterGrades: "Оценки", filterNews: "Новости",
      groupToday: "Сегодня", groupEarlier: "Ранее", unread: "Не прочитано", alertsEmpty: "Здесь пока пусто.",
      settingsTitle: "Настройки", languageTitle: "Язык", themeTitle: "Тема",
      themeLightShort: "Светлая", themeDarkShort: "Тёмная", signOut: "Выйти", studentYear: "Студент · {year}",
      loadError: "Не удалось загрузить данные. Запустите локальный сервер (например: python3 -m http.server 8000)."
    },
    KK: {
      htmlLang: "kk", locale: "kk-KZ",
      skipToContent: "Негізгі мазмұнға өту", navLabel: "Негізгі навигация",
      navDashboard: "Басты бет", navCourses: "Курстар", navGrades: "Бағалар", navAlerts: "Хабарламалар", navSettings: "Баптаулар",
      navDashboardShort: "Басты", navCoursesShort: "Курстар", navGradesShort: "Бағалар", navAlertsShort: "Хабарлар", navSettingsShort: "Баптау",
      statusDue: "Мерзімі жақын", statusOverdue: "Мерзімі өткен", statusSubmitted: "Тапсырылды",
      today: "Бүгін", yesterday: "Кеше",
      dueTodayAt: "Бүгін тапсыру · {time}", dueYesterdayAt: "Кеше тапсыру керек еді · {time}", dueOnAt: "Тапсыру: {day} · {time}",
      back: "Артқа",
      loginTitle: "MoLMS жүйесіне кіру", loginSub: "Бүгінгі тапсырмаларды көру үшін университет аккаунтымен кіріңіз.",
      emailLabel: "Университет поштасы", emailPlaceholder: "name@narxoz.kz", emailHelper: "Студент билетіндегі поштаны пайдаланыңыз",
      emailInvalid: "Дұрыс университет поштасын енгізіңіз",
      passwordLabel: "Құпиясөз", passwordPlaceholder: "Құпиясөзді енгізіңіз", passwordHelper: "Кемінде 8 таңба",
      passwordInvalid: "Пошта немесе құпиясөз қате",
      signInSso: "Университет SSO арқылы кіру", needHelp: "Көмек керек пе?",
      helpText: "Құпиясөзді ұмыттыңыз ба? Университеттің IT қолдау қызметіне жазыңыз.",
      loginNote: "Прототип тест деректерін пайдаланады. SSO — уақытша.",
      loginErrorBanner: "Кіру сәтсіз аяқталды. Пошта мен құпиясөзді тексеріп, қайталап көріңіз.",
      instructorLine: "Оқытушы: {name} · {cohort} (тест деректері)", courseTabsLabel: "Курс бөлімдері",
      tabOverview: "Шолу", tabContent: "Материалдар", tabAssignments: "Тапсырмалар", tabGrades: "Бағалар", tabPeople: "Қатысушылар",
      aboutCourse: "Курс туралы", yourProgress: "Сіздің прогресіңіз",
      moduleProgress: "{n} модульдің {m}-і · {p}% аяқталды", continueBtn: "Жалғастыру",
      tabEmpty: "Бұл бөлім әзірге прототипке кірмейді.", gradedMeta: "Бағаланды · {score}",
      noCourseGrades: "Бұл курс бойынша әзірге баға жоқ.",
      moduleDone: "Аяқталды", moduleCurrent: "Өтуде", moduleUpcoming: "Басталмаған", moduleItems: "{n} материал", roleInstructor: "Оқытушы", roleAssistant: "Ассистент", roleStudent: "Студент", roleYou: "Студент · сіз", yourCourses: "Сіздің курстарыңыз",
      typeLabel: "Түрі", pointsLabel: "Ұпай", formatLabel: "Формат", courseLabel: "Курс", instructions: "Тапсырма",
      yourSubmission: "Сіздің жұмысыңыз", noFile: "Файл әлі тіркелмеген", attachFile: "Файл тіркеу", submit: "Жіберу",
      textInstead: "Мәтінмен жауап беру", fileInstead: "Файл тіркеу", textAnswerLabel: "Сіздің жауабыңыз",
      textAnswerName: "Мәтіндік жауап",
      errNoFile: "Жіберу үшін файл тіркеңіз", errNoText: "Жіберу үшін жауап жазыңыз",
      errFileType: "PDF немесе DOCX файлы керек", errFileSize: "Файл 10 МБ-тан үлкен",
      removeFile: "{name} файлын өшіру",
      confirmTitle: "Тапсырманы жіберу керек пе?", confirmBody: "Жібергеннен кейін файлды өзгерту мүмкін болмайды.",
      cancel: "Болдырмау", close: "Жабу",
      submittedJustNow: "Жаңа ғана жіберілді", submittedAt: "Жіберілді: {when}",
      submittedBody: "{file} · оқытушы жұмысты қазір көре алады.",
      notFound: "Тапсырма табылмады. Басты бетке оралып, басқасын таңдаңыз.",
      submittedTitle: "Жіберілді!", confirmationText: "{title} · {course}. Файл қабылданды. Оны тапсырма бетінен көре аласыз.",
      fileLabel: "Файл", statusLabel: "Күйі", receivedLabel: "Қабылданды", todayJustNow: "Бүгін, жаңа ғана",
      backToDashboard: "Басты бетке", viewSubmission: "Жұмысты көру",
      gradesTitle: "Бағалар", gradesSub: "Әр курс бойынша соңғы баға мен пікір",
      statGraded: "Бағаланды", statWaiting: "Бағаны күтуде", statOverdue: "Мерзімі өткен",
      colCourse: "Курс", colAssignment: "Тапсырма", colScore: "Баға", colFeedback: "Пікір",
      waitingFeedback: "Жіберілді: {when} · оқытушының тексеруін күтуде.",
      overdueFeedback: "Тапсырылмаған. Кеш тапсыру туралы оқытушыдан сұраңыз.",
      justNow: "жаңа ғана",
      alertsTitle: "Хабарламалар", alertsSub: "Мерзімдер, бағалар мен хабарландырулар бір жерде", filterLabel: "Хабарламалар сүзгісі",
      filterAll: "Барлығы", filterDeadlines: "Мерзімдер", filterGrades: "Бағалар", filterNews: "Жаңалықтар",
      groupToday: "Бүгін", groupEarlier: "Бұрынырақ", unread: "Оқылмаған", alertsEmpty: "Әзірге ештеңе жоқ.",
      settingsTitle: "Баптаулар", languageTitle: "Тіл", themeTitle: "Тақырып",
      themeLightShort: "Жарық", themeDarkShort: "Қараңғы", signOut: "Шығу", studentYear: "Студент · {year}",
      loadError: "Деректерді жүктеу мүмкін болмады. Жергілікті серверді іске қосыңыз (мысалы: python3 -m http.server 8000)."
    }
  };

  /* ------------------------------------------------------------------
   * State: theme + lang
   * ------------------------------------------------------------------ */
  const langListeners = [];
  const state = { lang: "EN", theme: "light" };

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.EN;
    let text = dict[key] !== undefined ? dict[key] : (I18N.EN[key] !== undefined ? I18N.EN[key] : key);
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.split(`{${name}}`).join(String(vars[name]));
      });
    }
    return text;
  }

  function getInitialTheme() {
    const saved = readRaw(KEYS.theme);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    if (persist) {
      writeRaw(KEYS.theme, state.theme);
    }
    document.dispatchEvent(new CustomEvent("molms:theme", { detail: state.theme }));
  }

  function getInitialLang() {
    const saved = readRaw(KEYS.lang);
    return I18N[saved] ? saved : "EN";
  }

  /** Translate every element marked with data-i18n / data-i18n-aria / data-i18n-placeholder. */
  function translateStatic(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    scope.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    scope.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
    });
  }

  function applyLang(lang, persist) {
    if (!I18N[lang]) {
      return;
    }
    state.lang = lang;
    if (persist) {
      writeRaw(KEYS.lang, lang);
    }
    document.documentElement.lang = I18N[lang].htmlLang;
    translateStatic();
    langListeners.forEach((fn) => fn(lang));
  }

  function onLangChange(fn) {
    langListeners.push(fn);
  }

  /* ------------------------------------------------------------------
   * Navigation (Figma: Bottom Nav on mobile, Sidebar on desktop)
   * ------------------------------------------------------------------ */
  const NAV_ITEMS = [
    { id: "dashboard", href: "./index.html", icon: "home", label: "navDashboard" },
    { id: "courses", href: "./course.html", icon: "book", label: "navCourses" },
    { id: "grades", href: "./grades.html", icon: "chart", label: "navGrades" },
    { id: "alerts", href: "./notifications.html", icon: "bell", label: "navAlerts" },
    { id: "settings", href: "./settings.html", icon: "sliders", label: "navSettings" }
  ];

  function renderNav() {
    const nav = document.querySelector("[data-nav]");
    if (!nav) {
      return;
    }
    const active = nav.dataset.nav;
    nav.classList.add("app-nav");
    nav.setAttribute("data-i18n-aria", "navLabel");
    nav.setAttribute("aria-label", t("navLabel"));

    const items = NAV_ITEMS.map((item) => {
      const current = item.id === active ? ' aria-current="page"' : "";
      const shortKey = `${item.label}Short`;
      return `<li class="nav-item"><a class="nav-link" href="${item.href}"${current} aria-label="${t(item.label)}" data-i18n-aria="${item.label}">${icon(item.icon, 22, "nav-icon")}<span class="nav-label-full" data-i18n="${item.label}">${t(item.label)}</span><span class="nav-label-short" data-i18n="${shortKey}">${t(shortKey)}</span></a></li>`;
    }).join("");

    nav.innerHTML = `
      <a class="nav-brand" href="./index.html">
        <span class="brand-tile">${icon("book", 20)}</span>
        <span class="brand-name">MoLMS</span>
      </a>
      <ul class="nav-list">${items}</ul>`;
  }

  /* ------------------------------------------------------------------
   * Data
   * ------------------------------------------------------------------ */
  function getSubmissions() {
    return readStore(KEYS.submissions, {});
  }

  function saveSubmission(assignmentId, submission) {
    const all = getSubmissions();
    all[assignmentId] = submission;
    writeStore(KEYS.submissions, all);
  }

  function getReadAlerts() {
    return readStore(KEYS.readAlerts, []);
  }

  function markAlertRead(id) {
    const read = getReadAlerts();
    if (!read.includes(id)) {
      read.push(id);
      writeStore(KEYS.readAlerts, read);
    }
  }

  /** Load mock.json and apply submissions saved in this browser. */
  async function loadData() {
    // no-cache: always revalidate, so an old cached mock.json never hides new data
    const response = await fetch("./data/mock.json", { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    ["assignments", "courses", "grades", "notifications"].forEach((key) => {
      if (!Array.isArray(data[key])) {
        throw new Error(`mock.json is missing "${key}"`);
      }
    });
    const submissions = getSubmissions();
    data.assignments.forEach((item) => {
      if (submissions[item.id]) {
        item.submitStatus = "submitted";
        item.submission = submissions[item.id];
      }
    });
    return data;
  }

  function showLoadError(container) {
    const target = container || document.querySelector("main");
    if (!target) {
      return;
    }
    const banner = document.createElement("div");
    banner.className = "alert-banner";
    banner.setAttribute("role", "alert");
    banner.innerHTML = `${icon("alert", 20)}<p data-i18n="loadError">${t("loadError")}</p>`;
    target.prepend(banner);
  }

  /* ------------------------------------------------------------------
   * Formatting + small UI builders
   * ------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function dayName(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return new Intl.DateTimeFormat(I18N[state.lang].locale, { weekday: "short" }).format(date);
  }

  /** "Today 14:00" / "Yesterday 23:59" / "Fri 17:00" — card meta line. */
  function formatDueShort(dueInDays, time) {
    if (dueInDays === 0) {
      return `${t("today")} ${time}`;
    }
    if (dueInDays === -1) {
      return `${t("yesterday")} ${time}`;
    }
    return `${dayName(dueInDays)} ${time}`;
  }

  /** "Due today · 23:59" — assignment header line. */
  function formatDueLong(dueInDays, time) {
    if (dueInDays === 0) {
      return t("dueTodayAt", { time });
    }
    if (dueInDays === -1) {
      return t("dueYesterdayAt", { time });
    }
    return t("dueOnAt", { day: dayName(dueInDays), time });
  }

  /** "today, 14:32" style label for a stored ISO timestamp. */
  function formatSubmittedAt(iso) {
    if (!iso) {
      return t("justNow");
    }
    const date = new Date(iso);
    const time = new Intl.DateTimeFormat(I18N[state.lang].locale, { hour: "2-digit", minute: "2-digit" }).format(date);
    const sameDay = date.toDateString() === new Date().toDateString();
    if (sameDay) {
      return `${t("today").toLowerCase()} ${time}`;
    }
    const day = new Intl.DateTimeFormat(I18N[state.lang].locale, { weekday: "short" }).format(date);
    return `${day} ${time}`;
  }

  function statusOf(item) {
    if (item.submitStatus === "submitted") {
      return "submitted";
    }
    return item.dueInDays < 0 ? "overdue" : "due";
  }

  /** Status badge — never colour alone: icon + text (Figma "Badge" component). */
  function badge(status) {
    const map = {
      due: { cls: "status-badge--due", icon: "clock", key: "statusDue" },
      overdue: { cls: "status-badge--overdue", icon: "alert", key: "statusOverdue" },
      submitted: { cls: "status-badge--done", icon: "check", key: "statusSubmitted" }
    };
    const cfg = map[status] || map.due;
    return `<span class="status-badge ${cfg.cls}">${icon(cfg.icon, 14, "badge-icon")}<span>${t(cfg.key)}</span></span>`;
  }

  /** Score pill used on Grades (Figma "Score"). */
  function scorePill(grade) {
    if (grade.status === "graded") {
      return `<span class="score-pill score-pill--done">${escapeHtml(grade.score)}</span>`;
    }
    if (grade.status === "submitted") {
      return `<span class="score-pill score-pill--info">${t("statusSubmitted")}</span>`;
    }
    return `<span class="score-pill score-pill--overdue">${t("statusOverdue")}</span>`;
  }

  /**
   * Grades list = mock grades + anything submitted in this browser.
   * A late submission turns "overdue" into "submitted · waiting for grade".
   */
  function buildGrades(data) {
    const grades = data.grades.map((g) => Object.assign({}, g));
    data.assignments.forEach((item) => {
      if (!item.submission) {
        return;
      }
      const existing = grades.find((g) => g.assignmentId === item.id);
      const when = formatSubmittedAt(item.submission.at);
      if (existing) {
        if (existing.status !== "graded") {
          existing.status = "submitted";
          existing.submittedAt = when;
        }
      } else {
        grades.unshift({ id: `local-${item.id}`, assignmentId: item.id, course: item.course, title: item.title, status: "submitted", submittedAt: when });
      }
    });
    return grades;
  }

  function gradeFeedback(grade) {
    if (grade.status === "graded") {
      return grade.feedback;
    }
    if (grade.status === "submitted") {
      return t("waitingFeedback", { when: grade.submittedAt });
    }
    return t("overdueFeedback");
  }

  function query(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  applyTheme(getInitialTheme(), false);
  state.lang = getInitialLang();
  document.documentElement.lang = I18N[state.lang].htmlLang;

  document.addEventListener("DOMContentLoaded", () => {
    renderNav();
    translateStatic();
  });

  window.MoLMS = {
    KEYS,
    I18N,
    state,
    t,
    icon,
    applyTheme,
    applyLang,
    onLangChange,
    translateStatic,
    loadData,
    showLoadError,
    getSubmissions,
    saveSubmission,
    getReadAlerts,
    markAlertRead,
    escapeHtml,
    formatDueShort,
    formatDueLong,
    formatSubmittedAt,
    statusOf,
    badge,
    scorePill,
    buildGrades,
    gradeFeedback,
    query
  };
})();
