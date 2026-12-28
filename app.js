(function () {
  document.documentElement.classList.add("js-enabled");

  const cfg = window.SITE_CONFIG || {};

  // 1. Dynamic Amazon CTA buttons (hero #amazon-cta + secondary [data-amazon-cta] buttons)
  const amazonUrl = (cfg.amazonBook1Url || "").trim();
  const amazonCta = document.getElementById("amazon-cta");
  if (amazonCta && amazonUrl !== "") {
    amazonCta.href = amazonUrl;
    amazonCta.target = "_blank";
    amazonCta.rel = "noopener noreferrer";
    amazonCta.textContent = "Buy on Amazon";
  }

  if (amazonUrl !== "") {
    document.querySelectorAll("[data-amazon-cta]").forEach(function (el) {
      el.href = amazonUrl;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      if (el.dataset.amazonLabel) {
        el.textContent = el.dataset.amazonLabel;
      }
    });
  }

  // 2. Freebie PDF download link
  const downloadPdfLink = document.getElementById("download-pdf-link");
  if (downloadPdfLink && cfg.freebiePdfUrl) {
    downloadPdfLink.href = cfg.freebiePdfUrl;
  }

  // 3. Sticky header subtle hairline on scroll
  const header = document.querySelector(".site-header");
  function syncHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  // 4. Mobile navigation drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    mobileDrawer.hidden = !open;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  // 5. "Look Inside" season filter tabs
  const filterButtons = Array.from(
    document.querySelectorAll(".filter-bar .pill-tab")
  );
  const plateCards = Array.from(
    document.querySelectorAll("#gallery-grid .plate-card")
  );

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const chapter = button.dataset.filter || "all";

      filterButtons.forEach(function (btn) {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      plateCards.forEach(function (card) {
        const matches = chapter === "all" || card.dataset.chapter === chapter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  // 6. "Look Inside" image lightbox modal
  const lightbox = document.getElementById("plate-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxChapter = document.getElementById("lightbox-chapter");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  const plates = plateCards.map(function (card) {
    const imgEl = card.querySelector(".plate-img");
    const numEl = card.querySelector(".plate-num");
    const chapterEl = card.querySelector(".plate-chapter");
    const titleEl = card.querySelector(".plate-title");
    const captionEl = card.querySelector(".plate-caption");
    return {
      trigger: card.querySelector(".plate-trigger"),
      src: imgEl ? imgEl.getAttribute("src") : "",
      alt: imgEl ? imgEl.getAttribute("alt") : "",
      num: numEl ? numEl.textContent.trim() : "",
      chapter: chapterEl ? chapterEl.textContent.trim() : "",
      title: titleEl ? titleEl.textContent.trim() : "",
      caption: captionEl ? captionEl.textContent.trim() : ""
    };
  });

  let activeIndex = 0;
  let lastFocusedTrigger = null;

  function renderLightboxPlate(index) {
    if (!plates.length) return;
    const safeIndex = ((index % plates.length) + plates.length) % plates.length;
    activeIndex = safeIndex;
    const plate = plates[safeIndex];
    if (!plate) return;

    if (lightboxImg) {
      lightboxImg.src = plate.src;
      lightboxImg.alt = plate.alt;
    }
    if (lightboxChapter) {
      lightboxChapter.textContent = plate.num + " · " + plate.chapter;
    }
    if (lightboxTitle) lightboxTitle.textContent = plate.title;
    if (lightboxCaption) lightboxCaption.textContent = plate.caption;
    if (lightboxCounter) {
      lightboxCounter.textContent = safeIndex + 1 + " / " + plates.length;
    }
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderLightboxPlate(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = lightbox.querySelector("button[data-lightbox-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  plates.forEach(function (plate, idx) {
    if (!plate.trigger) return;
    plate.trigger.addEventListener("click", function () {
      openLightbox(idx, plate.trigger);
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      renderLightboxPlate(activeIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      renderLightboxPlate(activeIndex + 1);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      renderLightboxPlate(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      renderLightboxPlate(activeIndex + 1);
    }
  });

  // 7. Gentle scroll-reveal observer
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // 8. Pageclip email capture form (preserved 100%)
  const form = document.getElementById("freebie-form");
  const emailInput = document.getElementById("email-input");
  const submitBtn = document.getElementById("submit-btn");
  const statusEl = document.getElementById("form-status");
  const downloadBox = document.getElementById("download-box");

  if (!form || !emailInput || !submitBtn || !statusEl || !downloadBox) {
    return;
  }

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = "form-status" + (type ? " " + type : "");
  }

  function revealDownload() {
    form.hidden = true;
    downloadBox.hidden = false;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const email = emailInput.value.trim();

    if (!isValidEmail(email)) {
      setStatus("Please enter a valid email address.", "error");
      emailInput.focus();
      return;
    }

    const pageclipKey = (cfg.pageclipKey || "").trim();
    const formName = (cfg.pageclipFormName || "").trim();

    if (!pageclipKey) {
      console.info(
        "[Tessa Fernbrook site] pageclipKey is empty in config.js — revealing PDF locally for preview."
      );
      setStatus("Preview mode: revealing your download.", "success");
      revealDownload();
      return;
    }

    const endpoint =
      "https://send.pageclip.co/" +
      encodeURIComponent(pageclipKey) +
      (formName ? "/" + encodeURIComponent(formName) : "");

    const body = new URLSearchParams();
    body.append("email", email);
    body.append("source", "tessafernbrook.me");
    body.append("book", "Pippin & Clover's Glasshouse");

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = "Sending...";
    setStatus("", "");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body.toString()
      });

      if (!response.ok) {
        throw new Error("Server returned " + response.status);
      }

      setStatus("You're in! Here are your free coloring pages.", "success");
      revealDownload();
    } catch (err) {
      console.error("Pageclip submission error:", err);
      setStatus(
        "Could not save your email right now. Please try again in a moment.",
        "error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
})();
