// Capital of Utah: Salt Lake City
/*
  CS 2550 – Project 5
  File: js/main.js
  https://github.com/seth-12/Public-School
  https://seth-12.github.io/Public-School/Project%205/#home
  Purpose: entry point – starts the page and wires the visitor form to the
  validation library.
  Disclosure: Drafted with AI assistance (Claude Code, Claude Opus 5.5).

  CHANGES THIS ROUND (Project 5, starting from my Project 4 site):
  - Moved the inline theme-toggle <script> out of index.html into js/page.js.
  - Theme toggle now remembers the choice (localStorage) and reports its
    state to screen readers with aria-pressed.
  - Sections used to all be visible with the nav scrolling to them; now one
    section shows at a time (hidden attribute) like a single-page app.
    Fixed: `section { display: flex }` in the CSS was overriding `hidden`.
  - Navigation uses one delegated click listener on the nav list.
  - Added "Log Visit" nav item and the visitor registration form.
  - Added js/validation.js; validation runs on change (when the user leaves
    a changed field) and on submit. The form has `novalidate`.
  - Valid submit hides the form and shows a thank-you message.
  - Added header comments and AI-assistance disclosure to every file.
*/

"use strict";

document.addEventListener("DOMContentLoaded", function (event) {
  initPage();
  initValidation("#myform");
});

/**
 * Set up submit and change validation for a form.
 * @param {string} formSelector - CSS selector for the <form>
 */
function initValidation(formSelector) {
  const form = document.querySelector(formSelector);
  const thankYou = document.getElementById("thankYou");

  // onSubmit: always stop the real submit (nothing is saved in this version),
  // validate everything, then either show thanks or point at the first error.
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    event.stopPropagation();

    if (validateForm(form)) {
      document.getElementById("thankYouName").textContent =
        document.getElementById("firstName").value.trim();
      form.hidden = true;
      thankYou.hidden = false;
      thankYou.focus(); // move keyboard/screen-reader focus to the message
    } else {
      const firstInvalid = form.querySelector(":invalid:not(fieldset)");
      if (firstInvalid) {
        firstInvalid.focus();
      }
    }
  });

  // onChange: "change" bubbles, so ONE listener on the form covers every field.
  // For text inputs it fires when the user leaves a field they changed;
  // for checkboxes/selects it fires right away.
  form.addEventListener("change", function (event) {
    validateField(fieldIdFor(event.target));
  });

  // Once a field has shown an error, re-check it as the user types so the
  // error clears as soon as it's fixed (doesn't nag before the first change).
  form.addEventListener("input", function (event) {
    const id = fieldIdFor(event.target);
    const el = document.getElementById(id);
    if (el && el.classList.contains("was-validated")) {
      validateField(id);
    }
  });

  document.getElementById("logAnother").addEventListener("click", function () {
    form.reset();
    clearValidation(form);
    thankYou.hidden = true;
    form.hidden = false;
    document.getElementById("firstName").focus();
  });
}

/**
 * Checkboxes report changes individually, but the rule belongs to their
 * group (<fieldset id="sources">), so map a checkbox to its fieldset id.
 * @param {HTMLElement} target
 * @returns {string} id to validate
 */
function fieldIdFor(target) {
  if (target.type === "checkbox") {
    return target.closest("fieldset").id;
  }
  return target.id;
}
