// ---------- Theme (light / dark) ----------
const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeToggle.querySelector("span").textContent = isDark ? "☀" : "☾";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

applyTheme(root.getAttribute("data-theme") || "light");

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("theme", next);
  } catch (e) {
    /* storage may be unavailable (private mode); theme still works */
  }
});

// ---------- Mobile menu ----------
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.getElementById("nav-menu");

function setMenu(open) {
  navMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMenu(!navMenu.classList.contains("is-open"));
});

// Close the menu after picking a link, or when pressing Escape
navMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  setMenu(false);
  closeDetails();
});

// ---------- Smooth scrolling (Lenis) ----------
// Skipped for visitors who asked the OS for reduced motion.
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (window.Lenis && !prefersReducedMotion) {
  const lenis = new Lenis();
  window.lenis = lenis; // lets the details popup pause smooth scrolling

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }

  requestAnimationFrame(raf);
}

// ---------- Project details popup ----------
const modal = document.getElementById("project-modal");
const modalBody = document.getElementById("modal-body");
const modalClose = modal.querySelector(".modal__close");
let lastTrigger = null;

function openDetails(templateId, trigger) {
  const template = document.getElementById(templateId);
  if (!template) return;

  modalBody.replaceChildren(template.content.cloneNode(true));
  modal.hidden = false;
  document.body.classList.add("modal-open");
  if (window.lenis) window.lenis.stop();

  lastTrigger = trigger;
  modalClose.focus();
}

function closeDetails() {
  if (modal.hidden) return;

  modal.hidden = true;
  modalBody.replaceChildren();
  document.body.classList.remove("modal-open");
  if (window.lenis) window.lenis.start();

  if (lastTrigger) lastTrigger.focus();
}

document.querySelectorAll("[data-details]").forEach((button) => {
  button.addEventListener("click", () => {
    openDetails(button.dataset.details, button);
  });
});

modalClose.addEventListener("click", closeDetails);

// Clicking the dark backdrop (outside the dialog) closes the popup
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeDetails();
});

// Keep Tab focus inside the popup while it is open
modal.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;

  const focusable = modal.querySelectorAll("button, a[href]");
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();
