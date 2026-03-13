/**
 * Portfolio Module
 * Encapsulates all functionality for the portfolio website.
 */
const Portfolio = (() => {
  // --- Data & State ---
  const getTranslations = () => window.translations || {};
  const nodes = {};
  let currentLang = localStorage.getItem("lang") || "en";

  const projectData = {
    ecorota: {
      github: "https://github.com/SamuelLopess03/EcoRota-PI_IV",
      prefix: "ecorota",
    },
  };

  /**
   * Caches all necessary DOM elements.
   * Called during initialization when the DOM is guaranteed to be ready.
   */
  const cacheNodes = () => {
    try {
      nodes.html = document.documentElement;
      nodes.themeToggle = document.getElementById("theme-toggle");
      nodes.themeIcon = document.getElementById("theme-icon");
      nodes.langToggle = document.getElementById("lang-toggle");
      nodes.currentLangSpan = document.getElementById("current-lang");
      nodes.langMenu = document.getElementById("lang-menu");
      nodes.langArrow = document.getElementById("lang-arrow");
      nodes.langOptions = document.querySelectorAll(".nav-lang-item"); // Fixed selector
      nodes.socialToggle = document.getElementById("social-menu-toggle");
      nodes.socialMenu = document.getElementById("social-menu");
      nodes.socialChevron = document.getElementById("social-chevron");
      nodes.contactForm = document.getElementById("contact-form");
      nodes.formStatus = document.getElementById("form-status");
      nodes.statusMessage = document.getElementById("status-message");
      nodes.submitBtn = document.getElementById("submit-btn");
      nodes.projectModal = document.getElementById("project-modal");
      nodes.modalTitle = document.getElementById("modal-title");
      nodes.modalDesc = document.getElementById("modal-description");
      nodes.modalGithub = document.getElementById("modal-github");
      nodes.modalFeatures = document.getElementById("modal-features");
      nodes.modalFrontendStack = document.getElementById("modal-frontend-stack");
      nodes.modalBackendStack = document.getElementById("modal-backend-stack");
      nodes.modalClose = document.getElementById("modal-close");
      nodes.modalBackdrop = document.getElementById("modal-backdrop");
      nodes.lightbox = document.getElementById("lightbox");
      nodes.lightboxImg = document.getElementById("lightbox-img");
      nodes.navLinks = document.querySelectorAll("nav a");
      nodes.sections = document.querySelectorAll(".app-section");
      nodes.ecorotaCard = document.getElementById("project-card-ecorota");
      nodes.galleryImages = document.querySelectorAll(".grid img, .modal-gallery img");
    } catch (e) {
      console.error("Error caching nodes:", e);
    }
  };

  // --- Theme Logic ---
  const applyTheme = (isDark) => {
    if (!nodes.html) return;
    nodes.html.classList.toggle("dark", isDark);
    if (nodes.themeIcon) {
      nodes.themeIcon.className = isDark
        ? "fas fa-sun nav-theme-icon"
        : "fas fa-moon nav-theme-icon";
    }
  };

  const initTheme = () => {
    try {
      const storedTheme = localStorage.getItem("theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const isDark = storedTheme ? storedTheme === "dark" : prefersDark;
      applyTheme(isDark);

      nodes.themeToggle?.addEventListener("click", (e) => {
        e.preventDefault();
        const isNowDark = !nodes.html.classList.contains("dark");
        localStorage.setItem("theme", isNowDark ? "dark" : "light");
        applyTheme(isNowDark);
      });
    } catch (e) {
      console.warn("Theme initialization issue (likely localStorage):", e);
    }
  };

  // --- Language Logic ---
  const updateLanguage = (lang) => {
    const translations = getTranslations();
    const trans = translations[lang];
    if (!trans) return;

    currentLang = lang;
    localStorage.setItem("lang", lang);
    if (nodes.currentLangSpan) nodes.currentLangSpan.textContent = lang.toUpperCase();

    // Content updates
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = trans[key];
      if (val) {
        if (typeof val === "string" && (key.includes("desc") || key.includes("intro") || key.includes("long_desc"))) {
          el.innerHTML = val;
        } else if (typeof val === "string") {
          el.textContent = val;
        }
      }
    });

    // Placeholder updates
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const key = el.getAttribute("data-i18n-ph");
      if (trans[key]) el.placeholder = trans[key];
    });

    // Update Project Modal if active
    if (nodes.projectModal?.classList.contains("active")) {
      openProjectModal("ecorota");
    }
  };

  const initLanguage = () => {
    nodes.langToggle?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (nodes.langMenu) {
        const isOpened = nodes.langMenu.classList.toggle("dropdown-open");
        if (nodes.langArrow) nodes.langArrow.style.transform = isOpened ? "rotate(180deg)" : "rotate(0deg)";
      }
    });

    nodes.langOptions?.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const langCode = btn.getAttribute("data-lang-opt");
        if (langCode) {
          updateLanguage(langCode);
          nodes.langMenu?.classList.remove("dropdown-open");
          if (nodes.langArrow) nodes.langArrow.style.transform = "rotate(0deg)";
        }
      });
    });

    document.addEventListener("click", (e) => {
      if (!nodes.langToggle?.contains(e.target) && !nodes.langMenu?.contains(e.target)) {
        nodes.langMenu?.classList.remove("dropdown-open");
        if (nodes.langArrow) nodes.langArrow.style.transform = "rotate(0deg)";
      }
    });

    updateLanguage(currentLang);
  };

  // --- Navigation & View Switching ---
  const switchView = (targetId, updateHash = true) => {
    const targetSection = document.querySelector(targetId);
    if (!targetSection) return;

    nodes.sections?.forEach((sec) => {
      sec.classList.remove("section-active");
      sec.classList.add("section-hidden");
    });

    targetSection.classList.remove("section-hidden");
    targetSection.classList.add("section-active");

    if (updateHash) {
      try {
        history.pushState(null, null, targetId);
      } catch (e) {
        console.warn("History API failed (likely file:// protocol):", e);
      }
    }

    nodes.navLinks?.forEach((link) => {
      link.classList.toggle("nav-item-active", link.getAttribute("href") === targetId);
    });
  };

  const initNavigation = () => {
    // Dock animations
    nodes.navLinks?.forEach((item, index) => {
      item.style.opacity = "0";
      item.style.transform = "translateY(10px)";
      setTimeout(() => {
        item.style.transition = "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
        item.style.opacity = "1";
        item.style.transform = "translateY(0)";
      }, 800 + index * 100);
    });

    // Click handlers
    nodes.navLinks?.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = link.getAttribute("href");
        if (document.querySelector(targetId)?.classList.contains("app-section")) {
          switchView(targetId);
        }
      });
    });

    window.addEventListener("popstate", () => {
      switchView(window.location.hash || "#home", false);
    });

    switchView(window.location.hash || "#home", false);
  };

  // --- Scroll Animations ---
  const initScrollAnimations = () => {
    try {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("opacity-0", "translate-y-8");
              entry.target.classList.add("opacity-100", "translate-y-0");
            }
          });
        },
        { threshold: 0.1 }
      );

      document.querySelectorAll(".animate-on-scroll").forEach((el) => observer.observe(el));
    } catch (e) {
      console.warn("IntersectionObserver not supported or failed:", e);
    }
  };

  // --- Social Menu Logic ---
  const initSocialMenu = () => {
    if (!nodes.socialToggle || !nodes.socialMenu) return;

    const toggleSocial = (forceClose = false) => {
      if (window.innerWidth >= 1024 && !forceClose) return;
      const isExpanded = forceClose ? true : nodes.socialToggle.getAttribute("aria-expanded") === "true";
      
      nodes.socialMenu.classList.toggle("dropdown-open", !isExpanded);
      nodes.socialToggle.setAttribute("aria-expanded", !isExpanded);
      if (nodes.socialChevron) nodes.socialChevron.style.transform = !isExpanded ? "rotate(180deg)" : "rotate(0deg)";
    };

    nodes.socialToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSocial();
    });

    document.addEventListener("click", (e) => {
      if (!nodes.socialMenu.contains(e.target) && !nodes.socialToggle.contains(e.target)) {
        if (nodes.socialToggle.getAttribute("aria-expanded") === "true") toggleSocial(true);
      }
    });
  };

  // --- Contact Form ---
  const initContactForm = () => {
    nodes.contactForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const translations = getTranslations();
      const t = translations[currentLang] || {};

      if (nodes.formStatus) {
        nodes.formStatus.classList.remove("hidden", "bg-green-500/20", "text-green-500", "bg-red-500/20", "text-red-500");
        nodes.formStatus.classList.add("block", "bg-accent/10", "text-accent");
      }
      if (nodes.statusMessage) nodes.statusMessage.textContent = t.form_sending || "...";
      if (nodes.submitBtn) {
        nodes.submitBtn.disabled = true;
        nodes.submitBtn.style.opacity = "0.7";
      }

      try {
        const formData = new FormData(nodes.contactForm);
        const response = await fetch(nodes.contactForm.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(Object.fromEntries(formData.entries())),
        });

        if (response.ok) {
          nodes.formStatus?.classList.replace("bg-accent/10", "bg-green-500/20");
          nodes.formStatus?.classList.replace("text-accent", "text-green-500");
          if (nodes.statusMessage) nodes.statusMessage.textContent = t.form_success || "Sent!";
          nodes.contactForm.reset();
        } else {
          throw new Error();
        }
      } catch {
        nodes.formStatus?.classList.remove("bg-accent/10", "text-accent");
        nodes.formStatus?.classList.add("bg-red-500/20", "text-red-500");
        if (nodes.statusMessage) nodes.statusMessage.textContent = t.form_error || "Error!";
      } finally {
        if (nodes.submitBtn) {
          nodes.submitBtn.disabled = false;
          nodes.submitBtn.style.opacity = "1";
        }
        setTimeout(() => nodes.formStatus?.classList.add("hidden"), 5000);
      }
    });
  };

  // --- Modal & Lightbox ---
  const openProjectModal = (projectId) => {
    const data = projectData[projectId];
    const translations = getTranslations();
    const t = translations[currentLang] || {};
    if (!data || !nodes.projectModal) return;

    if (nodes.modalTitle) nodes.modalTitle.textContent = t[`${data.prefix}_title`] || "Project";
    if (nodes.modalDesc) nodes.modalDesc.innerHTML = t[`${data.prefix}_long_desc`] || "";
    if (nodes.modalGithub) nodes.modalGithub.href = data.github;

    if (nodes.modalFeatures) {
      nodes.modalFeatures.innerHTML = "";
      (t[`${data.prefix}_features`] || []).forEach((feat) => {
        const li = document.createElement("li");
        li.className = "modal-feature-item";
        li.innerHTML = `<i class="${feat.icon} text-accent"></i><span>${feat.text}</span>`;
        nodes.modalFeatures.appendChild(li);
      });
    }

    const renderStack = (el, items) => {
      if (!el) return;
      el.innerHTML = "";
      (items || []).forEach((tech) => {
        const span = document.createElement("span");
        span.className = "modal-stack-tag";
        span.textContent = tech;
        el.appendChild(span);
      });
    };

    renderStack(nodes.modalFrontendStack, t[`${data.prefix}_frontend`]);
    renderStack(nodes.modalBackendStack, t[`${data.prefix}_backend`]);

    nodes.projectModal.classList.add("active");
    updateBodyScroll();
  };

  const openLightbox = (src) => {
    if (!nodes.lightbox || !nodes.lightboxImg) return;
    nodes.lightboxImg.src = src;
    nodes.lightbox.classList.add("active");
    updateBodyScroll();
  };

  const updateBodyScroll = () => {
    const isModalActive = nodes.projectModal?.classList.contains("active");
    const isLightboxActive = nodes.lightbox?.classList.contains("active");
    document.body.style.overflow = (isModalActive || isLightboxActive) ? "hidden" : "";
  };

  const closeProjectModal = () => {
    nodes.projectModal?.classList.remove("active");
    updateBodyScroll();
  };

  const closeLightbox = () => {
    nodes.lightbox?.classList.remove("active");
    updateBodyScroll();
  };

  const initModals = () => {
    if (nodes.modalClose) nodes.modalClose.onclick = closeProjectModal;
    if (nodes.modalBackdrop) nodes.modalBackdrop.onclick = closeProjectModal;
    
    nodes.ecorotaCard?.addEventListener("click", (e) => {
      if (!e.target.closest("a")) openProjectModal("ecorota");
    });

    nodes.galleryImages?.forEach((img) => {
      img.classList.add("cursor-zoom-in", "hover:opacity-90", "transition-opacity");
      img.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightbox(img.src);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (nodes.lightbox?.classList.contains("active")) {
          closeLightbox();
        } else if (nodes.projectModal?.classList.contains("active")) {
          closeProjectModal();
        }
      }
    });
  };

  const init = () => {
    console.log("Portfolio initialization started...");
    try {
      cacheNodes();
      initTheme();
      initLanguage();
      initNavigation();
      initScrollAnimations();
      initSocialMenu();
      initContactForm();
      initModals();
      console.log("Portfolio initialization complete.");
    } catch (err) {
      console.error("CRITICAL: Portfolio initialization failed:", err);
    }
  };

  // --- Public API ---
  return {
    init,
    openProjectModal,
    openLightbox,
    closeProjectModal,
    closeLightbox,
  };
})();

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", Portfolio.init);
} else {
  Portfolio.init();
}

// Global exports for any legacy inline event handlers
window.openProjectModal = Portfolio.openProjectModal;
window.closeProjectModal = Portfolio.closeProjectModal;
window.openLightbox = Portfolio.openLightbox;
window.closeLightbox = Portfolio.closeLightbox;
window.closeModals = () => {
  Portfolio.closeProjectModal();
  Portfolio.closeLightbox();
};
