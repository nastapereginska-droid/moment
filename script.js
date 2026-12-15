// Always start from the top unless the link has an #anchor
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (!location.hash) window.scrollTo(0, 0);

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const nav = document.querySelector("#nav");
  const toggle = document.querySelector(".menu-toggle");
  const progress = document.querySelector(".progress");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu
  if (header && nav && toggle) {
    const setOpen = (open) => {
      nav.classList.toggle("active", open);
      toggle.textContent = open ? "×" : "☰";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("active")));
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  // Scroll: header state, progress bar, hero parallax
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("scrolled", y > 40);
    if (progress) progress.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (!reduced) document.documentElement.style.setProperty("--py", (Math.min(y, 500) * 0.05).toFixed(2));
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Reveal on scroll (staggered)
  const groups = [
    [".hero-content > *", "up", 0.12, 0.15],
    [".strip", "up", 0, 0.7],
    [".strip li", "pop", 0.1, 0.9],
    [".about-media", "left", 0, 0],
    [".about-text > *", "up", 0.1, 0.1],
    [".decor-about", "zoom", 0, 0.3],
    [".menu-head > *", "up", 0.1, 0],
    [".menu-card", "pop", 0.12, 0.1],
    [".benefits-text > *", "up", 0.1, 0],
    [".c-coffee", "pop", 0, 0.1],
    [".c-bakery", "pop", 0, 0.3],
    [".c-space", "pop", 0, 0.5],
    [".contact-info > *", "up", 0.09, 0],
    [".contact-media", "right", 0, 0.2],
    [".footer-top > *", "up", 0.1, 0],
    [".footer-copy", "up", 0, 0.2],
  ];
  const targets = [];
  groups.forEach(([sel, kind, step, base]) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add("rv");
      el.dataset.rv = kind;
      el.style.setProperty("--d", (base + i * step).toFixed(2) + "s");
      targets.push(el);
    });
  });

  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -2% 0px" });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add("in"));
  }

  // Active nav link
  const links = [...document.querySelectorAll(".nav a")];
  const map = new Map(links.map((a) => [a.getAttribute("href"), a]));
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.remove("active"));
          const a = map.get("#" + en.target.id);
          if (a) a.classList.add("active");
        }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll("section[id]").forEach((s) => so.observe(s));
  }

  // Footer year
  const copy = document.querySelector(".footer-copy");
  if (copy) copy.textContent = `©${new Date().getFullYear()} Moments. Всі права захищені.`;
});
