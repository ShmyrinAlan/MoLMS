/**
 * Login (Figma: "Login" + "Login · error").
 * Mock sign-in: any valid e-mail + a password of 8+ characters opens the Dashboard.
 * Otherwise the screen switches to the error state (banner + red field + helper).
 */
(function () {
  "use strict";
  const { t, icon } = window.MoLMS;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(fieldId, helperKey, hasError) {
    const field = document.getElementById(fieldId);
    const helper = field.querySelector(".field-helper");
    const input = field.querySelector("input");
    field.classList.toggle("field--error", hasError);
    input.setAttribute("aria-invalid", String(hasError));
    helper.innerHTML = hasError
      ? `${icon("alert", 14)}<span data-i18n="${helperKey}">${t(helperKey)}</span>`
      : `<span data-i18n="${field.dataset.helperKey}">${t(field.dataset.helperKey)}</span>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("logo-icon").innerHTML = icon("book", 28);
    document.getElementById("login-error-icon").innerHTML = icon("alert", 20);
    document.getElementById("email-field").dataset.helperKey = "emailHelper";
    document.getElementById("password-field").dataset.helperKey = "passwordHelper";

    const form = document.getElementById("login-form");
    const banner = document.getElementById("login-error");
    const email = document.getElementById("email");
    const password = document.getElementById("password");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const emailOk = EMAIL_RE.test(email.value.trim());
      const passwordOk = password.value.length >= 8;

      setFieldError("email-field", "emailInvalid", !emailOk);
      setFieldError("password-field", "passwordInvalid", emailOk && !passwordOk);

      if (emailOk && passwordOk) {
        window.location.href = "./index.html";
        return;
      }
      banner.hidden = false;
      (emailOk ? password : email).focus();
    });

    const helpBtn = document.getElementById("help-btn");
    const helpText = document.getElementById("help-text");
    helpBtn.addEventListener("click", () => {
      const open = helpText.hidden;
      helpText.hidden = !open;
      helpBtn.setAttribute("aria-expanded", String(open));
    });
  });
})();
