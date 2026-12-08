/* Daydream, option D.
   - The hero film: the phone or desktop cut, chosen once by the screen.
   - The canvas: night to dawn across the page (colour), the dawn glow over the last screen.
   - The statements: each phrase is sharp at the middle of the screen and soft and faint away from it.
   Nothing pins or hijacks the scroll. Reduced motion keeps the colours and drops the blur. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* QR, cloned from the template */
  const tpl = document.getElementById("qrSvg");
  document.querySelectorAll("[data-qr]").forEach((el) => el.appendChild(tpl.content.cloneNode(true)));

  /* Get the app: a link to the App Store, always. On a laptop, resting the pointer on it
     for a moment opens it into the QR card; a click still goes straight to the store. */
  const get = document.querySelector("[data-get]");
  const desk = matchMedia("(hover: hover) and (pointer: fine)");
  if (get) {
    let t;
    const open = (on) => { clearTimeout(t); get.classList.toggle("open", on); };
    get.addEventListener("mouseenter", () => { if (desk.matches) { clearTimeout(t); t = setTimeout(() => open(true), 160); } });
    get.addEventListener("mouseleave", () => { clearTimeout(t); t = setTimeout(() => open(false), 200); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });

    /* Out of the way once the page's own badge is on screen */
    const endGet = document.querySelector(".end-get");
    if (endGet && "IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        get.classList.toggle("away", en.isIntersecting);
        if (en.isIntersecting) open(false);
      }, { threshold: 0.2 }).observe(endGet);
    }
  }

  /* The podium: the phones rise into place once */
  const podium = document.querySelector(".podium");
  if (podium) {
    const imgs = [...podium.querySelectorAll(".shot")];
    Promise.all(imgs.map((im) => im.decode ? im.decode().catch(() => {}) : Promise.resolve()))
      .then(() => requestAnimationFrame(() => podium.classList.add("in")));
  }

  /* Hero film */
  const film = document.querySelector(".hero-film");
  if (film) {
    const phone = matchMedia("(max-aspect-ratio: 1/1)").matches;
    film.poster = phone ? film.dataset.phonePoster : film.dataset.desktopPoster;
    film.src = phone ? film.dataset.phone : film.dataset.desktop;
    if (!reduce) film.play().catch(() => {});
    else film.removeAttribute("autoplay");
  }

  /* Canvas colour stops, top of page to bottom */
  const stops = [[7, 6, 26], [9, 7, 30], [16, 9, 30], [26, 12, 22]];
  const canvas = document.querySelector(".canvas");
  const dawn = document.querySelector(".dawn");
  const end = document.querySelector(".end");
  const meta = document.querySelector('meta[name="theme-color"]');
  const phrases = [...document.querySelectorAll(".line span")];

  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  let ticking = false;
  function frame() {
    ticking = false;
    const vh = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const p = clamp(scrollY / max, 0, 1) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(p));
    const c = mix(stops[i], stops[i + 1], p - i);
    const rgb = `rgb(${c[0]},${c[1]},${c[2]})`;
    canvas.style.background = rgb;
    if (meta) meta.content = rgb;

    const er = end.getBoundingClientRect();
    dawn.style.opacity = clamp(1 - er.top / vh, 0, 1).toFixed(3);

    for (const s of phrases) {
      const r = s.getBoundingClientRect();
      const d = (r.top + r.height / 2 - vh / 2) / (vh / 2); /* -1 top, 0 middle, 1 bottom */
      const a = Math.abs(d);
      const k = clamp((a - 0.28) / 0.6, 0, 1); /* sharp within the middle band */
      s.style.opacity = (1 - k * 0.85).toFixed(3);
      if (!reduce) {
        s.style.filter = k > 0.01 ? `blur(${(k * 14).toFixed(1)}px)` : "none";
        s.style.transform = `translateY(${(Math.sign(d) * k * 18).toFixed(1)}px)`;
      }
    }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req);
  frame();
})();
