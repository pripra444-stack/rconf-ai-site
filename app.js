const revealItems = document.querySelectorAll(".reveal");
const countItems = document.querySelectorAll(".count-up");
const animatedHeroCards = document.querySelectorAll(".engagement");
let heroMetricLoop = null;

const animateCount = (item, repeat = false) => {
  if (!repeat && item.dataset.done === "true") return;

  if (!repeat) item.dataset.done = "true";
  item.textContent = "0";
  const target = Number(item.dataset.target || item.textContent || 0);
  const duration = 2400;
  const start = performance.now() + 350;

  const card = item.closest(".engagement");
  card?.classList.remove("is-animated");
  card?.offsetWidth;
  card?.classList.add("is-animated");

  const tick = (now) => {
    if (now < start) {
      requestAnimationFrame(tick);
      return;
    }

    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    item.textContent = Math.round(target * eased);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      item.textContent = target;
    }
  };

  requestAnimationFrame(tick);
};

const runHeroMetricAnimation = () => {
  countItems.forEach((item) => animateCount(item, true));
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, {
  rootMargin: "0px 0px -12% 0px",
  threshold: 0.14
});

revealItems.forEach((item, index) => {
  item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
  observer.observe(item);
});

const heroCardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-animated");
      if (entry.target.classList.contains("engagement") && !heroMetricLoop) {
        runHeroMetricAnimation();
        heroMetricLoop = window.setInterval(runHeroMetricAnimation, 6200);
      }
    } else if (entry.target.classList.contains("engagement") && heroMetricLoop) {
      window.clearInterval(heroMetricLoop);
      heroMetricLoop = null;
    }
  });
}, {
  threshold: 0.35
});

animatedHeroCards.forEach((item) => heroCardObserver.observe(item));

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.65
});

countItems.forEach((item) => countObserver.observe(item));

const requestModals = document.querySelectorAll(".request-modal");
const requestOpenButtons = document.querySelectorAll(".demo-request-open, .audit-request-open");
const requestCloseButtons = document.querySelectorAll("[data-request-close]");
const storyCards = document.querySelectorAll(".story-card");

const closeRequestModal = () => {
  requestModals.forEach((modal) => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  });
  document.body.classList.remove("request-lock");
  if (["#demo-request", "#audit-request"].includes(window.location.hash)) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
};

const openRequestModal = (modal) => {
  if (!modal) return;
  closeRequestModal();
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("request-lock");
  modal.querySelector("input, select, textarea, button")?.focus();
};

requestOpenButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openRequestModal(document.querySelector(button.getAttribute("href")));
  });
});

requestCloseButtons.forEach((button) => {
  button.addEventListener("click", closeRequestModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeRequestModal();
  }
});

closeRequestModal();

const resetStoryCard = (card) => {
  card.classList.remove("is-flipped");
};

const resetOtherStoryCards = (activeCard) => {
  storyCards.forEach((card) => {
    if (card !== activeCard) resetStoryCard(card);
  });
};

const isTouchLayout = () => window.matchMedia("(hover: none), (pointer: coarse)").matches;

storyCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    if (!isTouchLayout()) return;
    if (event.target.closest(".story-back-copy a")) return;

    event.preventDefault();
    resetOtherStoryCards(card);
    card.classList.toggle("is-flipped");
  });
});

const storyResetObserver = new IntersectionObserver((entries) => {
  if (!isTouchLayout()) return;

  entries.forEach((entry) => {
    if (!entry.isIntersecting || entry.intersectionRatio < 0.35) {
      resetStoryCard(entry.target);
    }
  });
}, {
  threshold: [0, 0.2, 0.35, 0.6]
});

storyCards.forEach((card) => storyResetObserver.observe(card));
