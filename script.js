// The Reading — small interactions (menu, trailer, gallery lightbox)

// Paste the trailer link here when it is ready (YouTube/Vimeo embed URL or an .mp4 file).
// Example: "https://www.youtube.com/embed/VIDEO_ID?autoplay=1"
const TRAILER_URL = "https://www.youtube.com/embed/6pE4rDPaJ98?autoplay=1&rel=0";

(function () {
  // ----- Menu -----
  const menu = document.getElementById("menu");
  const menuBtn = document.querySelector(".menu-btn");
  const menuClose = document.querySelector(".menu-close");

  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) menu.querySelector("a").focus();
    else menuBtn.focus();
  }
  menuBtn.addEventListener("click", () => setMenu(true));
  menuClose.addEventListener("click", () => setMenu(false));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      menu.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
  });

  // ----- Trailer -----
  const trailer = document.querySelector(".trailer");
  const trailerBtn = document.querySelector(".trailer-btn");
  trailerBtn.addEventListener("click", () => {
    if (!TRAILER_URL) return;
    let el;
    if (/\.(mp4|webm|mov)(\?|$)/i.test(TRAILER_URL)) {
      el = document.createElement("video");
      el.src = TRAILER_URL;
      el.controls = true;
      el.autoplay = true;
      el.playsInline = true;
    } else {
      el = document.createElement("iframe");
      el.src = TRAILER_URL;
      el.title = "The Reading trailer";
      el.allow = "autoplay; fullscreen; picture-in-picture";
      el.allowFullscreen = true;
    }
    trailerBtn.remove();
    trailer.appendChild(el);
  });

  // ----- Scroll fade-in -----
  // Only content that starts below the fold fades in; what is visible on load shows at once.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const targets = document.querySelectorAll([
      ".synopsis .rule", ".poster-wrap", ".synopsis-text",
      ".section-header", ".card", ".section-rule",
      ".g-item", ".gallery-action", ".credit", ".footer"
    ].join(","));
    const fold = window.innerHeight;
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < fold) return; // already on screen
      // stagger siblings that come into view together (gallery photos, cards)
      const group = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(".g-item, .card")) : [];
      const i = group.indexOf(el);
      if (i > 0) el.style.setProperty("--reveal-delay", (i * 0.12) + "s");
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  // ----- Gallery lightbox -----
  const items = Array.from(document.querySelectorAll(".g-item"));
  const lb = document.querySelector(".lightbox");
  const lbImg = lb.querySelector(".lb-img");
  let index = 0;
  let lastFocus = null;

  function show(i) {
    index = (i + items.length) % items.length;
    const img = items[index].querySelector("img");
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  items.forEach((btn, i) => btn.addEventListener("click", () => open(i)));
  document.querySelector("[data-open-gallery]").addEventListener("click", () => open(0));
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(index - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(index + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });

  document.addEventListener("keydown", (e) => {
    if (!lb.hidden) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    } else if (!menu.hidden && e.key === "Escape") {
      setMenu(false);
    }
  });
})();
