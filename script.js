(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  // 1. Dynamic footer year
  const yearEl = $("#current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile navigation drawer
  const menuToggle = $("#menu-toggle");
  const mobileMenu = $("#mobile-menu");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    $$(".mobile-link", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // 3. Active navigation highlight on scroll
  const navLinks = $$(".nav-link");
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? $(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  // 4. Scroll reveal animations
  const revealNodes = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  // 5. Toast notification helper
  const toastEl = $("#toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // 6. Copy email buttons
  $$("[data-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email;
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  });

  // 7. Category filtering (shared for Projects and Certificates)
  function initFilterGroup(buttonSelector, cardSelector, filterDataKey, categoryDataKey) {
    const buttons = $$(buttonSelector);
    const cards = $$(cardSelector);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset[filterDataKey] || "all";

        buttons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
        });

        cards.forEach((card) => {
          const matches = selected === "all" || card.dataset[categoryDataKey] === selected;
          card.classList.toggle("is-hidden", !matches);
        });
      });
    });
  }

  initFilterGroup(".filter-btn:not(.cert-filter-btn)", ".project-card", "filter", "category");
  initFilterGroup(".cert-filter-btn", ".cert-card", "certFilter", "certCategory");

  // 8. Shared Modal for Project Case Studies & Certificate Details
  const modal = $("#detail-modal");
  const modalDialog = $("#modal-dialog");
  const modalClose = $("#modal-close");
  const modalEyebrow = $("#modal-eyebrow");
  const modalTitle = $("#modal-title");
  const modalMedia = $("#modal-media");
  const modalImage = $("#modal-image");
  const modalPdf = $("#modal-pdf");
  const modalSummary = $("#modal-summary");
  const modalList = $("#modal-list");
  const modalActions = $("#modal-actions");
  let lastTriggerEl = null;

  function openModal(
    { eyebrow, title, summary, image = "", imageAlt = "", pdf = "", bullets = [], actions = [] },
    triggerEl
  ) {
    if (!modal) return;
    lastTriggerEl = triggerEl || document.activeElement;

    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalSummary.textContent = summary;

    if (modalMedia && modalImage && modalPdf) {
      if (pdf) {
        modalImage.removeAttribute("src");
        modalImage.alt = "";
        modalImage.hidden = true;
        modalPdf.src = pdf;
        modalPdf.hidden = false;
        modalMedia.hidden = false;
        modalDialog?.classList.add("modal-dialog--wide");
      } else if (image) {
        modalPdf.removeAttribute("src");
        modalPdf.hidden = true;
        modalImage.src = image;
        modalImage.alt = imageAlt || title;
        modalImage.hidden = false;
        modalMedia.hidden = false;
        modalDialog?.classList.add("modal-dialog--wide");
      } else {
        modalImage.removeAttribute("src");
        modalImage.alt = "";
        modalImage.hidden = true;
        modalPdf.removeAttribute("src");
        modalPdf.hidden = true;
        modalMedia.hidden = true;
        modalDialog?.classList.remove("modal-dialog--wide");
      }
    }

    modalList.innerHTML = "";
    bullets.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      modalList.appendChild(li);
    });
    modalList.hidden = bullets.length === 0;

    modalActions.innerHTML = "";
    actions.forEach(({ label, href, primary }) => {
      if (!href) return;
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.className = primary ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
      anchor.textContent = label;
      modalActions.appendChild(anchor);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose?.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  $$(".project-details-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const highlights = (btn.dataset.modalHighlights || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);

      openModal(
        {
          eyebrow: btn.dataset.modalType || "Project Details",
          title: btn.dataset.modalTitle || "",
          summary: btn.dataset.modalSummary || "",
          bullets: highlights,
          actions: [
            { label: "View Source on GitHub ↗", href: btn.dataset.modalRepo, primary: true },
            { label: "Open Live Demo ↗", href: btn.dataset.modalDemo, primary: false }
          ]
        },
        btn
      );
    });
  });

  $$(".cert-btn, .cert-thumb-btn, .activity-photo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const skills = (btn.dataset.certSkills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const summary = btn.dataset.certSummary || `Credential ID: ${btn.dataset.certId || "N/A"}`;
      const actionLabel = btn.dataset.certActionLabel || "Open Full Certificate ↗";

      openModal(
        {
          eyebrow: `${btn.dataset.certIssuer || ""} · ${btn.dataset.certDate || ""}`,
          title: btn.dataset.certTitle || "",
          summary,
          image: btn.dataset.certImage || "",
          imageAlt: btn.dataset.certTitle || "",
          pdf: btn.dataset.certPdf || "",
          bullets: skills.length ? [`Topics & skills: ${skills.join(", ")}`] : [],
          actions: [
            { label: actionLabel, href: btn.dataset.certUrl, primary: true }
          ]
        },
        btn
      );
    });
  });

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  // 9. Contact form handling (validation + FormSubmit direct email delivery)
  const contactForm = $("#contact-form");
  const contactSubmit = $("#contact-submit");
  const formStatus = $("#form-status");

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!formStatus) return;

    const nameInput = $("#name");
    const emailInput = $("#email");
    const subjectInput = $("#subject");
    const messageInput = $("#message");

    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const subject = subjectInput?.value.trim() || "";
    const message = messageInput?.value.trim() || "";

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name) {
      formStatus.classList.add("is-error");
      formStatus.textContent = "Please enter your name.";
      nameInput?.focus();
      return;
    }

    if (!emailValid) {
      formStatus.classList.add("is-error");
      formStatus.textContent = "Please enter a valid email address.";
      emailInput?.focus();
      return;
    }

    if (!subject) {
      formStatus.classList.add("is-error");
      formStatus.textContent = "Please enter a subject.";
      subjectInput?.focus();
      return;
    }

    if (!message) {
      formStatus.classList.add("is-error");
      formStatus.textContent = "Please enter a message.";
      messageInput?.focus();
      return;
    }

    const recipientEmail = $("[data-email]")?.dataset.email || "traobhushan@gmail.com";
    const originalBtnHtml = contactSubmit?.innerHTML || "";

    formStatus.classList.remove("is-error");
    formStatus.textContent = "Sending your message…";
    if (contactSubmit) {
      contactSubmit.disabled = true;
      contactSubmit.textContent = "Sending…";
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          _subject: `[Portfolio] ${subject}`,
          message
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || (data.success !== "true" && data.success !== true)) {
        throw new Error(data.message || "Submission failed");
      }

      formStatus.classList.remove("is-error");
      formStatus.textContent = "Message sent! Thank you — Bhushan will get back to you soon.";
      showToast("Message sent successfully");
      contactForm.reset();
    } catch (err) {
      formStatus.classList.add("is-error");
      const detail = err?.message ? ` (${err.message})` : "";
      formStatus.textContent = `Could not send automatically${detail}. Please email ${recipientEmail} or message on WhatsApp.`;
      showToast("Direct delivery failed — use email or WhatsApp");
    } finally {
      if (contactSubmit) {
        contactSubmit.disabled = false;
        contactSubmit.innerHTML = originalBtnHtml;
      }
    }
  });
})();
