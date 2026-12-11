(() => {
  "use strict";

  const STORAGE_KEY_FOOTER = "hv_vinueza_footer_note_v1";
  const DEFAULT_FOOTER_NOTE = "Hoja de vida · Ventanas, Los Ríos, Ecuador.";

  /* 1. Año actual en el pie de página */
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Menú móvil accesible */
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("navegacion-principal");

  if (navToggle && navMenu) {
    const setNavState = (open) => {
      navMenu.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute(
        "aria-label",
        open ? "Cerrar menú de navegación" : "Abrir menú de navegación"
      );
      const icon = navToggle.querySelector("i");
      if (icon) {
        icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
      }
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavState(!isOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavState(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNavState(false);
        navToggle.focus();
      }
    });
  }

  /* 3. Slider principal (21:9) */
  const track = document.querySelector("[data-slider-track]");
  const slides = track ? Array.from(track.querySelectorAll("[data-slide]")) : [];
  const prevBtn = document.querySelector("[data-slider-prev]");
  const nextBtn = document.querySelector("[data-slider-next]");
  const dotsContainer = document.querySelector("[data-slider-dots]");

  if (track && slides.length > 0) {
    let currentIndex = 0;

    const goToSlide = (index) => {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;

      if (dotsContainer) {
        Array.from(dotsContainer.children).forEach((dot, idx) => {
          const active = idx === currentIndex;
          dot.classList.toggle("slider-dot--active", active);
          dot.setAttribute("aria-selected", String(active));
        });
      }
    };

    if (dotsContainer) {
      dotsContainer.setAttribute("role", "tablist");
      slides.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider-dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Ir a diapositiva ${idx + 1}`);
        dot.setAttribute("aria-selected", String(idx === 0));
        if (idx === 0) dot.classList.add("slider-dot--active");
        dot.addEventListener("click", () => goToSlide(idx));
        dotsContainer.appendChild(dot);
      });
    }

    prevBtn?.addEventListener("click", () => goToSlide(currentIndex - 1));
    nextBtn?.addEventListener("click", () => goToSlide(currentIndex + 1));
  }

  /* 4. Animaciones al hacer scroll (IntersectionObserver ligero) */
  const animatedEls = document.querySelectorAll(".reveal-on-scroll");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    animatedEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    animatedEls.forEach((el) => observer.observe(el));
  }

  /* 5. Gestión interactiva del pie de página */
  const footerNoteEl = document.querySelector("[data-footer-note]");
  const footerToggleBtn = document.querySelector("[data-footer-toggle]");
  const footerPanel = document.querySelector("[data-footer-panel]");
  const footerInput = document.getElementById("footer-custom-input");
  const footerSaveBtn = document.querySelector("[data-footer-save]");
  const footerResetBtn = document.querySelector("[data-footer-reset]");
  const footerStatusEl = document.querySelector("[data-footer-status]");

  const savedNote = localStorage.getItem(STORAGE_KEY_FOOTER);
  if (footerNoteEl && savedNote) {
    footerNoteEl.textContent = savedNote;
  }

  if (footerToggleBtn && footerPanel) {
    footerToggleBtn.addEventListener("click", () => {
      const expanded = footerToggleBtn.getAttribute("aria-expanded") === "true";
      const nextState = !expanded;
      footerToggleBtn.setAttribute("aria-expanded", String(nextState));
      footerPanel.hidden = !nextState;
      if (nextState && footerInput) {
        footerInput.value = footerNoteEl?.textContent.trim() || "";
        footerInput.focus();
      }
    });
  }

  footerSaveBtn?.addEventListener("click", () => {
    if (!footerInput || !footerNoteEl) return;
    const cleanText = footerInput.value.trim();
    if (!cleanText) {
      if (footerStatusEl) footerStatusEl.textContent = "Escribe un texto antes de guardar.";
      return;
    }
    footerNoteEl.textContent = cleanText;
    localStorage.setItem(STORAGE_KEY_FOOTER, cleanText);
    if (footerStatusEl) footerStatusEl.textContent = "Pie de página actualizado.";
  });

  footerResetBtn?.addEventListener("click", () => {
    if (!footerNoteEl) return;
    footerNoteEl.textContent = DEFAULT_FOOTER_NOTE;
    localStorage.removeItem(STORAGE_KEY_FOOTER);
    if (footerInput) footerInput.value = DEFAULT_FOOTER_NOTE;
    if (footerStatusEl) footerStatusEl.textContent = "Texto restablecido.";
  });
})();
