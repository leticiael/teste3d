/**
 * Theme Toggle Component
 * Handles dark/light mode switching with system preference detection
 */

// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────

const THEME_KEY = "playtruco-theme";
let themeToggle = null;
let currentTheme = null;

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────

/**
 * Initialize theme functionality
 */
export function initTheme() {
  themeToggle = document.getElementById("theme-toggle");

  // Get initial theme
  currentTheme = getSavedTheme() || getSystemTheme();

  // Apply initial theme (only if explicitly set)
  if (getSavedTheme()) {
    applyTheme(currentTheme);
  }

  // Setup toggle button
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // Listen for system theme changes
  setupSystemThemeListener();

  console.log("[Theme] Initialized:", currentTheme || "system");
}

// ─────────────────────────────────────────
// THEME MANAGEMENT
// ─────────────────────────────────────────

/**
 * Get saved theme from localStorage
 */
function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

/**
 * Get system preferred theme
 */
function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Save theme to localStorage
 */
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // localStorage not available
  }
}

/**
 * Apply theme to document
 */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  currentTheme = theme;

  // Update meta theme-color for mobile browsers
  updateMetaThemeColor(theme);
}

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  saveTheme(newTheme);

  // Add a nice animation to the toggle
  if (themeToggle) {
    themeToggle.style.transform = "scale(0.9)";
    setTimeout(() => {
      themeToggle.style.transform = "";
    }, 150);
  }

  // Dispatch event for other components
  window.dispatchEvent(
    new CustomEvent("theme:change", {
      detail: { theme: newTheme },
    })
  );

  console.log("[Theme] Switched to:", newTheme);
}

/**
 * Update meta theme-color for mobile browsers
 */
function updateMetaThemeColor(theme) {
  let metaThemeColor = document.querySelector('meta[name="theme-color"]');

  if (!metaThemeColor) {
    metaThemeColor = document.createElement("meta");
    metaThemeColor.name = "theme-color";
    document.head.appendChild(metaThemeColor);
  }

  metaThemeColor.content = theme === "dark" ? "#1a1d21" : "#ffffff";
}

/**
 * Listen for system theme changes
 */
function setupSystemThemeListener() {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  mediaQuery.addEventListener("change", (e) => {
    // Only auto-switch if user hasn't set a preference
    if (!getSavedTheme()) {
      currentTheme = e.matches ? "dark" : "light";
      console.log("[Theme] System preference changed to:", currentTheme);
    }
  });
}

// ─────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────

/**
 * Get current theme
 */
export function getCurrentTheme() {
  return currentTheme || getSystemTheme();
}

/**
 * Set theme programmatically
 */
export function setTheme(theme) {
  if (theme === "light" || theme === "dark") {
    applyTheme(theme);
    saveTheme(theme);
  }
}

/**
 * Reset to system preference
 */
export function resetToSystemTheme() {
  try {
    localStorage.removeItem(THEME_KEY);
  } catch {
    // localStorage not available
  }
  document.documentElement.removeAttribute("data-theme");
  currentTheme = getSystemTheme();
}
