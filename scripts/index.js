document.addEventListener("DOMContentLoaded", () => {
  const hero = document.getElementById("hero-slider");
  if (!hero) return;

  const bgs = [...hero.querySelectorAll("[data-bg]")];
  const slides = [...hero.querySelectorAll("[data-slide]")];
  const dots = [...hero.querySelectorAll("[data-dot]")];
  let current = 0;

  const goTo = (index) => {
    const next = (index + slides.length) % slides.length;
    if (next === current) return;

    [bgs, slides, dots].forEach((list) => {
      list[current].classList.remove("is-active");
      list[next].classList.add("is-active");
    });
    current = next;
  };

  // Click on dots
  dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));

  // Swipe on touch screens
  let startX = 0;
  hero.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
    },
    { passive: true },
  );
  hero.addEventListener(
    "touchend",
    (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 50) goTo(diff < 0 ? current + 1 : current - 1);
    },
    { passive: true },
  );
});

// second section js
document.addEventListener("DOMContentLoaded", () => {
  const items = document.querySelectorAll("#steps-accordion .acc-item");

  items.forEach((item) => {
    item.querySelector("button").addEventListener("click", () => {
      items.forEach((i) => i.classList.remove("is-active"));
      item.classList.add("is-active");
    });
  });
});

// service part js
document.addEventListener("DOMContentLoaded", () => {
  const scroller = document.getElementById("services-scroller");
  const track = document.getElementById("services-track");
  if (!scroller || !track) return;

  // Respect "reduce motion" setting
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Duplicate the cards once so the loop is seamless
  [...track.children].forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.tabIndex = -1;
    track.appendChild(clone);
  });

  const SPEED = 40; // pixels per second
  const RESUME_DELAY = 1500; // ms to wait after touch / wheel before resuming

  let paused = false;
  let pos = 0;
  let last = null;
  let resumeTimer;

  const pause = () => {
    paused = true;
    clearTimeout(resumeTimer);
  };

  const resume = (delay = 0) => {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      pos = scroller.scrollTop; // continue from wherever the user left it
      paused = false;
    }, delay);
  };

  // Mouse
  scroller.addEventListener("mouseenter", pause);
  scroller.addEventListener("mouseleave", () => resume(300));

  // Touch
  scroller.addEventListener("touchstart", pause, { passive: true });
  scroller.addEventListener("touchend", () => resume(RESUME_DELAY), {
    passive: true,
  });
  scroller.addEventListener("touchcancel", () => resume(RESUME_DELAY), {
    passive: true,
  });

  // Mouse wheel / trackpad
  scroller.addEventListener(
    "wheel",
    () => {
      pause();
      resume(RESUME_DELAY);
    },
    { passive: true },
  );

  // Keyboard focus on a card pauses too
  scroller.addEventListener("focusin", pause);
  scroller.addEventListener("focusout", () => resume(300));

  // Keep the loop seamless when the user scrolls manually
  scroller.addEventListener("scroll", () => {
    const half = track.scrollHeight / 2;
    if (scroller.scrollTop >= half) {
      scroller.scrollTop -= half;
      pos = scroller.scrollTop;
    }
  });

  const tick = (time) => {
    if (last === null) last = time;
    const dt = Math.min((time - last) / 1000, 0.1); // clamp if tab was hidden
    last = time;

    if (!paused) {
      const half = track.scrollHeight / 2;
      pos += SPEED * dt;
      if (pos >= half) pos -= half;
      scroller.scrollTop = pos;
    }
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
});

