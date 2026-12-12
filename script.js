/* BAISA HARIKA — MOTION ATELIER
   Progressive enhancement: motion respects reduced-motion preferences. */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];

  // Current year
  $("#year").textContent = new Date().getFullYear();

  // Mobile menu
  const toggle = $("#menuToggle"), nav = $("#navMenu");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    $$("a", nav).forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  addEventListener("keydown", e => {
    if (e.key === "Escape" && nav?.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });

  // Scroll progress fallback for browsers without scroll timelines
  const meter = $("#scrollMeterFill");
  const updateMeter = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (meter) meter.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  if (!CSS.supports("animation-timeline: scroll()")) {
    addEventListener("scroll", updateMeter, {passive:true});
    updateMeter();
  }

  // Reveal choreography with per-element stagger custom property
  const revealItems = $$(".reveal");
  revealItems.forEach((el, i) => el.style.setProperty("--i", i % 7));
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, {threshold:0.13, rootMargin:"0px 0px -35px 0px"});
    revealItems.forEach(el => revealObserver.observe(el));
  } else revealItems.forEach(el => el.classList.add("is-visible"));

  // Pointer aura
  const aura = $("#cursorAura");
  if (aura && matchMedia("(hover:hover) and (pointer:fine)").matches && !reduceMotion) {
    let x=0,y=0, raf=0;
    addEventListener("pointermove", e => {
      x=e.clientX; y=e.clientY;
      if (!raf) raf=requestAnimationFrame(() => {
        aura.style.left=x+"px"; aura.style.top=y+"px"; aura.style.opacity="1"; raf=0;
      });
    }, {passive:true});
    document.documentElement.addEventListener("pointerleave", () => aura.style.opacity="0");
  }

  // Magnetic attraction — intentionally subtle and disabled for touch / reduced motion.
  if (!reduceMotion && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    $$(".magnetic").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r=el.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
        el.style.transform=`translate3d(${dx*.09}px,${dy*.12}px,0)`;
      });
      el.addEventListener("pointerleave", () => el.style.transform="translate3d(0,0,0)");
    });
  }

  // 3D pointer tilt on project cards
  if (!reduceMotion && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    $$(".project-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r=card.getBoundingClientRect(), px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
        card.style.transform=`perspective(1200px) rotateX(${(0.5-py)*5}deg) rotateY(${(px-0.5)*6}deg) translateY(-5px)`;
        card.style.transformOrigin=`${px*100}% ${py*100}%`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform="";
        card.style.transformOrigin="50% 50%";
      });
    });
  }

  // SVG path draw-in is CSS driven; this adds a small completion cue.
  const paths=$$(".draw-path");
  if(paths.length && !reduceMotion) {
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.style.animationPlayState="running";observer.unobserve(entry.target);}
      });
    });
    paths.forEach(path=>{path.style.animationPlayState="paused";observer.observe(path);});
  }
})();
