/**
 * Animations Module - GSAP ScrollTrigger Integration
 *
 * Creates premium "page swap" scroll effects.
 * Uses GSAP ScrollTrigger for smooth, performant scroll-based animations.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────
// MODULE STATE
// ─────────────────────────────────────────

let scrollTriggers = [];
let timelines = [];
let sceneModule = null;

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────

/**
 * Initialize all scroll animations
 */
export function initAnimations() {
  // Set GSAP defaults for premium feel
  gsap.defaults({
    ease: "power3.out",
    duration: 0.8,
  });

  // Try to get scene module for 3D sync (optional)
  try {
    import("../scene/index.js")
      .then((module) => {
        sceneModule = module;
      })
      .catch(() => {
        console.log("[Animations] Running without 3D");
      });
  } catch (e) {
    // Continue without 3D
  }

  // Initialize animations
  initHeroAnimations();
  initSectionTransitions();
  initElementAnimations();

  // Refresh ScrollTrigger after setup
  setTimeout(() => ScrollTrigger.refresh(), 100);
}

// ─────────────────────────────────────────
// HERO ANIMATIONS
// ─────────────────────────────────────────

function initHeroAnimations() {
  const hero = document.querySelector(".section--hero");
  if (!hero) return;

  // Hero content entrance animation
  const heroTl = gsap.timeline({
    defaults: { ease: "power3.out" },
  });

  heroTl
    .from(".hero__badge", {
      opacity: 0,
      y: 20,
      duration: 0.6,
    })
    .from(
      ".hero__title",
      {
        opacity: 0,
        y: 40,
        duration: 0.8,
      },
      "-=0.3"
    )
    .from(
      ".hero__description",
      {
        opacity: 0,
        y: 30,
        duration: 0.6,
      },
      "-=0.4"
    )
    .from(
      ".hero__actions .btn",
      {
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.5,
      },
      "-=0.3"
    )
    .from(
      ".hero__stats .hero__stat",
      {
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.5,
      },
      "-=0.2"
    )
    .from(
      ".hero__scroll-indicator",
      {
        opacity: 0,
        y: -20,
        duration: 0.6,
      },
      "-=0.2"
    );

  timelines.push(heroTl);

  // Hero exit animation on scroll
  const heroExitTrigger = ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "bottom top",
    scrub: 1,
    onUpdate: (self) => {
      const progress = self.progress;

      // Fade out hero content
      gsap.to(".hero__content", {
        opacity: 1 - progress,
        y: progress * -50,
        overwrite: "auto",
        duration: 0,
      });

      // Scale down scroll indicator
      gsap.to(".hero__scroll-indicator", {
        opacity: 1 - progress * 2,
        overwrite: "auto",
        duration: 0,
      });
    },
  });

  scrollTriggers.push(heroExitTrigger);
}

// ─────────────────────────────────────────
// SECTION TRANSITIONS (Page Swap Effect)
// ─────────────────────────────────────────

function initSectionTransitions() {
  // Setup each section's entrance/exit animations
  const sections = document.querySelectorAll(".section:not(.section--hero)");

  sections.forEach((section, index) => {
    const sectionId = section.id;

    // Section header animations
    const header = section.querySelector(".section__header");
    if (header) {
      const headerTrigger = ScrollTrigger.create({
        trigger: header,
        start: "top 80%",
        end: "top 30%",
        onEnter: () => {
          gsap.fromTo(
            header.querySelector(".section__badge"),
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5 }
          );
          gsap.fromTo(
            header.querySelector(".section__title"),
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.7, delay: 0.1 }
          );
          gsap.fromTo(
            header.querySelector(".section__subtitle"),
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.6, delay: 0.2 }
          );
        },
        once: true,
      });
      scrollTriggers.push(headerTrigger);
    }

    // Page swap effect - fade between sections
    const swapTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 90%",
      end: "top 10%",
      scrub: 0.5,
      onUpdate: (self) => {
        const progress = self.progress;

        // Entrance effect
        if (progress < 0.5) {
          const enterProgress = progress * 2;
          gsap.to(section, {
            opacity: enterProgress,
            y: (1 - enterProgress) * 60,
            overwrite: "auto",
            duration: 0,
          });
        } else {
          gsap.to(section, {
            opacity: 1,
            y: 0,
            overwrite: "auto",
            duration: 0,
          });
        }
      },
    });
    scrollTriggers.push(swapTrigger);
  });
}

