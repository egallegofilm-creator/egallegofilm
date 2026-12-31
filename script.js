(function () {
  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Scroll Reveal Animations
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Interactive Work Category Filter
  const filterBtns = document.querySelectorAll(".filter-pill");
  const workCards = document.querySelectorAll(".work-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      workCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });
  });

  // 4. In-Page Cinema YouTube Lightbox
  const videoModal = document.getElementById("videoModal");
  const videoIframe = document.getElementById("videoModalIframe");
  const videoTitle = document.getElementById("videoModalTitle");
  const videoCredit = document.getElementById("videoModalCredit");
  const videoTag = document.getElementById("videoModalTag");
  const videoExt = document.getElementById("videoModalExt");

  function openVideoModal(btn) {
    const ytId = btn.dataset.ytId;
    if (!ytId) return;
    videoTitle.textContent = btn.dataset.title || "";
    videoCredit.textContent = btn.dataset.credit || "";
    videoTag.textContent = btn.dataset.tag || "";
    videoExt.href = `https://www.youtube.com/watch?v=${ytId}`;
    videoIframe.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
    videoModal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    if (videoModal.classList.contains("is-open")) {
      videoModal.classList.remove("is-open");
      videoIframe.src = "";
    }
    if (photoModal.classList.contains("is-open")) {
      photoModal.classList.remove("is-open");
    }
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-yt-id]").forEach((btn) => {
    btn.addEventListener("click", () => openVideoModal(btn));
  });

  // 5. Fullscreen Photography Lightbox
  const photoModal = document.getElementById("photoModal");
  const photoModalImg = document.getElementById("photoModalImg");
  const photoCounter = document.getElementById("photoCounter");
  const photoPrev = document.getElementById("photoPrev");
  const photoNext = document.getElementById("photoNext");
  const photoTiles = Array.from(document.querySelectorAll("#photoGallery .photo-tile img"));
  let currentPhoto = 0;

  function showPhoto(index) {
    currentPhoto = (index + photoTiles.length) % photoTiles.length;
    const img = photoTiles[currentPhoto];
    photoModalImg.src = img.getAttribute("src");
    photoModalImg.alt = img.getAttribute("alt") || "";
    photoCounter.textContent = `${String(currentPhoto + 1).padStart(2, "0")} / ${String(photoTiles.length).padStart(2, "0")}`;
  }

  document.querySelectorAll("#photoGallery .photo-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      showPhoto(Number(tile.dataset.photoIndex || 0));
      photoModal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  });

  if (photoPrev) photoPrev.addEventListener("click", () => showPhoto(currentPhoto - 1));
  if (photoNext) photoNext.addEventListener("click", () => showPhoto(currentPhoto + 1));

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeAllModals);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
    if (photoModal.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") showPhoto(currentPhoto - 1);
      if (e.key === "ArrowRight") showPhoto(currentPhoto + 1);
    }
  });

  // 6. Contact Form Submission (Web3Forms -> egallegofilm@gmail.com)
  const form = document.getElementById("contactForm");
  if (form) {
    const statusEl = document.getElementById("formStatus");
    const submitBtn = form.querySelector(".form-submit");
    const inputs = form.querySelectorAll("input:not([type='hidden']):not([type='checkbox']), textarea");

    inputs.forEach((input) => {
      input.addEventListener("input", () => {
        input.classList.remove("is-error");
        if (statusEl.classList.contains("is-error")) {
          statusEl.textContent = "";
          statusEl.className = "form-status";
        }
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;
      const nameInput = form.elements["name"];
      const emailInput = form.elements["email"];

      if (!nameInput.value.trim()) {
        nameInput.classList.add("is-error");
        valid = false;
      }

      const emailVal = emailInput.value.trim();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        emailInput.classList.add("is-error");
        valid = false;
      }

      if (!valid) {
        statusEl.textContent = "Please fill in your name and a valid email address.";
        statusEl.className = "form-status is-error";
        return;
      }

      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      statusEl.textContent = "";
      statusEl.className = "form-status";

      try {
        const raw = Object.fromEntries(new FormData(form).entries());
        const payload = {
          access_key: raw.access_key,
          from_name: raw.from_name || "egallegofilm.com Portfolio",
          subject: raw.subject && raw.subject.trim()
            ? `Portfolio Inquiry: ${raw.subject.trim()}`
            : "New Portfolio Inquiry — egallegofilm.com",
          name: raw.name,
          email: raw.email,
          phone: raw.phone || "",
          message: raw.message || "",
          botcheck: "",
        };

        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.message || "Failed");

        statusEl.textContent = "Message sent — I'll be in touch soon!";
        statusEl.className = "form-status is-success";
        form.reset();
      } catch (err) {
        statusEl.textContent = "Could not send right now. Please email egallegofilm@gmail.com directly.";
        statusEl.className = "form-status is-error";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }
})();
