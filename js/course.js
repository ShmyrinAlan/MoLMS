/**
 * Course page (Figma: "Course · Assignments", hidden "Tab content · Overview").
 * URL: course.html?code=UX%20204   (default: UX 204)
 * Tabs follow the WAI-ARIA tabs pattern (arrow keys move between tabs).
 * Variable mirrored: courseTab = overview | content | assignments | grades | people
 */
(function () {
  "use strict";
  const M = window.MoLMS;
  const TABS = ["overview", "content", "assignments", "grades", "people"];
  const state = { data: null, course: null, tab: "assignments" };

  function selectTab(name, focus) {
    state.tab = name;
    TABS.forEach((tab) => {
      const btn = document.getElementById(`tab-${tab}`);
      const panel = document.getElementById(`panel-${tab}`);
      const selected = tab === name;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      if (selected && focus) {
        btn.focus();
        btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
    history.replaceState(null, "", `?code=${encodeURIComponent(state.course.code)}&tab=${name}`);
    document.querySelectorAll("#course-switcher a").forEach((a) => {
      a.href = a.href.replace(/tab=[a-z]+/, `tab=${name}`);
    });
  }

  function bindTabs() {
    const list = document.getElementById("course-tabs");
    list.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-tab]");
      if (btn) {
        selectTab(btn.dataset.tab, false);
      }
    });
    list.addEventListener("keydown", (event) => {
      const index = TABS.indexOf(state.tab);
      let next = null;
      if (event.key === "ArrowRight") next = TABS[(index + 1) % TABS.length];
      if (event.key === "ArrowLeft") next = TABS[(index - 1 + TABS.length) % TABS.length];
      if (event.key === "Home") next = TABS[0];
      if (event.key === "End") next = TABS[TABS.length - 1];
      if (next) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  }

  function assignmentCard(item) {
    const status = M.statusOf(item);
    const meta = `${M.escapeHtml(item.type)} · ${M.formatDueShort(item.dueInDays, item.dueTime)}`;
    return `<li><a class="asg-card" href="./assignment.html?id=${encodeURIComponent(item.id)}">
      <p class="asg-card__course">${M.escapeHtml(item.course)}</p>
      <h2 class="asg-card__title">${M.escapeHtml(item.title)}</h2>
      <p class="asg-card__meta"><span>${meta}</span>${M.badge(status)}</p>
    </a></li>`;
  }

  function pastWorkCard(course, work) {
    return `<li><article class="asg-card">
      <p class="asg-card__course">${M.escapeHtml(course.name)}</p>
      <h2 class="asg-card__title">${M.escapeHtml(work.title)}</h2>
      <p class="asg-card__meta"><span>${M.t("gradedMeta", { score: M.escapeHtml(work.score) })}</span>${M.badge("submitted")}</p>
    </article></li>`;
  }

  function render() {
    const { course, data } = state;
    document.title = `MoLMS — ${course.name}`;
    document.getElementById("course-title").textContent = course.name;
    document.getElementById("course-instructor").textContent =
      M.t("instructorLine", { name: course.instructor, cohort: course.cohort });

    // Overview
    document.getElementById("panel-overview").innerHTML = `
      <article class="panel">
        <h2 class="panel-title">${M.t("aboutCourse")}</h2>
        <p class="muted">${M.escapeHtml(course.about)}</p>
      </article>
      <article class="panel">
        <h2 class="panel-title">${M.t("yourProgress")}</h2>
        <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${course.progressPercent}" aria-label="${M.t("yourProgress")}">
          <div class="progress__fill" style="width:${course.progressPercent}%"></div>
        </div>
        <p class="muted text-small">${M.t("moduleProgress", { m: course.module, n: (course.modules || []).length, p: course.progressPercent })}</p>
        <a class="button button--primary button--block" href="#panel-content" data-goto="content">${M.t("continueBtn")}</a>
      </article>`;
    document.querySelector("[data-goto='content']").addEventListener("click", (event) => {
      event.preventDefault();
      selectTab("content", true);
    });

    // Course switcher
    document.getElementById("course-switcher").innerHTML = data.courses.map((c) => {
      const current = c.code === course.code ? ' aria-current="page"' : "";
      return `<a class="segment" href="./course.html?code=${encodeURIComponent(c.code)}&tab=${state.tab}"${current}>${M.escapeHtml(c.code)}</a>`;
    }).join("");

    // Content: modules with status
    const STATUS = {
      done: { key: "moduleDone", badge: "status-badge--done", icon: "check" },
      current: { key: "moduleCurrent", badge: "status-badge--due", icon: "clock" },
      upcoming: { key: "moduleUpcoming", badge: "status-badge--info", icon: "book" }
    };
    document.getElementById("course-modules").innerHTML = (course.modules || []).map((m) => {
      const st = STATUS[m.status] || STATUS.upcoming;
      return `<li class="panel module">
        <div class="module__text">
          <h2 class="asg-card__title">${M.escapeHtml(m.title)}</h2>
          <p class="muted text-small">${M.t("moduleItems", { n: m.items })}</p>
        </div>
        <span class="status-badge ${st.badge}">${M.icon(st.icon, 14, "badge-icon")}<span>${M.t(st.key)}</span></span>
      </li>`;
    }).join("");

    // People
    const ROLE = { instructor: "roleInstructor", assistant: "roleAssistant", student: "roleStudent", you: "roleYou" };
    document.getElementById("course-people").innerHTML = (course.people || []).map((p) => {
      const initials = p.name.replace(/^(Dr\.|Prof\.)\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
      return `<li class="panel profile">
        <span class="avatar" aria-hidden="true">${M.escapeHtml(initials)}</span>
        <div><p class="profile__name">${M.escapeHtml(p.name)}</p><p class="muted text-small">${M.t(ROLE[p.role] || "roleStudent")}</p></div>
      </li>`;
    }).join("");

    // Assignments: open work first, then graded past work
    const items = data.assignments.filter((a) => a.courseCode === course.code);
    items.sort((a, b) => (a.submitStatus === "submitted") - (b.submitStatus === "submitted") || a.dueInDays - b.dueInDays);
    document.getElementById("course-assignments").innerHTML =
      items.map(assignmentCard).join("") + course.pastWork.map((w) => pastWorkCard(course, w)).join("");

    // Grades tab: grades for this course only
    const grades = M.buildGrades(data).filter((g) => g.course === course.name);
    document.getElementById("course-grades").innerHTML = grades.length
      ? grades.map((g) => `<li><article class="asg-card">
          <p class="asg-card__course">${M.escapeHtml(g.course)}</p>
          <h2 class="asg-card__title">${M.escapeHtml(g.title)}</h2>
          <p class="asg-card__meta"><span>${M.escapeHtml(M.gradeFeedback(g))}</span>${M.scorePill(g)}</p>
        </article></li>`).join("")
      : `<li><p class="empty-note">${M.t("noCourseGrades")}</p></li>`;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("back-icon").innerHTML = M.icon("chevronLeft", 24);
    bindTabs();
    try {
      state.data = await M.loadData();
    } catch (err) {
      M.showLoadError();
      return;
    }
    const code = M.query("code") || "UX 204";
    state.course = state.data.courses.find((c) => c.code === code) || state.data.courses[0];
    const tab = M.query("tab");
    render();
    selectTab(TABS.includes(tab) ? tab : "assignments", false);
    M.onLangChange(render);
  });
})();
