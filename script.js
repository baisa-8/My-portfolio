/* BAISA HARIKA — MOTION ATELIER
   Progressive enhancement: motion respects reduced-motion preferences. */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile navigation.
  const toggle = $("#menuToggle");
  const nav = $("#navMenu");
  const closeMenu = () => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  };
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    $$('a', nav).forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Scroll progress fallback for browsers without native scroll timelines.
  const meter = $("#scrollMeterFill");
  const updateMeter = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (meter) meter.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  if (meter && !CSS.supports("animation-timeline: scroll()")) {
    window.addEventListener("scroll", updateMeter, { passive: true });
    updateMeter();
  }

  // Staggered reveal choreography.
  const revealItems = $$(".reveal");
  revealItems.forEach((element, index) => element.style.setProperty("--i", index % 7));
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });
    revealItems.forEach(element => revealObserver.observe(element));
  } else {
    revealItems.forEach(element => element.classList.add("is-visible"));
  }

  // Subtle pointer aura on mouse / trackpad devices only.
  const aura = $("#cursorAura");
  if (aura && !reduceMotion && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    let x = 0, y = 0, frame = 0;
    window.addEventListener("pointermove", event => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(() => {
        aura.style.left = `${x}px`;
        aura.style.top = `${y}px`;
        aura.style.opacity = "1";
        frame = 0;
      });
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => aura.style.opacity = "0");
  }

  // Magnetic links and 3D project-card tilt, disabled on touch / reduced motion.
  if (!reduceMotion && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    $$(".magnetic").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        element.style.transform = `translate3d(${dx * .07}px,${dy * .09}px,0)`;
      });
      element.addEventListener("pointerleave", () => element.style.transform = "");
    });

    $$(".project-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        card.style.transform = `perspective(1200px) rotateX(${(0.5 - py) * 3.5}deg) rotateY(${(px - 0.5) * 4}deg) translateY(-4px)`;
        card.style.transformOrigin = `${px * 100}% ${py * 100}%`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        card.style.transformOrigin = "50% 50%";
      });
    });
  }

  // Draw SVG paths only when they approach the viewport.
  const paths = $$(".draw-path");
  if (paths.length && !reduceMotion && "IntersectionObserver" in window) {
    const pathObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = "running";
          pathObserver.unobserve(entry.target);
        }
      });
    });
    paths.forEach(path => {
      path.style.animationPlayState = "paused";
      pathObserver.observe(path);
    });
  }
})();
