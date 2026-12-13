/**
 * Grades (Figma 12:341 mobile cards, 13:281 desktop stats + table).
 * Counters are computed from data, so a new submission moves an item
 * from "Overdue" to "Waiting for grade" right away.
 */
(function () {
  "use strict";
  const M = window.MoLMS;
  const state = { data: null };

  function render() {
    const grades = M.buildGrades(state.data);
    const count = (status) => grades.filter((g) => g.status === status).length;

    document.getElementById("grade-stats").innerHTML = [
      ["statGraded", count("graded"), "done"],
      ["statWaiting", count("submitted"), "info"],
      ["statOverdue", count("overdue"), "overdue"]
    ].map(([key, value, tone]) => `<div class="panel stat">
        <span class="stat__label">${M.t(key)}</span>
        <span class="stat__value stat__value--${tone}">${value}</span>
      </div>`).join("");

    document.getElementById("grades-rows").innerHTML = grades.map((g) => `<tr>
        <td>${M.escapeHtml(g.course)}</td>
        <td>${M.escapeHtml(g.title)}</td>
        <td>${M.scorePill(g)}</td>
        <td>${M.escapeHtml(M.gradeFeedback(g))}</td>
      </tr>`).join("");

    document.getElementById("grade-cards").innerHTML = grades.map((g) => `<li><article class="panel panel--gap-12">
        <div class="grade-card__top">
          <div class="grade-card__titles">
            <p class="asg-card__course">${M.escapeHtml(g.course)}</p>
            <h2 class="asg-card__title">${M.escapeHtml(g.title)}</h2>
          </div>
          ${M.scorePill(g)}
        </div>
        <p class="feedback-box">${M.icon("message", 18)}<span>${M.escapeHtml(M.gradeFeedback(g))}</span></p>
      </article></li>`).join("");
  }

  document.addEventListener("DOMContentLoaded", async () => {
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
