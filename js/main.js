/* =========================================================
   CHL BARBER — configuração e interações
   Edite só o bloco CONFIG para trocar contato e endereço.
   ========================================================= */
const CONFIG = {
  whatsapp: "5521991255423",          // DDI + DDD + número, só dígitos
  whatsappLabel: "(21) 99125-5423",
  instagram: "chl_barberr",
  address: "R. Sd. João Franco, 52 — Anchieta\nRio de Janeiro — RJ, 21655-640",
  mapsQuery: "R. Sd. João Franco, 52 - Anchieta, Rio de Janeiro - RJ, 21655-640", // mapa e "Como chegar"
  hours: "Por ordem de chegada\nHora marcada exclusiva para assinantes",
};

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.documentElement.classList.remove("no-js");
  document.body.classList.add("is-loading");

  /* ---------- Links de contato ---------- */
  const wa = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  $$("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa)));
  $$("[data-wa-plan]").forEach((a) => {
    a.href = wa(
      `Olá, Claudio! Vim pelo site e quero assinar o *Plano ${a.dataset.waPlan}* (${a.dataset.price}/mês) da CHL Barber. Como faço para começar?`
    );
  });
  $$("[data-ig]").forEach((a) => (a.href = `https://www.instagram.com/${CONFIG.instagram}/`));
  $$("[data-phone-label]").forEach((el) => (el.textContent = CONFIG.whatsappLabel));
  $$("[data-address]").forEach((el) => (el.textContent = CONFIG.address));
  $$("[data-hours]").forEach((el) => (el.textContent = CONFIG.hours));
  const q = encodeURIComponent(CONFIG.mapsQuery);
  $$("[data-directions]").forEach((a) => (a.href = `https://www.google.com/maps/dir/?api=1&destination=${q}`));
  $$("[data-map]").forEach((f) => (f.src = `https://maps.google.com/maps?q=${q}&z=15&output=embed`));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Preloader ---------- */
  const start = performance.now();
  const ready = () => {
    const wait = Math.max(0, 1300 - (performance.now() - start));
    setTimeout(() => {
      $("#preloader")?.classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      revealInView();
    }, reduce ? 0 : wait);
  };
  if (document.readyState === "complete") ready();
  else addEventListener("load", ready, { once: true });
  setTimeout(ready, 4000); // segurança se alguma imagem demorar

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }),
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );
  function revealInView() { $$("[data-reveal]").forEach((el) => io.observe(el)); }

  /* ---------- Nav: fundo, esconder ao rolar, link ativo ---------- */
  const nav = $("#nav");
  const floatBtns = $(".float");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 30);
    const menuOpen = $("#mobileMenu").classList.contains("is-open");
    if (!menuOpen && y > 600 && y > lastY + 4) nav.classList.add("is-hidden");
    if (menuOpen || y <= 600 || y < lastY - 4) nav.classList.remove("is-hidden");
    // botão flutuante só aparece quando o menu (que já tem o WhatsApp) está escondido
    floatBtns.classList.toggle("is-visible", nav.classList.contains("is-hidden"));
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const links = $$(".nav__links a");
  const sectionIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${e.target.id}`));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main section[id]").forEach((s) => sectionIO.observe(s));

  /* ---------- Menu mobile ---------- */
  const burger = $("#burger");
  const mmenu = $("#mobileMenu");
  const setMenu = (open) => {
    mmenu.classList.toggle("is-open", open);
    mmenu.setAttribute("aria-hidden", String(!open));
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!mmenu.classList.contains("is-open")));
  $$("#mobileMenu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* ---------- Abas da tabela de preços ---------- */
  const tabs = $$(".tabs__btn");
  const ink = $(".tabs__ink");
  const moveInk = (btn) => {
    ink.style.width = `${btn.offsetWidth}px`;
    ink.style.transform = `translateX(${btn.offsetLeft}px)`;
  };
  const selectTab = (btn) => {
    tabs.forEach((t) => {
      const on = t === btn;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = $(`#tab-${t.dataset.tab}`);
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    moveInk(btn);
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus(); selectTab(next);
    });
  });
  const initInk = () => moveInk($(".tabs__btn.is-active"));
  addEventListener("resize", initInk);
  document.fonts?.ready.then(initInk);
  initInk();

  if (reduce) return; // daqui pra baixo, só efeitos de movimento

  /* ---------- Parallax leve ---------- */
  const para = $$("[data-parallax]");
  let ticking = false;
  const parallax = () => {
    const vh = innerHeight;
    para.forEach((el) => {
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2 - vh / 2;
      el.style.translate = `0 ${(mid * parseFloat(el.dataset.parallax)).toFixed(1)}px`;
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
  parallax();

  if (!finePointer) return; // efeitos de mouse só em desktop

  /* ---------- Cards dos planos com tilt 3D ---------- */
  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - py) * 8).toFixed(2)}deg`);
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  /* ---------- Botões magnéticos ---------- */
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
  });

  /* ---------- Cursor dourado ---------- */
  const cursor = $(".cursor");
  const dot = $(".cursor__dot");
  const ring = $(".cursor__ring");
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
  });
  const loop = () => {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
  document.addEventListener("pointerover", (e) => {
    cursor.classList.toggle("is-hover", !!e.target.closest("a, button, .plan"));
  });
  document.addEventListener("pointerleave", () => { mx = my = -100; });
})();