// blog parts js
document.addEventListener("DOMContentLoaded", () => {
  const viewport = document.getElementById("blog-viewport");
  const track = document.getElementById("blog-track");
  if (!viewport || !track) return;

  const AUTOPLAY_DELAY = 3000; // ms between automatic moves
  const SLIDE_DURATION = 1000; // ms, how long the soft slide takes

  const cards = [...track.children];
  let index = 0; // first visible card
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragPos = 0;
  let dragStartTime = 0;
  let pressing = false;
  let moved = false;
  let blockClick = false;
  let autoTimer = null;

  const getGap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
  const getStep = () => cards[0].offsetWidth + getGap();

  // how many whole cards fit (3 desktop, 2 tablet, 1 mobile)
  const getPerView = () =>
    Math.max(1, Math.round((viewport.clientWidth + getGap()) / getStep()));

  const getMaxIndex = () => Math.max(0, cards.length - getPerView());

  const setPos = (x, animate) => {
    track.style.transition = animate
      ? `transform ${SLIDE_DURATION}ms cubic-bezier(0.45, 0, 0.2, 1)`
      : "none";
    track.style.transform = `translate3d(${x}px, 0, 0)`;
  };

  // actual on-screen position (in case the user grabs it mid-animation)
  const getCurrentX = () => {
    const t = getComputedStyle(track).transform;
    return t && t !== "none" ? new DOMMatrixReadOnly(t).m41 : 0;
  };

  const goTo = (i, animate = true) => {
    index = Math.min(Math.max(i, 0), getMaxIndex());
    setPos(-index * getStep(), animate);
  };

  /* ---------- Autoplay ---------- */
  const next = () => {
    // at the end, glide softly back to the first card
    goTo(index >= getMaxIndex() ? 0 : index + 1);
  };

  const stopAuto = () => {
    clearInterval(autoTimer);
    autoTimer = null;
  };

  const startAuto = () => {
    stopAuto();
    if (getMaxIndex() === 0) return; // nothing to scroll
    autoTimer = setInterval(next, AUTOPLAY_DELAY);
  };

  /* ---------- Dragging ---------- */
  const onDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    stopAuto(); // pause while the user is touching
    pressing = true;
    moved = false;
    dragStartX = e.clientX;
    dragStartPos = getCurrentX();
    dragPos = dragStartPos;
    dragStartTime = performance.now();
    setPos(dragStartPos, false); // freeze where it is
  };

  const onMove = (e) => {
    if (!pressing) return;
    const dx = e.clientX - dragStartX;

    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      viewport.setPointerCapture?.(e.pointerId);
      viewport.classList.remove("cursor-grab");
      viewport.classList.add("cursor-grabbing");
    }
    if (!moved) return;

    const min = -getMaxIndex() * getStep();
    let pos = dragStartPos + dx;

    // rubber-band feel at the two ends
    if (pos > 0) pos *= 0.3;
    if (pos < min) pos = min + (pos - min) * 0.3;

    dragPos = pos;
    setPos(pos, false);
  };

  const onUp = () => {
    if (!pressing) return;
    pressing = false;

    viewport.classList.remove("cursor-grabbing");
    viewport.classList.add("cursor-grab");

    if (moved) {
      blockClick = true; // stop the link from opening after a drag

      // flick momentum, then snap to the nearest whole card
      const dt = Math.max(performance.now() - dragStartTime, 1);
      const velocity = (dragPos - dragStartPos) / dt; // px per ms
      const target = dragPos + velocity * 160;
      goTo(Math.round(-target / getStep()));
    } else {
      // it was a plain click, keep the slider exactly on the card grid
      goTo(index);
    }

    startAuto(); // restart the 3 second timer after the user lets go
  };

  viewport.addEventListener("pointerdown", onDown);
  viewport.addEventListener("pointermove", onMove);
  viewport.addEventListener("pointerup", onUp);
  viewport.addEventListener("pointercancel", onUp);
  viewport.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") onUp();
  });

  // block link clicks that were really drags
  viewport.addEventListener(
    "click",
    (e) => {
      if (blockClick) {
        e.preventDefault();
        e.stopPropagation();
        blockClick = false;
      }
    },
    true,
  );

  // stop the browser dragging images / links
  viewport.addEventListener("dragstart", (e) => e.preventDefault());

  // pause when the tab is hidden, resume when it is visible again
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAuto();
    else if (!pressing) startAuto();
  });

  // keep the snap position correct when the window is resized
  window.addEventListener("resize", () => {
    goTo(index, false);
    startAuto();
  });

  startAuto();
});

// bakck to top part
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  const toggle = () => {
    const show = window.scrollY > 600;
    btn.classList.toggle("opacity-0", !show);
    btn.classList.toggle("pointer-events-none", !show);
    btn.classList.toggle("translate-y-3", !show);
  };

  window.addEventListener("scroll", toggle, { passive: true });
  toggle();

  btn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );
});

// our journey part js
document.addEventListener("DOMContentLoaded", () => {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const DURATION = 2000; // ms

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / DURATION, 1);
      const value = Math.round(target * easeOut(progress));
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Skip the animation if the user prefers reduced motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    counters.forEach(
      (el) => (el.textContent = el.dataset.count + (el.dataset.suffix || "")),
    );
    return;
  }

  // Start each counter when it scrolls into view (only once)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );

  counters.forEach((el) => observer.observe(el));
});

// about section js
document.addEventListener("DOMContentLoaded", () => {
  const tabs = [...document.querySelectorAll("[data-cv-tab]")];
  const texts = [...document.querySelectorAll("[data-cv-text]")];
  const imgs = [...document.querySelectorAll("[data-cv-img]")];
  const counter = document.getElementById("cv-counter");
  if (
    !tabs.length ||
    tabs.length !== texts.length ||
    tabs.length !== imgs.length
  )
    return;

  let current = 0;
  const pad = (n) => String(n).padStart(2, "0");

  const show = (index) => {
    if (index === current) return;
    const prev = current;

    // Old text slides out to the left, new text comes in from the right
    const oldText = texts[prev];
    const newText = texts[index];
    oldText.classList.remove("is-active");
    oldText.classList.add("is-leaving");
    clearTimeout(oldText._timer);
    oldText._timer = setTimeout(
      () => oldText.classList.remove("is-leaving"),
      700,
    );

    clearTimeout(newText._timer);
    newText.classList.remove("is-leaving");
    newText.classList.add("is-active");

    // Image crossfade
    imgs[prev].classList.remove("is-active");
    imgs[index].classList.add("is-active");

    // Tabs
    tabs[prev].classList.remove("is-active");
    tabs[prev].setAttribute("aria-selected", "false");
    tabs[index].classList.add("is-active");
    tabs[index].setAttribute("aria-selected", "true");

    // Counter
    if (counter)
      counter.textContent = `${pad(index + 1)} / ${pad(tabs.length)}`;

    current = index;
  };

  tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i)));
});
