/**
 * PlayTruco Landing Page - Main Entry Point
 *
 * Arquitetura: Vite + Three.js + GSAP ScrollTrigger
 * Performance-first approach with graceful fallbacks.
 */

import { initLoader, updateLoaderProgress, hideLoader } from "./loader.js";
import { initHeader } from "./components/header.js";
import { initTheme } from "./components/theme.js";

// Lazy load heavy modules
let sceneModule = null;
let animationsModule = null;

// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────

const state = {
  isLoaded: false,
  is3DEnabled: true,
  prefersReducedMotion: false,
};

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────

async function init() {
  console.log("[PlayTruco] Initializing...");

  // Check for reduced motion preference
  state.prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Initialize loader UI
  initLoader();
  document.body.classList.add("is-loading");

  try {
    updateLoaderProgress(10, "Inicializando...");

    // Initialize header first (critical)
    initHeader();

    // Initialize theme system
    initTheme();

    // Try to load 3D scene (non-blocking)
    updateLoaderProgress(30, "Carregando cena 3D...");

    // Use hero visual as container, fallback to canvas-container
    const canvasContainer =
      document.querySelector(".hero__visual") ||
      document.getElementById("canvas-container");

    try {
      sceneModule = await import("./scene/index.js");
      await sceneModule.initScene({
        container: canvasContainer,
        reducedMotion: state.prefersReducedMotion,
        maxDpr: isMobile() ? 1.5 : 2,
        onProgress: (progress) => {
          updateLoaderProgress(30 + progress * 40, "Carregando modelos...");
        },
      });
      console.log("[PlayTruco] 3D Scene initialized");
    } catch (e) {
      console.warn("[PlayTruco] 3D failed to load, continuing without it:", e);
      state.is3DEnabled = false;
    }

    // Initialize animations
    updateLoaderProgress(80, "Configurando animações...");

    if (!state.prefersReducedMotion) {
      try {
        animationsModule = await import("./animations/index.js");
        animationsModule.initAnimations();
        console.log("[PlayTruco] Animations initialized");
      } catch (e) {
        console.warn("[PlayTruco] Animations failed:", e);
      }
    }

    // Complete
    updateLoaderProgress(100, "Pronto!");
    await delay(400);

    // Show content
    hideLoader();
    document.body.classList.remove("is-loading");
    state.isLoaded = true;

    // Setup visibility handling for performance
    setupVisibilityHandler();

    console.log("[PlayTruco] Ready!");
  } catch (error) {
    console.error("[PlayTruco] Critical error:", error);
    // Always show content even on error
    hideLoader();
    document.body.classList.remove("is-loading");
  }
}

// ─────────────────────────────────────────
// VISIBILITY HANDLING (Performance)
// ─────────────────────────────────────────

function setupVisibilityHandler() {
  document.addEventListener("visibilitychange", () => {
    window.dispatchEvent(
      new CustomEvent("app:visibility", {
        detail: { visible: !document.hidden },
      })
    );
  });
}

// ─────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────

function isMobile() {
  return window.innerWidth <= 768;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─────────────────────────────────────────
// START APPLICATION
// ─────────────────────────────────────────

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
