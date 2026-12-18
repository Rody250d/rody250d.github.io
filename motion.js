(() => {
  "use strict";
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const photo = document.querySelector(".creative-photo img");
  if (photo) {
    const fallback = () => photo.closest(".creative-photo")?.classList.add("image-unavailable");
    photo.addEventListener("error", fallback);
    if (photo.complete && !photo.naturalWidth) fallback();
  }
  const progress = document.querySelector(".scroll-progress");
  const links = Array.from(document.querySelectorAll(".site-header nav a[href^='#']"));
  const sections = links.map(a => ({ a, el: document.getElementById(a.hash.slice(1)) })).filter(x => x.el);
  let frame = 0;
  function refresh() {
    frame = 0;
    const max = root.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = "scaleX(" + Math.max(0, Math.min(1, max > 0 ? window.scrollY / max : 0)) + ")";
    const marker = window.innerHeight * .42;
    let active = null;
    for (const pair of sections) if (pair.el.getBoundingClientRect().top <= marker) active = pair;
    for (const pair of sections) {
      const match = pair === active;
      pair.a.classList.toggle("active", match);
      if (match) pair.a.setAttribute("aria-current", "location"); else pair.a.removeAttribute("aria-current");
    }
  }
  function queue() { if (!frame) frame = requestAnimationFrame(refresh); }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  queue();
  let observer = null;
  const revealItems = [...document.querySelectorAll(".credentials,.section-heading,.vision-content,.venture,.theme-list article,.journey-list article,.media-row,.creative-copy,.creative-photo,.contact-panel")];
  function setup() {
    if (observer) { observer.disconnect(); observer = null; }
    root.classList.remove("motion-ready");
    revealItems.forEach(el => {el.classList.remove("reveal", "is-visible");});
    if (motion.matches || !("IntersectionObserver" in window)) return;
    try {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer?.unobserve(entry.target);
        }
      }, { rootMargin: "0px 0px -3% 0px", threshold: .04 });
      for (const el of revealItems) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) continue;
        el.classList.add("reveal");
        observer.observe(el);
      }
      root.classList.add("motion-ready");
    } catch { root.classList.remove("motion-ready"); }
  }
  setup();
  motion.addEventListener?.("change", setup);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".hero,.spotlight").forEach(el => {
      let raf = 0, x = 70, y = 30;
      el.addEventListener("pointermove", e => {
        if (motion.matches) return;
        const r = el.getBoundingClientRect(); x = ((e.clientX-r.left)/r.width)*100; y=((e.clientY-r.top)/r.height)*100;
        if (!raf) raf = requestAnimationFrame(() => { raf=0; el.style.setProperty("--x",x+"%");el.style.setProperty("--y",y+"%"); });
      }, {passive:true});
    });
  }
})();
