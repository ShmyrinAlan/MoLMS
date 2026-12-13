/**
 * Alerts (Figma 12:426).
 * Variable mirrored: alertFilter = all | deadlines | grades | news.
 * Opening an alert marks it as read (stored in localStorage).
 */
(function () {
  "use strict";
  const M = window.MoLMS;
  const ICON_BY_KIND = { deadline: "clock", grade: "chart", news: "message", overdue: "alert", submitted: "check" };
  const state = { data: null, filter: "all" };

  function noticeItem(n, readIds) {
    const unread = n.unread && !readIds.includes(n.id);
    const dot = unread ? `<span class="unread-dot" aria-hidden="true"></span><span class="sr-only">${M.t("unread")}</span>` : "";
    return `<li><a class="notice" href="${n.href}" data-id="${n.id}">
      <span class="notice__icon notice__icon--${n.kind}">${M.icon(ICON_BY_KIND[n.kind] || "bell", 20)}</span>
      <span class="notice__text">
        <span class="notice__title">${M.escapeHtml(n.title)}</span>
        <span class="notice__meta">${M.escapeHtml(n.meta)}</span>
        <span class="notice__time">${M.escapeHtml(n.time)}</span>
      </span>${dot}
    </a></li>`;
  }

  function render() {
    const readIds = M.getReadAlerts();
    const items = state.data.notifications.filter((n) => state.filter === "all" || n.filter === state.filter);
    const groups = [["today", "groupToday"], ["earlier", "groupEarlier"]];
    const html = groups.map(([group, key]) => {
      const list = items.filter((n) => n.group === group);
      if (!list.length) {
        return "";
      }
      return `<section class="screen-header" aria-labelledby="group-${group}">
          <h2 class="group-title" id="group-${group}">${M.t(key)}</h2>
          <ul class="stack stack--tight">${list.map((n) => noticeItem(n, readIds)).join("")}</ul>
        </section>`;
    }).join("");
    document.getElementById("alert-groups").innerHTML = html || `<p class="empty-note">${M.t("alertsEmpty")}</p>`;
  }

  function bind() {
    document.getElementById("alert-filters").addEventListener("click", (event) => {
      const chip = event.target.closest("[data-filter]");
      if (!chip) {
        return;
      }
      state.filter = chip.dataset.filter;
      document.querySelectorAll("#alert-filters [data-filter]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn === chip));
      });
      render();
    });
    document.getElementById("alert-groups").addEventListener("click", (event) => {
      const link = event.target.closest(".notice[data-id]");
      if (link) {
        M.markAlertRead(link.dataset.id);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    bind();
    try {
      state.data = await M.loadData();
    } catch (err) {
      M.showLoadError();
      return;
    }
    render();
    M.onLangChange(render);
  });
})();
