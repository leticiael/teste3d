/**
 * Loader Module
 * Handles loading screen UI and progress updates
 */

let loaderEl = null;
let loaderBar = null;
let loaderText = null;

/**
 * Initialize the loader UI references
 */
export function initLoader() {
  loaderEl = document.getElementById("loader");
  loaderBar = document.getElementById("loader-bar");
  loaderText = loaderEl?.querySelector(".loader__text");

  if (!loaderEl) {
    console.warn("Loader element not found");
    return;
  }

  // Ensure loader is visible
  loaderEl.classList.remove("is-hidden");
  loaderEl.setAttribute("aria-busy", "true");
}

/**
 * Update the loader progress bar and text
 * @param {number} progress - Progress value from 0 to 100
 * @param {string} [text] - Optional status text
 */
export function updateLoaderProgress(progress, text) {
  if (loaderBar) {
    loaderBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }

  if (loaderText && text) {
    loaderText.textContent = text;
  }
}

/**
 * Hide the loader with animation
 * @returns {Promise} Resolves when animation is complete
 */
export function hideLoader() {
  return new Promise((resolve) => {
    if (!loaderEl) {
      resolve();
      return;
    }

    loaderEl.setAttribute("aria-busy", "false");
    loaderEl.classList.add("is-hidden");

    // Wait for transition to complete
    const handleTransitionEnd = () => {
      loaderEl.removeEventListener("transitionend", handleTransitionEnd);
      resolve();
    };

    loaderEl.addEventListener("transitionend", handleTransitionEnd);

    // Fallback timeout in case transition doesn't fire
    setTimeout(resolve, 600);
  });
}

/**
 * Show the loader (for re-loading scenarios)
 */
export function showLoader() {
  if (loaderEl) {
    loaderEl.classList.remove("is-hidden");
    loaderEl.setAttribute("aria-busy", "true");
    updateLoaderProgress(0, "Carregando...");
  }
}
