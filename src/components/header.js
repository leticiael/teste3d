/**
 * Header Component
 * Handles header behavior: scroll hide/show, mobile menu, active states
 */

// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────

let header = null;
let mobileToggle = null;
let mobileMenu = null;
let lastScrollY = 0;
let isMenuOpen = false;
let scrollThreshold = 100;
let hideThreshold = 300;

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────

/**
 * Initialize header functionality
 */
export function initHeader() {
  header = document.querySelector(".header");
  mobileToggle = document.querySelector(".header__mobile-toggle");
  mobileMenu = document.querySelector(".header__menu");

  if (!header) return;

  // Setup scroll behavior
  setupScrollBehavior();

  // Setup mobile menu
  setupMobileMenu();

  // Setup smooth scroll for anchor links
  setupSmoothScroll();

  // Setup active link highlighting
  setupActiveLinkHighlight();
}

// ─────────────────────────────────────────
// SCROLL BEHAVIOR
// ─────────────────────────────────────────

function setupScrollBehavior() {
  let ticking = false;

  const handleScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateHeaderState();
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
}

function updateHeaderState() {
  const currentScrollY = window.scrollY;

  // Add scrolled state
  if (currentScrollY > scrollThreshold) {
    header.classList.add("is-scrolled");
  } else {
    header.classList.remove("is-scrolled");
  }

  // Hide/show on scroll direction
  if (currentScrollY > hideThreshold) {
    if (currentScrollY > lastScrollY && !isMenuOpen) {
      // Scrolling down - hide
      header.classList.add("is-hidden");
    } else {
      // Scrolling up - show
      header.classList.remove("is-hidden");
    }
  } else {
    header.classList.remove("is-hidden");
  }

  lastScrollY = currentScrollY;
}

// ─────────────────────────────────────────
// MOBILE MENU
// ─────────────────────────────────────────

function setupMobileMenu() {
  if (!mobileToggle || !mobileMenu) return;

  mobileToggle.addEventListener("click", toggleMobileMenu);

  // Close menu on link click
  const menuLinks = mobileMenu.querySelectorAll("a");
  menuLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  // Close menu on outside click
  document.addEventListener("click", (e) => {
    if (isMenuOpen && !header.contains(e.target)) {
      closeMobileMenu();
    }
  });

  // Close menu on escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isMenuOpen) {
      closeMobileMenu();
    }
  });
}

function toggleMobileMenu() {
  isMenuOpen = !isMenuOpen;
  mobileToggle.classList.toggle("is-active", isMenuOpen);
  mobileToggle.setAttribute("aria-expanded", isMenuOpen);
  mobileMenu.classList.toggle("is-open", isMenuOpen);

  // Prevent body scroll when menu is open
  document.body.style.overflow = isMenuOpen ? "hidden" : "";
}

function closeMobileMenu() {
  if (!isMenuOpen) return;

  isMenuOpen = false;
  mobileToggle.classList.remove("is-active");
  mobileToggle.setAttribute("aria-expanded", "false");
  mobileMenu.classList.remove("is-open");
  document.body.style.overflow = "";
}

// ─────────────────────────────────────────
// SMOOTH SCROLL
// ─────────────────────────────────────────

function setupSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      // Calculate offset for fixed header
      const headerHeight = header.offsetHeight;
      const targetPosition =
        target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });

      // Close mobile menu if open
      closeMobileMenu();
    });
  });
}

// ─────────────────────────────────────────
// ACTIVE LINK HIGHLIGHT
// ─────────────────────────────────────────

function setupActiveLinkHighlight() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".header__link");

  if (!sections.length || !navLinks.length) return;

  const observerOptions = {
    root: null,
    rootMargin: "-20% 0px -80% 0px",
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        setActiveLink(id);
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}

function setActiveLink(sectionId) {
  const navLinks = document.querySelectorAll(".header__link");

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === `#${sectionId}`) {
      link.classList.add("is-active");
    } else {
      link.classList.remove("is-active");
    }
  });
}

// ─────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────

export function showHeader() {
  header?.classList.remove("is-hidden");
}

export function hideHeader() {
  header?.classList.add("is-hidden");
}
