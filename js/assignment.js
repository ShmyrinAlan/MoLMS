/**
 * Assignment · Submit (Figma 12:200 mobile, 13:189 desktop).
 * URL: assignment.html?id=asg-3   (default: asg-3 "Sprint 2 user stories")
 *
 * Interface states mirror the Figma prototype variables:
 *   submitStatus  "todo" | "submitted"      -> submission panel vs. "Submitted" panel
 *   answerMode    "file" | "text"           -> dropzone / file chip vs. text answer
 *   file          null | { name, size }     -> dropzone vs. file chip
 *   error         null | message key        -> inline error ("Attach a file to submit")
 *   modalOpen     boolean                   -> confirm dialog
 * Submitting saves to localStorage and opens confirmation.html.
 */
(function () {
  "use strict";
  const M = window.MoLMS;
  const MAX_BYTES = 10 * 1024 * 1024;
  const ALLOWED = /\.(pdf|docx)$/i;

  const state = {
    data: null,
    item: null,
    course: null,
    answerMode: "file",
    file: null,
    text: "",
    error: null
  };

  function formatSize(bytes) {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /* ---------------- Header, breadcrumb, details ---------------- */
  function renderChrome() {
    const { item, course } = state;
    const courseHref = `./course.html?code=${encodeURIComponent(item.courseCode)}`;
    document.title = `MoLMS — ${item.title}`;

    const back = document.getElementById("back-link");
    back.href = courseHref;
    document.getElementById("back-label").textContent = item.course;

    document.getElementById("breadcrumb").innerHTML = `
      <li><a href="./course.html">${M.t("navCourses")}</a>${M.icon("chevronRight", 14)}</li>
      <li><a href="${courseHref}">${M.escapeHtml(item.course)}</a>${M.icon("chevronRight", 14)}</li>
      <li aria-current="page">${M.escapeHtml(item.title)}</li>`;

    const status = M.statusOf(item);
    return `
      <header class="asg-header">
        <h1 class="screen-title">${M.escapeHtml(item.title)}</h1>
        <p class="status-row">${M.badge(status)}<span>${M.formatDueLong(item.dueInDays, item.dueTime)}</span></p>
      </header>
      <div class="asg-columns">
        <section class="panel details" aria-labelledby="details-title">
          <h2 class="panel-title instructions-title" id="details-title">${M.t("instructions")}</h2>
          <dl class="kv-list">
            <div class="kv"><dt>${M.t("typeLabel")}</dt><dd>${M.escapeHtml(item.type)}</dd></div>
            <div class="kv"><dt>${M.t("pointsLabel")}</dt><dd>${item.points}</dd></div>
            <div class="kv"><dt>${M.t("formatLabel")}</dt><dd>${M.escapeHtml(item.format)}</dd></div>
          </dl>
          <p class="muted text-small instructions-text">${M.escapeHtml(item.instructions)}</p>
          <dl class="info-row">
            <div><dt>${M.t("typeLabel")}</dt><dd>${M.escapeHtml(item.type)}</dd></div>
            <div><dt>${M.t("pointsLabel")}</dt><dd>${item.points}</dd></div>
            <div><dt>${M.t("courseLabel")}</dt><dd>${M.escapeHtml(item.courseCode)}</dd></div>
          </dl>
        </section>
        <div id="submission-area"></div>
      </div>`;
  }

  /* ---------------- Submission panel ---------------- */
  function submittedPanel() {
    const sub = state.item.submission;
    const title = sub ? M.t("submittedAt", { when: M.formatSubmittedAt(sub.at) }) : M.t("statusSubmitted");
    const body = sub ? `<p class="submitted-panel__body">${M.t("submittedBody", { file: M.escapeHtml(sub.name) })}</p>` : "";
    return `<section class="panel submitted-panel" aria-live="polite">
      ${M.icon("check", 24)}
      <div><p class="submitted-panel__title">${title}</p>${body}</div>
    </section>`;
  }

  function fileBlock() {
    if (state.file) {
      return `<div class="file-chip">
        ${M.icon("file", 24)}
        <div class="file-chip__info">
          <span class="file-chip__name">${M.escapeHtml(state.file.name)}</span>
          <span class="file-chip__size">${formatSize(state.file.size)}</span>
        </div>
        <button type="button" class="icon-button" id="remove-file" aria-label="${M.escapeHtml(M.t("removeFile", { name: state.file.name }))}">${M.icon("x", 20)}</button>
      </div>`;
    }
    return `<div class="dropzone" id="dropzone">
      ${M.icon("upload", 24)}
      <p>${M.t("noFile")}</p>
      <button type="button" class="button button--secondary button--block" id="attach-btn">${M.t("attachFile")}</button>
      <input type="file" id="file-input" class="sr-only" tabindex="-1" aria-hidden="true"
             accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
    </div>`;
  }

  function textBlock() {
    return `<div class="field">
      <label class="field-label" for="text-answer">${M.t("textAnswerLabel")}</label>
      <textarea class="field-input" id="text-answer" aria-describedby="submission-error">${M.escapeHtml(state.text)}</textarea>
    </div>`;
  }

  function renderSubmission() {
    const area = document.getElementById("submission-area");
    if (state.item.submitStatus === "submitted") {
      area.innerHTML = submittedPanel();
      return;
    }
    const errorText = state.error ? M.t(state.error) : "";
    area.innerHTML = `<section class="panel panel--gap-12" aria-labelledby="submission-title">
      <h2 class="panel-title" id="submission-title">${M.t("yourSubmission")}</h2>
      ${state.answerMode === "file" ? fileBlock() : textBlock()}
      <p class="inline-error" id="submission-error" role="alert" ${state.error ? "" : "hidden"}>${M.icon("alert", 16)}<span>${errorText}</span></p>
      <button type="button" class="button button--primary button--block" id="submit-btn">${M.t("submit")}</button>
      <button type="button" class="button button--ghost button--block" id="mode-btn">${M.t(state.answerMode === "file" ? "textInstead" : "fileInstead")}</button>
    </section>`;
    bindSubmission();
  }

  function acceptFile(file) {
    if (!file) {
      return;
    }
    if (!ALLOWED.test(file.name)) {
      state.error = "errFileType";
    } else if (file.size > MAX_BYTES) {
      state.error = "errFileSize";
    } else {
      state.file = { name: file.name, size: file.size };
      state.error = null;
    }
    renderSubmission();
    const focusTarget = document.getElementById(state.file ? "remove-file" : "attach-btn");
    if (focusTarget) focusTarget.focus();
  }

  function bindSubmission() {
    const attach = document.getElementById("attach-btn");
    const input = document.getElementById("file-input");
    const dropzone = document.getElementById("dropzone");
    if (attach && input) {
      attach.addEventListener("click", () => input.click());
      input.addEventListener("change", () => acceptFile(input.files[0]));
    }
    if (dropzone) {
      ["dragenter", "dragover"].forEach((type) => dropzone.addEventListener(type, (event) => {
        event.preventDefault();
        dropzone.classList.add("is-dragover");
      }));
      ["dragleave", "drop"].forEach((type) => dropzone.addEventListener(type, () => dropzone.classList.remove("is-dragover")));
      dropzone.addEventListener("drop", (event) => {
        event.preventDefault();
        acceptFile(event.dataTransfer.files[0]);
      });
    }

    const remove = document.getElementById("remove-file");
    if (remove) {
      remove.addEventListener("click", () => {
        state.file = null;
        renderSubmission();
        document.getElementById("attach-btn").focus();
      });
    }

    const textarea = document.getElementById("text-answer");
    if (textarea) {
      textarea.addEventListener("input", () => {
        state.text = textarea.value;
        if (state.error && state.text.trim()) {
          state.error = null;
          document.getElementById("submission-error").hidden = true;
        }
      });
    }

    document.getElementById("mode-btn").addEventListener("click", () => {
      state.answerMode = state.answerMode === "file" ? "text" : "file";
      state.error = null;
      renderSubmission();
      const target = document.getElementById(state.answerMode === "text" ? "text-answer" : "mode-btn");
      target.focus();
    });

    document.getElementById("submit-btn").addEventListener("click", () => {
      const ready = state.answerMode === "file" ? Boolean(state.file) : Boolean(state.text.trim());
      if (!ready) {
        state.error = state.answerMode === "file" ? "errNoFile" : "errNoText";
        renderSubmission();
        document.getElementById("submit-btn").focus();
        return;
      }
      document.getElementById("confirm-modal").showModal();
    });
  }

  /* ---------------- Confirm dialog ---------------- */
  function bindModal() {
    const modal = document.getElementById("confirm-modal");
    document.getElementById("confirm-close").innerHTML = M.icon("x", 20);
    const close = () => modal.close();
    document.getElementById("confirm-close").addEventListener("click", close);
    document.getElementById("confirm-cancel").addEventListener("click", close);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) close(); // click on the backdrop
    });
    document.getElementById("confirm-submit").addEventListener("click", () => {
      const submission = state.answerMode === "file"
        ? { kind: "file", name: state.file.name, size: state.file.size, at: new Date().toISOString() }
        : { kind: "text", name: M.t("textAnswerName"), text: state.text.trim(), at: new Date().toISOString() };
      M.saveSubmission(state.item.id, submission);
      window.location.href = `./confirmation.html?id=${encodeURIComponent(state.item.id)}`;
    });
  }

  function render() {
    const root = document.getElementById("assignment-root");
    if (!state.item) {
      root.innerHTML = `<p class="empty-note">${M.t("notFound")}</p>`;
      return;
    }
    root.innerHTML = renderChrome();
    renderSubmission();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("back-icon").innerHTML = M.icon("chevronLeft", 24);
    bindModal();
    try {
      state.data = await M.loadData();
    } catch (err) {
      M.showLoadError();
      return;
    }
    const id = M.query("id") || "asg-3";
    state.item = state.data.assignments.find((a) => a.id === id) || null;
    render();
    M.onLangChange(render);
  });
})();
