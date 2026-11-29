// Progressive reveal of the approved LP v2, kept as plain JS source so the very
// same code runs (1) inline in the server HTML, before first paint, exactly like
// the preview's end-of-body script, and (2) from <LandingMotion /> after a
// client-side navigation, when inline scripts do not execute.
// Content is visible by default; .js-reveal-ready on .lp-v2 opts into motion.
// The cleanup is stored on the root as __lpv2Reveal and doubles as an "already booted" flag.
export const REVEAL_BOOT_SCRIPT = `(function () {
  var root = document.querySelector(".lp-v2");
  if (!root || root.__lpv2Reveal) return;
  var noop = function () {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    root.__lpv2Reveal = noop;
    return;
  }
  root.classList.add("js-reveal-ready");
  requestAnimationFrame(function () {
    var hero = root.querySelector("#hero");
    if (hero) hero.classList.add("hero-entered");
  });
  var els = Array.prototype.slice.call(root.querySelectorAll("[data-reveal]"));
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (el) { io.observe(el); });
  var revealVisible = function () {
    els.forEach(function (el) {
      if (el.classList.contains("is-visible")) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 1.08) {
        el.classList.add("is-visible");
        io.unobserve(el);
      }
    });
  };
  window.addEventListener("scroll", revealVisible, { passive: true });
  var timer = window.setTimeout(revealVisible, 900);
  root.__lpv2Reveal = function () {
    io.disconnect();
    window.removeEventListener("scroll", revealVisible);
    window.clearTimeout(timer);
  };
})();`;

export type RevealRoot = HTMLElement & { __lpv2Reveal?: () => void };
