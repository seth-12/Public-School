/*
  CS 2550 – Project 5
  File: js/validation.js
  Purpose: reusable validation library for the visitor form.
  Disclosure: Drafted with AI assistance (Claude Code, Claude Opus 5.5).

  Public functions:
    validateForm(form)                              -> boolean
    validateField(fieldId)                          -> boolean
    checkRequired(fieldId, requiredMessage)         -> boolean
    checkFormat(fieldId, badFormatMessage, regex)   -> boolean
    validateState(fieldId, invalidMessage)          -> boolean
    setElementValidity(id, valid, message)          -> void
    clearValidation(form)                           -> void
*/

"use strict";

/* ---------- Regular expressions ---------- */

// ZIP: exactly 5 digits, optionally followed by a dash and 4 more (ZIP+4).
//   good: 84058, 84058-1234     bad: 8405, 840581, 84058-12, abcde
const ZIP_REGEX = /^\d{5}(-\d{4})?$/;

// US phone: optional +1 / 1 prefix, area code with or without BALANCED parens,
// then 3 + 4 digits. Separators may be space, dot, or dash (or none).
// Area code can't start with 0 or 1 (North American Numbering Plan).
//   good: 801-555-1234, (801) 555-1234, 801.555.1234, 8015551234, +1 801 555 1234
//   bad:  555-1234, 123-555-1234, (801-555-1234, 801-555-12345
const PHONE_REGEX = /^(?:\+?1[\s.-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[\s.-]?\d{3}[\s.-]?\d{4}$/;

// Email: local part of letters/digits/._%+- with no leading, trailing, or
// double dots; "@"; one or more domain labels each ending in "."; then a
// 2+ letter top-level domain.
//   good: a@b.co, first.last+tag@mail.uvu.edu
//   bad:  a@b, a@b.c, @b.com, a..b@c.com, .a@b.com, a b@c.com
const EMAIL_REGEX = /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;

// 50 states + DC + US territories + military "states".
const VALID_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
  "DC", "AS", "GU", "MP", "PR", "VI", "AA", "AE", "AP"
];

/* ---------- Field rules ----------
   One entry per field id. validateField() runs checkRequired first and
   only runs the extra check if the field isn't empty, so the user sees
   one clear message at a time. "comments" is optional, so it isn't listed. */
const FIELD_RULES = {
  firstName: { required: "Please enter your first name." },
  lastName:  { required: "Please enter your last name." },
  address:   { required: "Please enter your street address." },
  city:      { required: "Please enter your city." },
  state: {
    required: "Please enter your 2-letter state abbreviation.",
    extra: function (id) {
      return validateState(id, "Enter a valid 2-letter US state abbreviation, like UT.");
    }
  },
  zip: {
    required: "Please enter your ZIP code.",
    extra: function (id) {
      return checkFormat(id, "ZIP must be 5 digits (84058) or ZIP+4 (84058-1234).", ZIP_REGEX);
    }
  },
  phone: {
    required: "Please enter your cell phone number.",
    extra: function (id) {
      return checkFormat(id, "Enter a 10-digit US phone number, like 801-555-1234.", PHONE_REGEX);
    }
  },
  email: {
    required: "Please enter your email address.",
    extra: function (id) {
      return checkFormat(id, "Enter a valid email, like you@example.com.", EMAIL_REGEX);
    }
  },
  foundBy: { required: "Please tell me how you found my page." },
  sources: { required: "Please check at least one box." }
};

/**
 * Mark an element valid/invalid and show its message in the error <div>.
 * setCustomValidity("") = valid; any non-empty string = invalid, which makes
 * the CSS :invalid selector match. was-validated turns on the error styling.
 * @param {string} id       - id of the input/select/fieldset
 * @param {boolean} valid
 * @param {string} message  - text to show when invalid
 */
function setElementValidity(id, valid, message) {
  const el = document.getElementById(id);
  const errorDiv = document.getElementById(id + "Error");
  const text = valid ? "" : message;

  if (el.tagName === "FIELDSET") {
    // A fieldset can't hold its own custom validity, but it matches :invalid
    // when any input inside it is invalid – so mark each checkbox.
    el.querySelectorAll("input").forEach(function (box) {
      box.setCustomValidity(text);
    });
  } else {
    el.setCustomValidity(text);
  }

  el.classList.add("was-validated");
  el.setAttribute("aria-invalid", String(!valid));
  if (errorDiv) {
    errorDiv.textContent = text; // textContent, never innerHTML, for user-facing text
  }
}

/**
 * Required check. For a checkbox group (fieldset), at least one box must be
 * checked. For everything else, the trimmed value must be non-empty, so
 * whitespace-only input ("   ") is rejected.
 * @returns {boolean} true if valid
 */
function checkRequired(fieldId, requiredMessage) {
  const el = document.getElementById(fieldId);
  let valid;

  if (el.tagName === "FIELDSET") {
    valid = el.querySelector("input[type=checkbox]:checked") !== null;
  } else {
    valid = el.value.trim() !== "";
  }

  setElementValidity(fieldId, valid, requiredMessage);
  return valid;
}

/**
 * Format check against a regular expression. Leading/trailing spaces are
 * trimmed first so " 84058 " isn't rejected for a stray space.
 * @returns {boolean} true if valid
 */
function checkFormat(fieldId, badFormatMessage, regex) {
  const value = document.getElementById(fieldId).value.trim();
  const valid = regex.test(value);
  setElementValidity(fieldId, valid, badFormatMessage);
  return valid;
}

/**
 * State check: value (trimmed, upper-cased so "ut" works) must be in
 * VALID_STATES.
 * @returns {boolean} true if valid
 */
function validateState(fieldId, invalidMessage) {
  const value = document.getElementById(fieldId).value.trim().toUpperCase();
  const valid = VALID_STATES.includes(value);
  setElementValidity(fieldId, valid, invalidMessage);
  return valid;
}

/**
 * Run the rules for one field. Unknown ids (like the optional comments box)
 * are treated as valid.
 * @returns {boolean} true if valid
 */
function validateField(fieldId) {
  const rule = FIELD_RULES[fieldId];
  if (!rule) {
    return true;
  }
  if (!checkRequired(fieldId, rule.required)) {
    return false;
  }
  return rule.extra ? rule.extra(fieldId) : true;
}

/**
 * Validate every field on the form. Every field is checked (no early exit)
 * so ALL errors show at once, then the browser's checkValidity() gives the
 * final answer based on the custom validity we set.
 * @param {HTMLFormElement} form
 * @returns {boolean} true if the whole form is valid
 */
function validateForm(form) {
  Object.keys(FIELD_RULES).forEach(validateField);
  return form.checkValidity();
}

/**
 * Reset validity state and error messages (used after "Log another visit").
 * @param {HTMLFormElement} form
 */
function clearValidation(form) {
  form.querySelectorAll("input, select, textarea").forEach(function (el) {
    el.setCustomValidity("");
  });
  form.querySelectorAll(".was-validated").forEach(function (el) {
    el.classList.remove("was-validated");
    el.removeAttribute("aria-invalid");
  });
  form.querySelectorAll(".errorMsg").forEach(function (div) {
    div.textContent = "";
  });
}
