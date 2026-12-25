/*
 * Loaded as a classic (blocking) script in <head> so the saved theme is applied
 * before the first paint, avoiding a flash of the wrong colours.
 * Deliberately has no imports/exports.
 */
(() => {
  try {
    const saved = localStorage.getItem("cs50notes:theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {
    /* ignore */
  }
})();
