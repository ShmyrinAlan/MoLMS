/**
 * Confirmation (Figma 12:319): receipt for the submission saved by assignment.js.
 * URL: confirmation.html?id=asg-3
 */
(function () {
  "use strict";
  const M = window.MoLMS;
  const state = { item: null };

  function render() {
    const item = state.item;
    if (!item) {
      return;
    }
    const sub = item.submission || { name: "—", at: null };
    document.getElementById("confirmation-text").textContent =
      M.t("confirmationText", { title: item.title, course: item.courseCode });
    document.getElementById("receipt-file").textContent = sub.name;

    const ageMs = sub.at ? Date.now() - new Date(sub.at).getTime() : 0;
    document.getElementById("receipt-time").textContent =
      ageMs < 5 * 60 * 1000 ? M.t("todayJustNow") : M.formatSubmittedAt(sub.at);
  }

  document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("success-mark").innerHTML = M.icon("check", 48);
    const id = M.query("id") || "asg-3";
    document.getElementById("view-submission").href = `./assignment.html?id=${encodeURIComponent(id)}`;
    try {
      const data = await M.loadData();
      state.item = data.assignments.find((a) => a.id === id) || null;
    } catch (err) {
      M.showLoadError();
      return;
    }
    render();
    M.onLangChange(render);
  });
})();
