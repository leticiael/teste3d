/**
 * Responsive Utility
 * Vanilla JS hook-like pattern for responsive detection
 */

// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────

const state = {
  isDesktop: false,
  isMobile: false,
  isTablet: false,
  isScreenSmallHeight: false,
  isScreenSmallWidth: false,
  is4K: false,
  width: 0,
  height: 0,
};

const listeners = new Set();

// ─────────────────────────────────────────
// BREAKPOINTS
// ─────────────────────────────────────────

const BREAKPOINTS = {
  mobile: 525,
  tablet: 768,
  desktop: 1024,
  smallWidth: 360,
  smallHeight: 750,
  ultra4K: 2560,
  ultra4KHeight: 1440,
};

// ─────────────────────────────────────────
// UPDATE LOGIC
// ─────────────────────────────────────────

function updateSizes() {
  if (typeof window === "undefined") return;

  const width = window.innerWidth;
  const height = window.innerHeight;

  const newState = {
    width,
    height,
    isMobile: width <= BREAKPOINTS.mobile,
    isTablet: width > BREAKPOINTS.mobile && width <= BREAKPOINTS.desktop,
    isDesktop: width > BREAKPOINTS.desktop,
    isScreenSmallWidth: width < BREAKPOINTS.smallWidth,
    isScreenSmallHeight: height <= BREAKPOINTS.smallHeight,
    is4K: width >= BREAKPOINTS.ultra4K || height >= BREAKPOINTS.ultra4KHeight,
  };

  // Check if anything changed
  const hasChanges = Object.keys(newState).some(
    (key) => state[key] !== newState[key]
  );

  if (hasChanges) {
    Object.assign(state, newState);
    notifyListeners();
  }
}

function notifyListeners() {
  listeners.forEach((callback) => {
    try {
      callback({ ...state });
    } catch (e) {
      console.error("[Responsive] Listener error:", e);
    }
  });
}

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────

let initialized = false;

function init() {
  if (initialized || typeof window === "undefined") return;

  updateSizes();

  // Debounced resize handler for performance
  let resizeTimeout;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateSizes, 100);
    },
    { passive: true }
  );

  // Also listen to orientation change on mobile
  window.addEventListener(
    "orientationchange",
    () => {
      setTimeout(updateSizes, 100);
    },
    { passive: true }
  );

  initialized = true;
  console.log("[Responsive] Initialized:", state);
}

// Auto-init when DOM is ready
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}

// ─────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────

/**
 * Get current responsive state
 * @returns {Object} Current responsive state
 */
export function getResponsive() {
  if (!initialized) init();
  return { ...state };
}

/**
 * Subscribe to responsive changes
 * @param {Function} callback - Called when responsive state changes
 * @returns {Function} Unsubscribe function
 */
export function onResponsiveChange(callback) {
  if (!initialized) init();
  listeners.add(callback);

  // Immediately call with current state
  callback({ ...state });

  // Return unsubscribe function
  return () => listeners.delete(callback);
}

/**
 * Check if current device is mobile
 */
export function isMobile() {
  if (!initialized) init();
  return state.isMobile;
}

/**
 * Check if current device is desktop
 */
export function isDesktop() {
  if (!initialized) init();
  return state.isDesktop;
}

/**
 * Check if current device is tablet
 */
export function isTablet() {
  if (!initialized) init();
  return state.isTablet;
}

/**
 * Check if screen is 4K
 */
export function is4K() {
  if (!initialized) init();
  return state.is4K;
}

/**
 * Get scale factor based on device
 * @param {Object} options - Scale options for different devices
 * @returns {number} Scale factor
 */
export function getScaleFactor(options = {}) {
  if (!initialized) init();

  const defaults = {
    mobile: 1.2,
    mobileSmall: 1.0,
    tablet: 1.1,
    desktop: 1.0,
    desktop4K: 1.3,
  };

  const scales = { ...defaults, ...options };

  if (state.is4K) return scales.desktop4K;
  if (state.isScreenSmallWidth) return scales.mobileSmall;
  if (state.isMobile) return scales.mobile;
  if (state.isTablet) return scales.tablet;
  return scales.desktop;
}

/**
 * Get camera distance based on device
 * @param {Object} options - Distance options for different devices
 * @returns {number} Camera distance
 */
export function getCameraDistance(options = {}) {
  if (!initialized) init();

  const defaults = {
    mobile: 5,
    mobileSmall: 5.5,
    tablet: 6,
    desktop: 7,
    desktop4K: 8,
  };

  const distances = { ...defaults, ...options };

  if (state.is4K) return distances.desktop4K;
  if (state.isScreenSmallWidth) return distances.mobileSmall;
  if (state.isMobile) return distances.mobile;
  if (state.isTablet) return distances.tablet;
  return distances.desktop;
}

// Default export with all methods
export default {
  getResponsive,
  onResponsiveChange,
  isMobile,
  isDesktop,
  isTablet,
  is4K,
  getScaleFactor,
  getCameraDistance,
  BREAKPOINTS,
};
