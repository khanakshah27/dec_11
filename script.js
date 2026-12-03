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

  // ---------- cake ----------
  $("cakeTitle").textContent = C.cake.title;
  $("cakeSub").textContent = C.cake.sub;

  function cakeSVG(n) {
    const span = Math.min(150, 34 * (n - 1)), x0 = 160 - span / 2;
    const candles = Array.from({ length: n }, (_, i) => {
      const x = n === 1 ? 160 : x0 + (span / (n - 1)) * i;
      const col = ["#f4b942", "#8fb6d9", "#d9577a", "#a7c4a0"][i % 4];
      return `<g class="candle-g" data-i="${i}" role="button" tabindex="0" aria-label="Blow out candle ${i + 1}">
        <rect x="${x - 16}" y="30" width="32" height="90" fill="transparent"/>
        <rect class="stick" x="${x - 4.5}" y="68" width="9" height="46" rx="3" fill="#fff" stroke="${col}" stroke-width="2"/>
        <path d="M${x - 4.5} 80 l9 -6 M${x - 4.5} 92 l9 -6 M${x - 4.5} 104 l9 -6" stroke="${col}" stroke-width="3" stroke-linecap="round"/>
        <path d="M${x} 68 v-5" stroke="#3b1d3a" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse class="glow" cx="${x}" cy="52" rx="20" ry="22" fill="#fde9a0" opacity=".4"/>
        <path class="flame" d="M${x} 36 C${x + 11} 49 ${x + 9} 63 ${x} 63 C${x - 9} 63 ${x - 11} 49 ${x} 36Z" fill="#f4b942"/>
        <path class="flame" d="M${x} 48 C${x + 5} 55 ${x + 4} 62 ${x} 62 C${x - 4} 62 ${x - 5} 55 ${x} 48Z" fill="#fff6c8"/>
        <circle class="smoke" cx="${x}" cy="56" r="5" fill="#b9b2b6"/>
      </g>`;
    }).join("");
    return `<svg viewBox="0 0 320 330" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="160" cy="312" rx="150" ry="14" fill="#3b1d3a" opacity=".16"/>
      <ellipse cx="160" cy="300" rx="146" ry="16" fill="#fff"/><ellipse cx="160" cy="297" rx="146" ry="14" fill="#fbd9d0"/>
      <g class="bob">
        <!-- bottom tier -->
        <rect x="42" y="214" width="236" height="84" rx="22" fill="#f6c9c1"/>
        <path d="M42 236 Q42 214 64 214 H256 Q278 214 278 236 V240 Q268 262 256 240 Q244 270 230 240 Q216 262 204 240 Q190 270 176 240 Q162 262 150 240 Q136 270 122 240 Q108 262 96 240 Q84 268 70 240 Q56 258 42 240Z" fill="#d9577a"/>
        <circle cx="62" cy="272" r="3" fill="#fff"/><circle cx="96" cy="284" r="3" fill="#f4b942"/><circle cx="238" cy="276" r="3" fill="#fff"/><circle cx="262" cy="286" r="3" fill="#a7c4a0"/><circle cx="212" cy="288" r="3" fill="#f4b942"/>
        <!-- kawaii face -->
        <ellipse cx="132" cy="268" rx="4.4" ry="5.6" fill="#3b1d3a"/><ellipse cx="188" cy="268" rx="4.4" ry="5.6" fill="#3b1d3a"/>
        <circle cx="133.6" cy="266" r="1.5" fill="#fff"/><circle cx="189.6" cy="266" r="1.5" fill="#fff"/>
        <ellipse cx="116" cy="278" rx="9" ry="5.5" fill="#f08aa6" opacity=".75"/><ellipse cx="204" cy="278" rx="9" ry="5.5" fill="#f08aa6" opacity=".75"/>
        <path d="M152 277 Q160 287 168 277" fill="none" stroke="#3b1d3a" stroke-width="2.6" stroke-linecap="round"/>
        <!-- top tier -->
        <rect x="78" y="142" width="164" height="80" rx="20" fill="#fde4ea" stroke="#f1b9c8" stroke-width="2"/>
        <path d="M78 162 Q78 142 98 142 H222 Q242 142 242 162 V166 Q232 190 220 166 Q208 194 196 166 Q184 188 172 166 Q160 196 148 166 Q136 188 124 166 Q112 192 100 166 Q90 186 78 166Z" fill="#f4b942"/>
        <circle cx="108" cy="204" r="3" fill="#d9577a"/><circle cx="140" cy="212" r="3" fill="#a7c4a0"/><circle cx="182" cy="206" r="3" fill="#d9577a"/><circle cx="214" cy="212" r="3" fill="#8fb6d9"/>
        <path d="M118 188 q4 -7 8 0 q4 -7 8 0 q-8 10 -16 0Z" fill="#d9577a"/><path d="M186 188 q4 -7 8 0 q4 -7 8 0 q-8 10 -16 0Z" fill="#d9577a"/>
        <!-- little bow on top -->
        <path d="M160 142 q-18 -14 -18 -2 q0 10 18 2 q18 8 18 -2 q0 -12 -18 2Z" fill="#d9577a" opacity=".0"/>
        ${candles}
      </g>
    </svg>`;
  }
  $("cakeArt").innerHTML = cakeSVG(C.candles);
  let lit = C.candles;
  function blow(g) {
    if (g.classList.contains("out")) return;
    g.classList.add("out"); lit--;
    if (lit === 0) finish();
  }
  document.querySelectorAll(".candle-g").forEach(g => {
    g.addEventListener("click", () => blow(g));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); blow(g); } });
  });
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

  // ---------- intro: circles drift around, then gather into the greeting ----------
  (function intro() {
    const el = $("intro");
    const done = () => {
      document.body.classList.remove("intro-on");
      el.remove();
    };
    if (reduceMotion) { done(); return; }

    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2;
    const palette = ["#d9577a", "#f4b942", "#a7c4a0", "#fbd9d0", "#8fb6d9", "#3b1d3a", "#f6c9c1"];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const dots = palette.map((color, i) => {
      const size = rnd(70, 170) * (W < 600 ? .6 : 1);
      const d = document.createElement("div");
      d.className = "dot";
      d.style.cssText = `width:${size}px;height:${size}px;background:${color};opacity:.9`;
      el.appendChild(d);
      return { d, size, color };
    });
    const hint = document.createElement("p");
    hint.className = "hint"; hint.textContent = "something lovely is coming…";
    el.appendChild(hint);

    const pos = (size, x, y) => `translate(${x - size / 2}px, ${y - size / 2}px)`;
    const anims = dots.map(({ d, size }) => {
      const pts = Array.from({ length: 4 }, () => [rnd(0, W), rnd(0, H)]);
      const frames = [
        { transform: pos(size, rnd(0, W), rnd(0, H)) },
        ...pts.map(([x, y]) => ({ transform: pos(size, x, y) })),
      ];
      return d.animate(frames, { duration: 3200, easing: "ease-in-out", fill: "forwards" });
    });

    // Stage 2: everything glides to the centre and merges into one blush circle that opens up onto the hero.
    Promise.all(anims.map(a => a.finished.catch(() => {}))).then(() => {
      hint.style.transition = "opacity .4s"; hint.style.opacity = 0;
      const gather = dots.map(({ d, size }, i) => {
        const cur = getComputedStyle(d).transform;
        return d.animate(
          [{ transform: cur }, { transform: pos(size, cx, cy) + " scale(.55)" }],
          { duration: 950, delay: i * 40, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" }
        ).finished.catch(() => {});
      });
      return Promise.all(gather);
    }).then(() => {
      const big = document.createElement("div");
      big.className = "dot";
      big.style.cssText = `width:200px;height:200px;background:#fbd9d0;transform:${pos(200, cx, cy)};z-index:2`;
      el.appendChild(big);
      dots.forEach(({ d }) => d.style.opacity = 0);
      const grow = Math.hypot(W, H) / 100;
      return big.animate(
        [{ transform: pos(200, cx, cy) + " scale(.5)" }, { transform: pos(200, cx, cy) + " scale(" + grow + ")" }],
        { duration: 800, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" }
      ).finished.catch(() => {});
    }).then(() => {
      document.body.classList.remove("intro-on");
      return el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" }).finished.catch(() => {});
    }).then(done);

    // Tap to skip.
    el.addEventListener("click", () => { anims.forEach(a => a.finish()); }, { once: true });
  })();
})();