// ─────────────────────────────────────────
// ELEMENT ANIMATIONS
// ─────────────────────────────────────────

function initElementAnimations() {
  // Steps animation
  const steps = document.querySelectorAll(".step");
  steps.forEach((step, index) => {
    const stepTrigger = ScrollTrigger.create({
      trigger: step,
      start: "top 75%",
      onEnter: () => {
        gsap.to(step, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: index * 0.15,
          ease: "power3.out",
          onComplete: () => step.classList.add("is-visible"),
        });
      },
      once: true,
    });
    scrollTriggers.push(stepTrigger);
  });

  // Features grid animation
  const features = document.querySelectorAll(".feature");
  features.forEach((feature, index) => {
    const featureTrigger = ScrollTrigger.create({
      trigger: feature,
      start: "top 80%",
      onEnter: () => {
        gsap.fromTo(
          feature,
          { opacity: 0, y: 40, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            delay: index * 0.1,
            ease: "power3.out",
          }
        );
      },
      once: true,
    });
    scrollTriggers.push(featureTrigger);
  });

  // Community list items
  const communityItems = document.querySelectorAll(".community__list li");
  communityItems.forEach((item, index) => {
    const itemTrigger = ScrollTrigger.create({
      trigger: item,
      start: "top 85%",
      onEnter: () => {
        gsap.fromTo(
          item,
          { opacity: 0, x: -30 },
          {
            opacity: 1,
            x: 0,
            duration: 0.5,
            delay: index * 0.1,
            ease: "power2.out",
          }
        );
      },
      once: true,
    });
    scrollTriggers.push(itemTrigger);
  });

  // CTA section animation
  const ctaSection = document.querySelector(".section--cta");
  if (ctaSection) {
    const ctaTrigger = ScrollTrigger.create({
      trigger: ctaSection,
      start: "top 60%",
      onEnter: () => {
        gsap.fromTo(
          ".cta__title",
          { opacity: 0, y: 50, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out" }
        );
        gsap.fromTo(
          ".cta__subtitle",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.2, ease: "power2.out" }
        );
        gsap.fromTo(
          ".cta__actions .btn",
          { opacity: 0, y: 20, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            delay: 0.4,
            ease: "back.out(1.5)",
          }
        );
        gsap.fromTo(
          ".cta__note",
          { opacity: 0 },
          { opacity: 1, duration: 0.4, delay: 0.6 }
        );
      },
      once: true,
    });
    scrollTriggers.push(ctaTrigger);
  }
}

// ─────────────────────────────────────────
// PARALLAX EFFECTS
// ─────────────────────────────────────────

function initParallaxEffects() {
  // Subtle parallax on visual elements
  const visualElements = document.querySelectorAll(
    ".hero__visual, .community__visual"
  );

  visualElements.forEach((el) => {
    const parallaxTrigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        const y = self.progress * 50 - 25; // -25 to 25
        gsap.to(el, {
          y: y,
          overwrite: "auto",
          duration: 0,
        });
      },
    });
    scrollTriggers.push(parallaxTrigger);
  });
}

// ─────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────

/**
 * Refresh all scroll triggers (call after layout changes)
 */
export function refreshAnimations() {
  ScrollTrigger.refresh();
}

/**
 * Pause all animations
 */
export function pauseAnimations() {
  timelines.forEach((tl) => tl.pause());
  ScrollTrigger.getAll().forEach((st) => st.disable());
}

/**
 * Resume all animations
 */
export function resumeAnimations() {
  timelines.forEach((tl) => tl.resume());
  ScrollTrigger.getAll().forEach((st) => st.enable());
}

// ─────────────────────────────────────────
// CLEANUP
// ─────────────────────────────────────────

/**
 * Destroy all animations and clean up
 */
export function destroyAnimations() {
  // Kill all timelines
  timelines.forEach((tl) => tl.kill());
  timelines = [];

  // Kill all scroll triggers
  scrollTriggers.forEach((st) => st.kill());
  scrollTriggers = [];

  // Clear GSAP
  ScrollTrigger.getAll().forEach((st) => st.kill());
  gsap.killTweensOf("*");
}
