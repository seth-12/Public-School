/*
  CS 2550 – Project 5
  File: js/page.js
  Purpose: single-page section switching and the light/dark theme toggle.
  Disclosure: Theme toggle logic is from my Project 4 inline script; it was
  moved here and extended with AI assistance (Claude Code, Claude Opus 5.5).
*/

"use strict";

const THEME_KEY = "parks-theme";
const THEME_LINK_ID = "theme-css";

/**
 * Show one section and hide the others with the `hidden` attribute
 * (no inline styles). Updates aria-current on the matching nav link.
 * @param {string} sectionId - id of the <section> to show
 * @returns {HTMLElement|null} the section shown, or null if the id is unknown
 */
function showSection(sectionId) {
  const target = document.getElementById(sectionId);
  if (!target || !target.classList.contains("page-section")) {
    return null;
  }

  document.querySelectorAll(".page-section").forEach(function (section) {
    section.hidden = section !== target;
  });

  document.querySelectorAll("#mainNav a[data-section]").forEach(function (link) {
    if (link.dataset.section === sectionId) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  return target;
}

/**
 * Turn the dark theme on or off. Same approach as Project 4: theme.css
 * overrides the :root variables in main.css, so adding/removing the <link>
 * switches the theme.
 * @param {boolean} dark
 */
function setDarkTheme(dark) {
  const existing = document.getElementById(THEME_LINK_ID);

  if (dark && !existing) {
    const link = document.createElement("link");
    link.id = THEME_LINK_ID;
    link.rel = "stylesheet";
    link.href = "css/theme.css";
    document.head.appendChild(link);
  } else if (!dark && existing) {
    existing.remove();
  }

  document.getElementById("theme-toggle").setAttribute("aria-pressed", String(dark));
}

/**
 * Wire up navigation and theme. Called once from main.js.
 */
function initPage() {
  const nav = document.getElementById("mainNav");

  // ONE delegated listener on the <ul> handles every nav link.
  nav.addEventListener("click", function (event) {
    const link = event.target.closest("a[data-section]");
    if (!link) {
      return;
    }
    event.preventDefault(); // don't jump/scroll to the anchor
    const section = showSection(link.dataset.section);
    if (section) {
      history.replaceState(null, "", "#" + section.id); // link is shareable
      section.querySelector("h2").focus(); // keyboard/screen-reader users land on the new content
    }
  });

  // Open the section named in the URL (e.g. .../index.html#visit), else Home.
  if (!showSection(location.hash.slice(1))) {
    showSection("home");
  }

  // Theme: restore last choice. localStorage can throw (privacy modes), so guard it.
  let savedDark = false;
  try {
    savedDark = localStorage.getItem(THEME_KEY) === "dark";
  } catch (err) {
    /* storage unavailable – default to light */
  }
  setDarkTheme(savedDark);

  document.getElementById("theme-toggle").addEventListener("click", function () {
    const dark = !document.getElementById(THEME_LINK_ID);
    setDarkTheme(dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch (err) {
      /* storage unavailable – theme still changes for this visit */
    }
  });
}
