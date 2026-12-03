(() => {
  const C = window.CONTENT;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.title = `Happy Birthday, ${C.name}!`;

  // ---------- hero ----------
  $("eyebrow").textContent = C.hero.eyebrow;
  $("who").textContent = C.name;
  $("lede").textContent = C.hero.line;

  function nextBirthday(now) {
    const { month, day } = C.birthday;
    let d = new Date(now.getFullYear(), month - 1, day);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (d < startOfToday) d = new Date(now.getFullYear() + 1, month - 1, day);
    return d;
  }

  function tick() {
    const now = new Date();
    const target = nextBirthday(now);
    const box = $("countdown");
    if (target.getMonth() === now.getMonth() && target.getDate() === now.getDate()) {
      box.innerHTML = `<span class="today">It's today! 🎉</span>`;
      return;
    }
    const diff = target - now;
    const parts = [
      [Math.floor(diff / 864e5), "days"],
      [Math.floor(diff / 36e5) % 24, "hours"],
      [Math.floor(diff / 6e4) % 60, "mins"],
      [Math.floor(diff / 1e3) % 60, "secs"],
    ];
    box.innerHTML = parts.map(([n, l]) => `<div class="unit"><b>${n}</b><small>${l}</small></div>`).join("");
  }
  tick();
  setInterval(tick, 1000);

  // ---------- confetti ----------
  const cv = $("confetti"), ctx = cv.getContext("2d");
  let pieces = [], raf = null;
  const colors = ["#d9577a", "#f4b942", "#a7c4a0", "#fbd9d0", "#3b1d3a", "#ffffff"];
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  addEventListener("resize", resize); resize();

  function burst(x = innerWidth / 2, y = innerHeight / 3, n = 160) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
      pieces.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: colors[(Math.random() * colors.length) | 0], life: 0 });
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    pieces = pieces.filter(p => p.y < cv.height + 20 && p.life < 300);
    for (const p of pieces) {
      p.vy += .25; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
    raf = pieces.length ? requestAnimationFrame(frame) : null;
  }
  $("partyBtn").addEventListener("click", e => {
    const r = e.target.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 200);
    setTimeout(() => burst(innerWidth * .2, innerHeight * .4, 90), 250);
    setTimeout(() => burst(innerWidth * .8, innerHeight * .4, 90), 450);
  });
  const t = new Date();
  if (t.getDate() === C.birthday.day && t.getMonth() === C.birthday.month - 1) setTimeout(() => burst(), 800);

  // ---------- album + lightbox ----------
  const grid = $("albumGrid");
  C.photos.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "polaroid reveal";
    b.innerHTML = `<div class="ph placeholder"><span>${esc(p.caption)}</span></div><div class="cap">${esc(p.caption)}</div>`;
    const ph = b.firstElementChild;
    const img = new Image();
    img.onload = () => { ph.classList.remove("placeholder"); ph.innerHTML = ""; ph.style.backgroundImage = `url("${p.src}")`; p.ok = true; };
    img.src = p.src;
    b.addEventListener("click", () => openLb(i));
    grid.appendChild(b);
  });

  let cur = 0;
  const lb = $("lightbox");
  function showLb() {
    const p = C.photos[cur];
    const el = $("lbImg");
    el.style.backgroundImage = p.ok ? `url("${p.src}")` : "none";
    el.textContent = p.ok ? "" : "your photo here";
    $("lbCap").textContent = p.caption;
  }
  function openLb(i) { cur = i; showLb(); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
  const step = d => { cur = (cur + d + C.photos.length) % C.photos.length; showLb(); };
  $("lbClose").onclick = closeLb;
  $("lbPrev").onclick = () => step(-1);
  $("lbNext").onclick = () => step(1);
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });

  // ---------- recipe ----------
  const R = C.recipe;
  $("recipeCard").innerHTML = `
    <h2>${esc(R.title)}</h2>
    <div class="meta"><span>${esc(R.serves)}</span><span>${esc(R.time)}</span></div>
    <h3>Ingredients</h3><ul>${R.ingredients.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
    <h3>Method</h3><ol>${R.method.map(i => `<li>${esc(i)}</li>`).join("")}</ol>
    <p class="note">${esc(R.note)}</p>`;
  $("recipeCard").classList.add("reveal");

  // ---------- wrapped ----------
  $("wrappedTitle").textContent = C.wrapped.title;
  $("wrappedSub").textContent = C.wrapped.sub;
  $("stats").innerHTML = C.wrapped.stats.map(s =>
    `<div class="stat reveal"><b data-n="${Number(s.n)}">0</b><span>${esc(s.label)}</span></div>`).join("");

  function countUp(el) {
    const n = +el.dataset.n, dur = reduceMotion ? 0 : 1400, t0 = performance.now();
    (function s(t) {
      const k = dur ? Math.min((t - t0) / dur, 1) : 1;
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(s);
    })(t0);
  }

  // ---------- palette ----------
  $("paletteTitle").textContent = C.palette.title;
  $("paletteSub").textContent = C.palette.sub;
  $("swatches").innerHTML = C.palette.swatches.map(w =>
    `<div class="swatch reveal"><i style="background:${esc(w.color)}"></i><b>${esc(w.name)}</b><span>${esc(w.text)}</span></div>`).join("");

  // ---------- receipt ----------
  const RC = C.receipt;
  $("receiptTitle").textContent = RC.title;
  $("receiptSub").textContent = RC.sub;
  $("receiptPaper").innerHTML = `
    <h3>${esc(RC.store)}</h3><p class="small">${esc(new Date().getFullYear())} &middot; Dec ${esc(C.birthday.day)}</p>
    <div class="rule"></div>
    ${RC.items.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><em>${esc(b)}</em></div>`).join("")}
    <div class="rule"></div><p class="total">${esc(RC.total)}</p>
    <p class="small">${esc(RC.footer)}</p>`;

  // ---------- letters ----------
  $("lettersTitle").textContent = C.letters.title;
  $("lettersSub").textContent = C.letters.sub;
  const envs = $("envelopes");
  C.letters.items.forEach(it => {
    const b = document.createElement("button");
    b.className = "env reveal";
    b.innerHTML = `<span>${esc(it.tag)}</span>`;
    b.onclick = () => {
      $("letterTag").textContent = "Open when " + it.tag + "…";
      $("letterText").textContent = it.text;
      $("letterSign").textContent = "— " + C.from;
      $("letterModal").hidden = false;
    };
    envs.appendChild(b);
  });
  const lm = $("letterModal");
  $("letterClose").onclick = () => lm.hidden = true;
  lm.addEventListener("click", e => { if (e.target === lm) lm.hidden = true; });

  // ---------- story ----------
  $("storyTitle").textContent = C.story.title;
  $("timeline").innerHTML = C.story.chapters.map(c =>
    `<li class="reveal"><div class="when">${esc(c.when)}</div><p>${esc(c.text)}</p></li>`).join("");

  // ---------- cake ----------
  $("cakeTitle").textContent = C.cake.title;
  $("cakeSub").textContent = C.cake.sub;
  let lit = C.candles;
  for (let i = 0; i < C.candles; i++) {
    const c = document.createElement("button");
    c.className = "candle";
    c.setAttribute("aria-label", "Blow out candle " + (i + 1));
    c.onclick = () => {
      if (c.classList.contains("out")) return;
      c.classList.add("out"); lit--;
      if (lit === 0) finish();
    };
    $("candles").appendChild(c);
  }
  function finish() {
    $("wish").textContent = C.cake.done;
    $("finaleHead").textContent = `${C.finale.heading}, ${C.name}!`;
    $("finaleMsg").textContent = C.finale.message;
    $("sign").textContent = "With all my love, " + C.from;
    $("finale").hidden = false;
    burst(innerWidth / 2, innerHeight / 2, 260);
    setTimeout(() => burst(innerWidth * .25, innerHeight / 3, 120), 300);
    setTimeout(() => burst(innerWidth * .75, innerHeight / 3, 120), 600);
    $("finale").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  // ---------- keyboard ----------
  addEventListener("keydown", e => {
    if (e.key === "Escape") { closeLb(); lm.hidden = true; }
    if (!lb.hidden && e.key === "ArrowLeft") step(-1);
    if (!lb.hidden && e.key === "ArrowRight") step(1);
  });

  // ---------- scroll reveal ----------
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      const num = en.target.querySelector("b[data-n]");
      if (num) countUp(num);
      io.unobserve(en.target);
    });
  }, { threshold: .15 });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 80 + "ms";
    io.observe(el);
  });
})();
