/**
 * Settings (Figma 12:527).
 * Language radios  -> SET_VARIABLE_MODE lang  (EN / RU / KK), saved for every page.
 * Theme segmented  -> SET_VARIABLE_MODE theme (light / dark), saved for every page.
 * Sign out         -> Login.
 */
(function () {
  "use strict";
  const M = window.MoLMS;
  const state = { data: null };

  function syncLangRadios() {
    document.querySelectorAll('input[name="lang"]').forEach((input) => {
      input.checked = input.value === M.state.lang;
    });
  }

  function syncTheme() {
    const theme = document.documentElement.getAttribute("data-theme");
    document.querySelectorAll("#theme-control [data-theme-value]").forEach((btn) => {
      const on = btn.dataset.themeValue === theme;
      btn.setAttribute("aria-checked", String(on));
      btn.tabIndex = on ? 0 : -1;
    });
  }

  function renderProfile() {
    if (!state.data) {
      return;
    }
    const student = state.data.student;
    const initials = student.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    document.getElementById("avatar").textContent = initials;
    document.getElementById("profile-name").textContent = student.name;
    document.getElementById("profile-role").textContent = M.t("studentYear", { year: student.year });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("sun-icon").innerHTML = M.icon("sun", 18);
    document.getElementById("moon-icon").innerHTML = M.icon("moon", 18);
    syncLangRadios();
    syncTheme();

    document.querySelectorAll('input[name="lang"]').forEach((input) => {
      input.addEventListener("change", () => M.applyLang(input.value, true));
    });

    const control = document.getElementById("theme-control");
    control.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-theme-value]");
      if (btn) {
        M.applyTheme(btn.dataset.themeValue, true);
        syncTheme();
      }
    });
    control.addEventListener("keydown", (event) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        M.applyTheme(next, true);
        syncTheme();
        control.querySelector(`[data-theme-value="${next}"]`).focus();
      }
    });

    M.onLangChange(() => {
      syncLangRadios();
      renderProfile();
    });

    try {
      state.data = await M.loadData();
      renderProfile();
    } catch (err) {
      M.showLoadError();
    }
  });
})();
