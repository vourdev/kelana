/**
 * Kelana — shared site script (index.html + destination.html).
 *
 * Modules:
 *  1. Mobile navigation menu
 *  2. Navbar scroll state
 *  3. Drag-to-scroll filter chips
 *  4. FAQ accordion
 *  5. Places filter + search, with "View More"
 *  6. Popular "Show More / Show Less"
 *  7. Hero booking form
 *  8. Newsletter form
 */
document.addEventListener("DOMContentLoaded", () => {
  /* ======== 1. MOBILE NAV MENU ======== */
  const hamburger = document.querySelector(".hamburger");
  const mobileMenu = document.querySelector(".nav-menu-mobile");
  const closeMenuBtn = document.querySelector(".close-menu-icon");
  const backdrop = document.querySelector(".nav-backdrop");

  if (hamburger && mobileMenu && closeMenuBtn) {
    const openMenu = () => {
      mobileMenu.classList.add("active");
      hamburger.setAttribute("aria-expanded", "true");
      document.body.classList.add("menu-open");
      if (backdrop) {
        backdrop.hidden = false;
        requestAnimationFrame(() => backdrop.classList.add("visible"));
      }
      closeMenuBtn.focus();
    };

    const closeMenu = ({ restoreFocus = true } = {}) => {
      if (!mobileMenu.classList.contains("active")) return;
      mobileMenu.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      if (backdrop) {
        backdrop.classList.remove("visible");
        backdrop.hidden = true;
      }
      if (restoreFocus) hamburger.focus();
    };

    hamburger.addEventListener("click", openMenu);
    closeMenuBtn.addEventListener("click", () => closeMenu());
    backdrop?.addEventListener("click", () => closeMenu());

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu({ restoreFocus: false }));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    // Close the sheet if the viewport grows past the mobile breakpoint.
    window.matchMedia("(min-width: 993px)").addEventListener("change", (event) => {
      if (event.matches) closeMenu({ restoreFocus: false });
    });
  }

  /* ======== 2. NAVBAR SCROLL STATE ======== */
  const navbar = document.querySelector(".navbar");
  const heroSection = document.querySelector(".hero-section");

  // Only the home page has a transparent navbar over the hero video.
  if (navbar && heroSection) {
    let ticking = false;
    const updateNavbar = () => {
      navbar.classList.toggle("navbar-scrolled", window.scrollY > 50);
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateNavbar);
        }
      },
      { passive: true }
    );
    updateNavbar();
  }

  // Respect reduced-motion preferences for the hero video.
  const heroVideo = document.querySelector(".hero-video");
  if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroVideo.removeAttribute("autoplay");
    heroVideo.pause();
  }

  /* ======== 3. FILTER CHIPS DRAG SCROLL ======== */
  const slider = document.querySelector(".filter-buttons-wrapper");

  if (slider) {
    let isDown = false;
    let hasDragged = false;
    let startX = 0;
    let startScroll = 0;

    const updateOverflow = () => {
      slider.classList.toggle("is-overflowing", slider.scrollWidth > slider.clientWidth + 1);
    };
    updateOverflow();
    new ResizeObserver(updateOverflow).observe(slider);

    slider.addEventListener("mousedown", (event) => {
      isDown = true;
      hasDragged = false;
      startX = event.pageX;
      startScroll = slider.scrollLeft;
    });

    const endDrag = () => {
      isDown = false;
      slider.classList.remove("active-drag");
    };
    slider.addEventListener("mouseleave", endDrag);
    slider.addEventListener("mouseup", endDrag);

    slider.addEventListener("mousemove", (event) => {
      if (!isDown) return;
      const distance = event.pageX - startX;
      if (Math.abs(distance) > 4) {
        hasDragged = true;
        slider.classList.add("active-drag");
      }
      if (!hasDragged) return;
      event.preventDefault();
      slider.scrollLeft = startScroll - distance * 1.5;
    });

    // A drag should not also count as a click on the chip under the cursor.
    slider.addEventListener(
      "click",
      (event) => {
        if (hasDragged) {
          event.stopPropagation();
          event.preventDefault();
          hasDragged = false;
        }
      },
      true
    );
  }

  /* ======== 4. FAQ ACCORDION (one item open at a time) ======== */
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    if (!question) return;

    question.addEventListener("click", () => {
      const willOpen = !item.classList.contains("active");

      faqItems.forEach((other) => {
        other.classList.remove("active");
        other.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
      });

      if (willOpen) {
        item.classList.add("active");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ======== 5. PLACES FILTER, SEARCH & VIEW MORE ======== */
  const filterContainer = document.querySelector(".filter-buttons");
  const placesGrid = document.querySelector(".places-grid");
  const placeCards = placesGrid ? [...placesGrid.querySelectorAll(".place-card")] : [];
  const searchForm = document.querySelector(".places-search");
  const searchInput = searchForm?.querySelector("input");
  const noResults = document.getElementById("no-results-message");
  const viewMoreWrap = document.querySelector(".places-view-more");
  const viewMoreBtn = document.getElementById("view-more-btn");
  const COLLAPSED_LIMIT = 6;

  let filterPlaces = () => {};

  if (filterContainer && placeCards.length && searchInput) {
    filterPlaces = () => {
      const activeBtn = filterContainer.querySelector(".filter-btn.active");
      const filterValue = activeBtn ? activeBtn.dataset.filter : "all";
      const term = searchInput.value.toLowerCase().trim();
      const collapsed = placesGrid.classList.contains("collapsed");
      let visible = 0;

      placeCards.forEach((card) => {
        const title = card.querySelector("h3")?.textContent.toLowerCase() || "";
        const country = card.querySelector("span:not(.card-arrow)")?.textContent.toLowerCase() || "";
        const matchesFilter = filterValue === "all" || filterValue === card.dataset.category;
        const matchesSearch = term === "" || `${title} ${country}`.includes(term);

        if (matchesFilter && matchesSearch) {
          visible += 1;
          card.classList.remove("place-card-hidden");
          card.classList.toggle("is-over-limit", collapsed && visible > COLLAPSED_LIMIT);
          // Restart the entrance animation.
          card.classList.remove("animate-in");
          void card.offsetWidth;
          card.classList.add("animate-in");
        } else {
          card.classList.add("place-card-hidden");
          card.classList.remove("animate-in", "is-over-limit");
        }
      });

      if (noResults) noResults.hidden = visible > 0;
      if (viewMoreWrap) viewMoreWrap.hidden = !(collapsed && visible > COLLAPSED_LIMIT);
    };

    filterContainer.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-btn");
      if (!button) return;

      filterContainer.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.toggle("active", btn === button);
        btn.setAttribute("aria-pressed", String(btn === button));
      });
      filterPlaces();
    });

    searchInput.addEventListener("input", filterPlaces);
    searchForm.addEventListener("submit", (event) => event.preventDefault());

    viewMoreBtn?.addEventListener("click", () => {
      placesGrid.classList.remove("collapsed");
      filterPlaces();
    });

    filterPlaces();
  }

  /* ======== 6. POPULAR "SHOW MORE / SHOW LESS" ======== */
  const showMoreBtn = document.getElementById("show-more-btn");
  const popularGrid = document.querySelector(".popular-grid");

  if (showMoreBtn && popularGrid) {
    const hasHiddenCards = popularGrid.querySelectorAll(".popular-card").length > 4;
    showMoreBtn.closest(".popular-show-more").hidden = !hasHiddenCards;

    showMoreBtn.addEventListener("click", () => {
      const collapsed = popularGrid.classList.toggle("collapsed");
      showMoreBtn.textContent = collapsed ? "Show More" : "Show Less";
      showMoreBtn.setAttribute("aria-expanded", String(!collapsed));
      if (collapsed) {
        popularGrid.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  /* ======== 7. HERO BOOKING FORM ======== */
  // There is no booking backend: the form searches the Places section
  // with the typed location and scrolls there.
  const bookingForm = document.getElementById("booking-form");

  if (bookingForm) {
    const checkIn = bookingForm.querySelector("#check-in");
    const checkOut = bookingForm.querySelector("#check-out");
    const today = new Date().toISOString().split("T")[0];

    // Show a text placeholder until focus, then a native date picker.
    bookingForm.querySelectorAll("[data-date-input]").forEach((input) => {
      input.addEventListener("focus", () => {
        input.type = "date";
        input.min = input === checkOut && checkIn.value ? checkIn.value : today;
        if (typeof input.showPicker === "function") {
          try {
            input.showPicker();
          } catch {
            /* showPicker needs a user gesture in some browsers */
          }
        }
      });
      input.addEventListener("blur", () => {
        if (!input.value) input.type = "text";
      });
    });

    checkIn?.addEventListener("change", () => {
      if (checkOut.value && checkOut.value < checkIn.value) checkOut.value = "";
    });

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const location = bookingForm.querySelector("#location")?.value.trim() || "";

      if (searchInput) {
        searchInput.value = location;
        filterContainer?.querySelectorAll(".filter-btn").forEach((btn) => {
          const isAll = btn.dataset.filter === "all";
          btn.classList.toggle("active", isAll);
          btn.setAttribute("aria-pressed", String(isAll));
        });
        filterPlaces();
      }

      document.getElementById("places")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ======== 8. NEWSLETTER FORM ======== */
  // Frontend validation only: no mailing-list backend is connected.
  document.querySelectorAll(".newsletter-form").forEach((form) => {
    const input = form.querySelector("input[type='email']");
    const status = form.parentElement.querySelector(".newsletter-status");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!input || !status) return;

      const valid = input.value.trim() !== "" && input.checkValidity();
      input.setAttribute("aria-invalid", String(!valid));
      status.classList.toggle("is-error", !valid);
      status.classList.toggle("is-success", valid);
      status.textContent = valid
        ? "Thanks! Newsletter sign-up isn't connected yet, so nothing was sent."
        : "Please enter a valid email address.";
      if (valid) form.reset();
    });

    input?.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      if (status) {
        status.textContent = "";
        status.classList.remove("is-error", "is-success");
      }
    });
  });

  /* ======== FOOTER YEAR ======== */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
});
