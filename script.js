/* ==========================================================================
   MyTV × ABBank Landing Page Interactions
   ========================================================================== */

(() => {
  const formatVND = (amount) =>
    `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))}đ`;

  // 1. Sticky header elevation on scroll
  const header = document.getElementById("site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile menu drawer
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileDrawer.setAttribute("aria-hidden", "true");
      mobileDrawer.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.setAttribute("aria-hidden", String(expanded));
      mobileDrawer.classList.toggle("is-open", !expanded);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
  }

  // 3. Subtle 3D tilt on Hero Card Stage (respects reduced motion)
  const cardStage = document.getElementById("card-stage");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (cardStage && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    cardStage.addEventListener("mousemove", (event) => {
      const rect = cardStage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      cardStage.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });

    cardStage.addEventListener("mouseleave", () => {
      cardStage.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  // 4. Interactive Cashback Calculator (15% capped at 300,000 VND/month)
  const CASHBACK_RATE = 0.15;
  const MONTHLY_CAP = 300000;
  const CAP_SPEND = MONTHLY_CAP / CASHBACK_RATE; // 2,000,000 VND

  const sliders = {
    internet: document.getElementById("slider-internet"),
    mytv: document.getElementById("slider-mytv"),
    data: document.getElementById("slider-data"),
    other: document.getElementById("slider-other"),
  };

  const outputs = {
    internet: document.getElementById("val-internet"),
    mytv: document.getElementById("val-mytv"),
    data: document.getElementById("val-data"),
    other: document.getElementById("val-other"),
  };

  const totalSpendEl = document.getElementById("calc-total-spend");
  const monthlyCashbackEl = document.getElementById("calc-monthly-cashback");
  const annualCashbackEl = document.getElementById("calc-annual-cashback");
  const progressPctEl = document.getElementById("calc-progress-pct");
  const progressBarEl = document.getElementById("calc-progress-bar");
  const capNoteEl = document.getElementById("calc-cap-note");
  const presetBtns = document.querySelectorAll(".preset-btn");

  const PRESETS = {
    personal: { internet: 200000, mytv: 50000, data: 200000, other: 50000 },
    family: { internet: 300000, mytv: 150000, data: 350000, other: 200000 },
    max: { internet: 650000, mytv: 300000, data: 650000, other: 400000 },
  };

  const updateSliderFill = (input) => {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const val = Number(input.value) || 0;
    const pct = ((val - min) / (max - min)) * 100;
    input.style.background = `linear-gradient(90deg, #00b3a4 0%, #f37021 ${pct}%, rgba(255,255,255,0.18) ${pct}%)`;
  };

  const updateCalculator = () => {
    let totalSpend = 0;
    Object.keys(sliders).forEach((key) => {
      const input = sliders[key];
      const output = outputs[key];
      if (!input || !output) return;
      const val = Number(input.value) || 0;
      totalSpend += val;
      output.textContent = formatVND(val);
      updateSliderFill(input);
    });

    const monthlyCashback = Math.min(Math.round(totalSpend * CASHBACK_RATE), MONTHLY_CAP);
    const annualCashback = monthlyCashback * 12;
    const progressPct = Math.min(Math.round((monthlyCashback / MONTHLY_CAP) * 100), 100);

    if (totalSpendEl) totalSpendEl.textContent = formatVND(totalSpend);
    if (monthlyCashbackEl) monthlyCashbackEl.textContent = formatVND(monthlyCashback);
    if (annualCashbackEl) annualCashbackEl.textContent = `${formatVND(annualCashback)}/năm`;
    if (progressPctEl) progressPctEl.textContent = `${progressPct}%`;
    if (progressBarEl) progressBarEl.style.width = `${progressPct}%`;

    if (capNoteEl) {
      if (totalSpend >= CAP_SPEND) {
        capNoteEl.innerHTML =
          "Bạn đã chạm <strong>trần hoàn tiền tối đa 300.000đ/tháng</strong> (3.600.000đ/năm)!";
      } else {
        const remaining = CAP_SPEND - totalSpend;
        capNoteEl.innerHTML = `Chi tiêu thêm <strong>${formatVND(
          remaining
        )}</strong> dịch vụ VNPT để nhận trọn trần 300.000đ/tháng.`;
      }
    }
  };

  Object.values(sliders).forEach((input) => {
    if (!input) return;
    input.addEventListener("input", () => {
      presetBtns.forEach((btn) => btn.classList.remove("is-active"));
      updateCalculator();
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preset");
      const preset = PRESETS[key];
      if (!preset) return;
      Object.keys(preset).forEach((field) => {
        if (sliders[field]) sliders[field].value = String(preset[field]);
      });
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      updateCalculator();
    });
  });

  updateCalculator();

  // 5. Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      faqTriggers.forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const otherPanel = other.nextElementSibling;
        if (otherPanel) otherPanel.style.maxHeight = null;
      });

      if (!isExpanded) {
        trigger.setAttribute("aria-expanded", "true");
        const panel = trigger.nextElementSibling;
        if (panel) panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  // 6. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 7. Lead Form Validation & Confirmation Modal
  const form = document.getElementById("lead-form");
  const modal = document.getElementById("success-modal");
  const modalClose = document.getElementById("modal-close");
  const modalDoneBtn = document.getElementById("modal-done-btn");
  const modalName = document.getElementById("modal-customer-name");
  const modalPhone = document.getElementById("modal-customer-phone");
  const modalRefCode = document.getElementById("modal-ref-code");
  const modalSummary = document.getElementById("modal-summary");

  const setFieldError = (inputId, errorId, message) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message;
    if (input) input.classList.toggle("is-invalid", Boolean(message));
  };

  const openModal = ({ fullName, phone, city, services }) => {
    if (!modal) return;
    const codeNum = Math.floor(1000 + Math.random() * 9000);
    if (modalName) modalName.textContent = fullName;
    if (modalPhone) modalPhone.textContent = phone;
    if (modalRefCode) modalRefCode.textContent = `MYTV-AB-${codeNum}`;
    if (modalSummary) {
      const serviceText = services.length ? services.join(", ") : "Chưa chọn";
      modalSummary.textContent = `Khu vực: ${city} • Dịch vụ VNPT: ${serviceText}`;
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const fullName = document.getElementById("full-name").value.trim();
      const rawPhone = document.getElementById("phone").value.trim();
      const cleanPhone = rawPhone.replace(/[\s.-]/g, "");
      const email = document.getElementById("email").value.trim();
      const city = document.getElementById("city").value;
      const consent = document.getElementById("consent").checked;

      const phoneRegex = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      let isValid = true;

      if (fullName.length < 2) {
        setFieldError("full-name", "error-full-name", "Vui lòng nhập họ và tên đầy đủ.");
        isValid = false;
      } else {
        setFieldError("full-name", "error-full-name", "");
      }

      if (!phoneRegex.test(cleanPhone)) {
        setFieldError(
          "phone",
          "error-phone",
          "Vui lòng nhập số điện thoại Việt Nam hợp lệ (VD: 0912 345 678)."
        );
        isValid = false;
      } else {
        setFieldError("phone", "error-phone", "");
      }

      if (!emailRegex.test(email)) {
        setFieldError("email", "error-email", "Vui lòng nhập địa chỉ email hợp lệ.");
        isValid = false;
      } else {
        setFieldError("email", "error-email", "");
      }

      if (!city) {
        setFieldError("city", "error-city", "Vui lòng chọn tỉnh / thành phố.");
        isValid = false;
      } else {
        setFieldError("city", "error-city", "");
      }

      if (!consent) {
        setFieldError(
          "consent",
          "error-consent",
          "Vui lòng đồng ý với điều khoản liên hệ tư vấn."
        );
        isValid = false;
      } else {
        setFieldError("consent", "error-consent", "");
      }

      if (!isValid) return;

      const services = Array.from(
        form.querySelectorAll('input[name="services"]:checked')
      ).map((checkbox) => checkbox.value);

      openModal({ fullName, phone: rawPhone, city, services });
      form.reset();
    });
  }
})();
