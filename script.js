(() => {
  const C = window.CONTENT;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const COLORS = ["#ff6f81", "#ffc94a", "#9fd8bd", "#8ccdf0", "#ffb3c6", "#ffdcc8", "#ffffff"];

  document.title = `Happy Birthday, ${C.name}!`;

  // ---------- hero ----------
  $("eyebrow").textContent = C.hero.eyebrow;
  $("who").textContent = C.name;
  $("lede").textContent = C.hero.line;

  // ---------- confetti ----------
  const cv = $("confetti"), ctx = cv.getContext("2d");
  let pieces = [], raf = null;
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  addEventListener("resize", resize); resize();

  function burst(x = innerWidth / 2, y = innerHeight / 3, n = 160) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
      pieces.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0], life: 0 });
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
  const today = new Date();
  if (today.getDate() === C.birthday.day && today.getMonth() === C.birthday.month - 1) setTimeout(() => burst(), 2500);

  // ---------- scroll progress + paint-dot trail ----------
  const bar = $("progress");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  if (finePointer && !reduceMotion) {
    let last = 0;
    addEventListener("pointermove", e => {
      const now = performance.now();
      if (now - last < 45 || e.pointerType === "touch") return;
      last = now;
      const d = document.createElement("span");
      const s = 8 + Math.random() * 12;
      d.className = "trail";
      d.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${s}px;height:${s}px;background:${COLORS[(Math.random() * 5) | 0]}`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 900);
    });
  }

  // ---------- album + lightbox ----------
  const grid = $("albumGrid");
  C.photos.forEach((p, i) => {
    const w = document.createElement("div");
    w.className = "pw reveal"; w.dataset.anim = "pop"; w.style.setProperty("--rot", (i % 2 ? 8 : -8) + "deg");
    const b = document.createElement("button");
    b.className = "polaroid";
    b.innerHTML = `<div class="ph placeholder"><span>${esc(p.caption)}</span></div><div class="cap">${esc(p.caption)}</div>`;
    const ph = b.firstElementChild;
    const img = new Image();
    img.onload = () => { ph.classList.remove("placeholder"); ph.innerHTML = ""; ph.style.backgroundImage = `url("${p.src}")`; p.ok = true; };
    img.src = p.src;
    b.addEventListener("click", () => openLb(i));
    w.appendChild(b);
    grid.appendChild(w);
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

  // ---------- the painting ----------
  const PW = 800, PH = 1000;
  const pc = $("paint"), pctx = pc.getContext("2d");
  pc.width = PW; pc.height = PH;
  $("canvasTitle").textContent = C.canvas.title;
  $("canvasSub").textContent = C.canvas.sub;
  $("signature").textContent = C.canvas.signature;
  const board = $("board"), brushEl = $("brush"), brushTip = $("brushTip");
  const dabs = [...document.querySelectorAll(".dab")];
  const dabRGB = dabs.map(d => {
    const h = getComputedStyle(d).getPropertyValue("--c").trim().replace("#", "");
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  });
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = v => Math.max(0, Math.min(255, v | 0));

  const loadImage = urls => new Promise(res => {
    let i = 0;
    const next = () => {
      if (i >= urls.length) return res(null);
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = next;
      img.src = urls[i++];
    };
    next();
  });

  // A pretty stand-in scene, used until her portrait is added to /images.
  function sampleScene() {
    const c = document.createElement("canvas"); c.width = PW; c.height = PH;
    const g = c.getContext("2d");
    const sky = g.createLinearGradient(0, 0, 0, PH * .7);
    sky.addColorStop(0, "#9fd5f0"); sky.addColorStop(.6, "#ffd9c7"); sky.addColorStop(1, "#ffe9a8");
    g.fillStyle = sky; g.fillRect(0, 0, PW, PH);
    const glow = g.createRadialGradient(560, 300, 10, 560, 300, 220);
    glow.addColorStop(0, "#fff7c9"); glow.addColorStop(1, "rgba(255,247,201,0)");
    g.fillStyle = glow; g.fillRect(0, 0, PW, PH);
    g.fillStyle = "#ffcf4d"; g.beginPath(); g.arc(560, 300, 92, 0, 7); g.fill();
    [["#bfe8d2", 640, 120], ["#9fd8bd", 700, 150], ["#7fc8a6", 780, 170]].forEach(([col, y, r], i) => {
      g.fillStyle = col; g.beginPath(); g.ellipse(180 + i * 260, y + 120, 520, r + 100, 0, 0, 7); g.fill();
    });
    const flower = (x, y, r, petal, centre) => {
      g.strokeStyle = "#5fae88"; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rand(-40, 40), y + 200, x + rand(-30, 30), PH); g.stroke();
      g.fillStyle = petal;
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * Math.PI * 2;
        g.beginPath(); g.ellipse(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .55, r * .3, a, 0, 7); g.fill();
      }
      g.fillStyle = centre; g.beginPath(); g.arc(x, y, r * .42, 0, 7); g.fill();
    };
    flower(200, 640, 90, "#ff6f81", "#ffe08a"); flower(400, 560, 110, "#ffb3c6", "#ffc94a");
    flower(610, 680, 85, "#fff4d6", "#ff9d5c"); flower(110, 800, 62, "#8ccdf0", "#fff4d6");
    flower(710, 860, 70, "#ff8fa3", "#ffe08a"); flower(330, 800, 70, "#ffc94a", "#ff6f81");
    return c;
  }

  let source = null, usedSample = false;
  async function getSource() {
    if (source) return source;
    const img = await loadImage(C.canvas.images);
    let c = document.createElement("canvas"); c.width = PW; c.height = PH;
    let ok = false;
    if (img) {
      const r = Math.max(PW / img.width, PH / img.height), w = img.width * r, h = img.height * r;
      const g = c.getContext("2d");
      g.drawImage(img, (PW - w) / 2, (PH - h) * .3, w, h); // favour the top, where faces are
      try { g.getImageData(0, 0, 1, 1); ok = true; } catch (e) { /* file:// blocks reading pixels */ }
    }
    if (!ok) {
      c = sampleScene(); // fresh canvas: the one above may be tainted
      usedSample = true;
      $("paintHint").textContent = img
        ? "Her photo is found, but browsers block it when the page is opened as a file. It will paint once the site is online (or run: python3 -m http.server)."
        : `Showing a sample painting. Add her photo as ${C.canvas.images[0]} to paint her portrait.`;
    }
    return (source = c);
  }

  function makeSampler(src, scale) {
    const w = Math.ceil(PW / scale), h = Math.ceil(PH / scale);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    const px = (X, Y) => {
      const i = (Math.min(h - 1, Math.max(0, Y | 0)) * w + Math.min(w - 1, Math.max(0, X | 0))) * 4;
      return [d[i], d[i + 1], d[i + 2]];
    };
    return {
      at: (X, Y) => px(X / scale, Y / scale),
      lum: (X, Y) => { const p = px(X / scale, Y / scale); return .3 * p[0] + .59 * p[1] + .11 * p[2]; },
    };
  }

  // Big, loose strokes first, then ever finer ones only where the picture still differs.
  const LAYERS = [{ s: 64, dur: 1.4 }, { s: 38, dur: 1.9 }, { s: 22, dur: 2.3 }, { s: 12, dur: 2.3 }, { s: 6, dur: 1.9 }];
  function planStrokes(src) {
    let prev = null;
    return LAYERS.map(L => {
      const smp = makeSampler(src, Math.max(1, L.s / 3));
      const list = [], gap = L.s * .72;
      for (let y = -gap / 2; y < PH + gap; y += gap) for (let x = -gap / 2; x < PW + gap; x += gap) {
        const px = x + rand(-.4, .4) * gap, py = y + rand(-.4, .4) * gap;
        const c = smp.at(px, py);
        if (prev) {
          const p = prev.at(px, py);
          if (Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]) < 26) continue;
        }
        const e = L.s * .35;
        const gx = smp.lum(px + e, py) - smp.lum(px - e, py), gy = smp.lum(px, py + e) - smp.lum(px, py - e);
        const ang = Math.hypot(gx, gy) > 6 ? Math.atan2(gy, gx) + Math.PI / 2 : -.7 + rand(-.4, .4);
        list.push({ x: px, y: py, c, ang, s: L.s * rand(.85, 1.25) });
      }
      for (let i = list.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
      prev = smp;
      return { dur: L.dur, list };
    });
  }

  function dab(s) {
    const len = s.s * rand(1.5, 2.6), dx = Math.cos(s.ang) * len / 2, dy = Math.sin(s.ang) * len / 2, j = () => rand(-9, 9);
    pctx.globalAlpha = rand(.88, 1);
    pctx.strokeStyle = `rgb(${clamp(s.c[0] + j())},${clamp(s.c[1] + j())},${clamp(s.c[2] + j())})`;
    pctx.lineWidth = s.s; pctx.lineCap = "round";
    pctx.beginPath(); pctx.moveTo(s.x - dx, s.y - dy);
    pctx.quadraticCurveTo(s.x + dy * .25, s.y - dx * .25, s.x + dx, s.y + dy);
    pctx.stroke();
  }

  function followBrush(s) {
    brushEl.style.left = (s.x / PW * 100) + "%";
    brushEl.style.top = (s.y / PH * 100) + "%";
    const col = `rgb(${s.c[0]},${s.c[1]},${s.c[2]})`;
    brushTip.setAttribute("fill", col);
    let best = 0, bd = 1e9;
    dabRGB.forEach((d, i) => { const dist = Math.hypot(d[0] - s.c[0], d[1] - s.c[1], d[2] - s.c[2]); if (dist < bd) { bd = dist; best = i; } });
    dabs.forEach((d, i) => d.classList.toggle("hot", i === best));
  }

  let token = 0, painted = false;
  const paintBtn = $("paintBtn");
  function clearCanvas() { pctx.globalAlpha = 1; pctx.fillStyle = "#fffdf8"; pctx.fillRect(0, 0, PW, PH); }

  async function paint() {
    const me = ++token;
    painted = true;
    board.classList.remove("done"); board.classList.add("started", "painting");
    paintBtn.textContent = "Painting…"; paintBtn.disabled = true;
    clearCanvas();
    const src = await getSource();
    if (me !== token) return;
    const plans = planStrokes(src);

    if (reduceMotion) {
      plans.forEach(p => p.list.forEach(dab));
    } else {
      for (const L of plans) {
        let i = 0;
        const t0 = performance.now();
        await new Promise(res => {
          const tick = () => {
            if (me !== token) return res();
            const f = Math.min(1, (performance.now() - t0) / (L.dur * 1000));
            const target = Math.floor(L.list.length * f);
            while (i < target) { dab(L.list[i]); followBrush(L.list[i]); i++; }
            if (f >= 1) { while (i < L.list.length) dab(L.list[i++]); return res(); }
            requestAnimationFrame(tick);
          };
          tick();
        });
        if (me !== token) return;
      }
    }
    board.classList.remove("painting"); board.classList.add("done");
    dabs.forEach(d => d.classList.remove("hot"));
    paintBtn.disabled = false; paintBtn.textContent = "Paint it again 🎨";
    const r = board.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 140);
  }
  paintBtn.addEventListener("click", paint);
  clearCanvas();
  getSource(); // warm up so painting starts instantly

  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting && !painted) { setTimeout(() => { if (!painted) paint(); }, 600); o.disconnect(); }
  }, { threshold: .55 }).observe(board);

  // ---------- wrapped ----------
  $("wrappedTitle").textContent = C.wrapped.title;
  $("wrappedSub").textContent = C.wrapped.sub;
  $("stats").innerHTML = C.wrapped.stats.map(s =>
    `<div class="stat reveal" data-anim="flip"><b data-n="${Number(s.n)}">0</b><span>${esc(s.label)}</span></div>`).join("");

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
  const stage = $("bottleStage"), bottlesEl = $("bottles"), writing = $("writing"), words = $("words"), wSwash = $("wSwash"), fbrush = $("fbrush"), fbTip = $("fbTip");
  const bottleSVG = w => `<svg viewBox="0 0 120 214" aria-hidden="true">
    <g class="inbrush"><g transform="rotate(8 60 128)">
      <rect x="55" y="-40" width="10" height="132" rx="5" fill="#f2c88f"/>
      <rect x="53.5" y="86" width="13" height="20" rx="2.5" fill="#cfd8de"/>
      <path d="M54 104 L66 104 L64 132 Q60 140 56 132Z" fill="${esc(w.color)}"/>
    </g></g>
    <path d="M16 118 Q38 110 60 118 T104 118 V184 a22 22 0 0 1 -22 22 H38 a22 22 0 0 1 -22 -22 Z" fill="${esc(w.color)}" opacity=".96"/>
    <path d="M38 46 H82 V74 Q104 80 104 104 V184 a22 22 0 0 1 -22 22 H38 a22 22 0 0 1 -22 -22 V104 Q16 80 38 74 Z" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.95)" stroke-width="3"/>
    <ellipse cx="60" cy="46" rx="22" ry="6" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.95)" stroke-width="2.5"/>
    <path d="M26 112 V176" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round"/>
    <rect x="26" y="148" width="68" height="36" rx="5" fill="#fffdf8" opacity=".96"/>
    <text class="bl-name" x="60" y="173" text-anchor="middle" font-size="18" fill="#2f3e4e">${esc(w.name)}</text>
  </svg>`;
  C.palette.swatches.forEach((w, i) => {
    const b = document.createElement("button");
    b.className = "bottle";
    b.style.setProperty("--c", w.color);
    b.setAttribute("aria-label", `${w.name}: tap to read`);
    b.innerHTML = bottleSVG(w);
    b.addEventListener("click", () => writeWith(i, b));
    const wrap = document.createElement("div");
    wrap.className = "bw reveal"; wrap.dataset.anim = "drop";
    wrap.appendChild(b); bottlesEl.appendChild(wrap);
  });

  let swishAnims = [], swishTok = 0;
  const swashPath = wSwash.querySelector("path");
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clip = (el, pct) => { el.style.clipPath = `inset(0 ${pct}% 0 0)`; };

  async function writeWith(i, bottle) {
    const w = C.palette.swatches[i], me = ++swishTok;
    swishAnims.forEach(a => a.cancel()); swishAnims = [];
    document.querySelectorAll(".bottle").forEach(b => b.classList.remove("lent", "active"));
    swashPath.setAttribute("stroke", w.color); fbTip.setAttribute("fill", w.color);
    words.classList.remove("idle"); words.textContent = w.text;

    if (reduceMotion) { clip(wSwash, 0); clip(words, 0); bottle.classList.add("active"); return; }
    clip(wSwash, 100); clip(words, 100);
    bottle.classList.add("lent", "active");

    const sr = stage.getBoundingClientRect(), br = bottle.getBoundingClientRect(), wr = writing.getBoundingClientRect();
    const k = Math.max(br.width / 120, .75) * 1.25, fw = 44 * k, fh = 176 * k;
    fbrush.style.width = fw + "px"; fbrush.style.height = fh + "px";
    const at = (x, y, a) => `translate(${x - fw / 2}px, ${y - fh}px) rotate(${a}deg)`;
    const tip = { x: br.left - sr.left + br.width * .51, y: br.top - sr.top + br.height * .645 };
    const L = wr.left - sr.left + wr.width * .08, R = wr.left - sr.left + wr.width * .92;
    const cy = wr.top - sr.top + wr.height * .52;
    const run = (el, frames, opts) => { const a = el.animate(frames, { fill: "forwards", ...opts }); swishAnims.push(a); return a.finished.catch(() => "cancelled"); };
    const sweep = (y, amp, n = 28) => Array.from({ length: n + 1 }, (_, t) => {
      const f = t / n;
      return { transform: at(L + (R - L) * f, y + Math.sin(f * Math.PI * 3) * amp, 30 + Math.sin(f * Math.PI * 4) * 5) };
    });

    fbrush.style.opacity = 1;
    // 1. lift out of the bottle and arc over to the strip
    let r = await run(fbrush, [{ transform: at(tip.x, tip.y, 8) }, { transform: at((tip.x + L) / 2, Math.min(tip.y, cy) - 90, 20), offset: .5 }, { transform: at(L, cy, 30) }], { duration: 650, easing: "ease-in-out" });
    if (me !== swishTok) return;
    // 2. the swish: a stripe of paint
    await Promise.all([run(fbrush, sweep(cy, 9), { duration: 800, easing: "cubic-bezier(.4,0,.2,1)" }),
      run(wSwash, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], { duration: 800, easing: "cubic-bezier(.4,0,.2,1)" })]);
    if (me !== swishTok) return;
    // 3. lift and glide back to the start
    await run(fbrush, [{ transform: at(R, cy, 30) }, { transform: at((L + R) / 2, cy - 70, 38), offset: .5 }, { transform: at(L, cy - 4, 30) }], { duration: 450, easing: "ease-in-out" });
    if (me !== swishTok) return;
    // 4. write the words
    await Promise.all([run(fbrush, sweep(cy - 4, 6, 40), { duration: 1500, easing: "cubic-bezier(.45,0,.3,1)" }),
      run(words, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], { duration: 1500, easing: "cubic-bezier(.45,0,.3,1)" })]);
    if (me !== swishTok) return;
    // 5. back into its bottle
    await run(fbrush, [{ transform: at(R, cy, 30) }, { transform: at((tip.x + R) / 2, Math.min(tip.y, cy) - 90, 20), offset: .5 }, { transform: at(tip.x, tip.y, 8) }], { duration: 650, easing: "ease-in-out" });
    if (me !== swishTok) return;
    fbrush.style.opacity = 0;
    bottle.classList.remove("lent");
  }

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
  C.letters.items.forEach((it, i) => {
    const b = document.createElement("button");
    b.className = "env reveal"; b.dataset.anim = i % 2 ? "flyr" : "flyl";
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
      const col = ["#ffc94a", "#8ccdf0", "#ff6f81", "#9fd8bd"][i % 4];
      return `<g class="candle-g" data-i="${i}" role="button" tabindex="0" aria-label="Blow out candle ${i + 1}">
        <rect x="${x - 16}" y="30" width="32" height="90" fill="transparent"/>
        <rect class="stick" x="${x - 4.5}" y="68" width="9" height="46" rx="3" fill="#fff" stroke="${col}" stroke-width="2"/>
        <path d="M${x - 4.5} 80 l9 -6 M${x - 4.5} 92 l9 -6 M${x - 4.5} 104 l9 -6" stroke="${col}" stroke-width="3" stroke-linecap="round"/>
        <path d="M${x} 68 v-5" stroke="#2f3e4e" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse class="glow" cx="${x}" cy="52" rx="20" ry="22" fill="#fde9a0" opacity=".4"/>
        <path class="flame" d="M${x} 36 C${x + 11} 49 ${x + 9} 63 ${x} 63 C${x - 9} 63 ${x - 11} 49 ${x} 36Z" fill="#ffc94a"/>
        <path class="flame" d="M${x} 48 C${x + 5} 55 ${x + 4} 62 ${x} 62 C${x - 4} 62 ${x - 5} 55 ${x} 48Z" fill="#fff6c8"/>
        <circle class="smoke" cx="${x}" cy="56" r="5" fill="#b9c2c9"/>
      </g>`;
    }).join("");
    return `<svg viewBox="0 0 320 330" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="160" cy="312" rx="150" ry="14" fill="#2f3e4e" opacity=".14"/>
      <ellipse cx="160" cy="300" rx="146" ry="16" fill="#fff"/><ellipse cx="160" cy="297" rx="146" ry="14" fill="#c4e4f6"/>
      <g class="bob">
        <rect x="42" y="214" width="236" height="84" rx="22" fill="#ffd1dc"/>
        <path d="M42 236 Q42 214 64 214 H256 Q278 214 278 236 V240 Q268 262 256 240 Q244 270 230 240 Q216 262 204 240 Q190 270 176 240 Q162 262 150 240 Q136 270 122 240 Q108 262 96 240 Q84 268 70 240 Q56 258 42 240Z" fill="#ff6f81"/>
        <circle cx="62" cy="272" r="3" fill="#fff"/><circle cx="96" cy="284" r="3" fill="#ffc94a"/><circle cx="238" cy="276" r="3" fill="#fff"/><circle cx="262" cy="286" r="3" fill="#9fd8bd"/><circle cx="212" cy="288" r="3" fill="#ffc94a"/>
        <ellipse cx="132" cy="268" rx="4.4" ry="5.6" fill="#2f3e4e"/><ellipse cx="188" cy="268" rx="4.4" ry="5.6" fill="#2f3e4e"/>
        <circle cx="133.6" cy="266" r="1.5" fill="#fff"/><circle cx="189.6" cy="266" r="1.5" fill="#fff"/>
        <ellipse cx="116" cy="278" rx="9" ry="5.5" fill="#ff8fa3" opacity=".7"/><ellipse cx="204" cy="278" rx="9" ry="5.5" fill="#ff8fa3" opacity=".7"/>
        <path d="M152 277 Q160 287 168 277" fill="none" stroke="#2f3e4e" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="78" y="142" width="164" height="80" rx="20" fill="#fff4d6" stroke="#ffe08a" stroke-width="2"/>
        <path d="M78 162 Q78 142 98 142 H222 Q242 142 242 162 V166 Q232 190 220 166 Q208 194 196 166 Q184 188 172 166 Q160 196 148 166 Q136 188 124 166 Q112 192 100 166 Q90 186 78 166Z" fill="#8ccdf0"/>
        <circle cx="108" cy="204" r="3" fill="#ff6f81"/><circle cx="140" cy="212" r="3" fill="#9fd8bd"/><circle cx="182" cy="206" r="3" fill="#ff6f81"/><circle cx="214" cy="212" r="3" fill="#ffc94a"/>
        <path d="M118 188 q4 -7 8 0 q4 -7 8 0 q-8 10 -16 0Z" fill="#ff6f81"/><path d="M186 188 q4 -7 8 0 q4 -7 8 0 q-8 10 -16 0Z" fill="#ff6f81"/>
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
      const num = en.target.querySelector("b[data-n]") || (en.target.matches("b[data-n]") ? en.target : null);
      if (num) countUp(num);
      io.unobserve(en.target);
    });
  }, { threshold: .15 });
  document.querySelectorAll(".reveal:not([data-anim=\"print\"])").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 80 + "ms";
    io.observe(el);
  });

  // ---------- motion: varied entrances, doodles, parallax, scroll-lit lines, nav highlight ----------
  (function motion() {
    // Headings arrive word by word.
    document.querySelectorAll("section h2").forEach(h => {
      const words = h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${i * 80}ms">${esc(w)}</span></span>`).join(" ");
    });
    const headIO = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); headIO.unobserve(en.target); }
    }), { threshold: .4 });
    document.querySelectorAll(".kicker").forEach(k => { k.innerHTML = `<span>${k.innerHTML}</span>`; });
    document.querySelectorAll("section h2, .kicker").forEach(n => headIO.observe(n));
    // The receipt "prints" via a clip-path, so watch its unclipped slot instead of the receipt itself.
    const slotIO = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.firstElementChild.classList.add("in"); slotIO.unobserve(en.target); }
    }), { threshold: .2 });
    document.querySelectorAll(".receipt-slot").forEach(n => slotIO.observe(n));

    // Hand-drawn doodles that drift at different speeds as you scroll.
    const D = {
      flower: c => `<g fill="${c}"><circle cx="50" cy="24" r="17"/><circle cx="76" cy="43" r="17"/><circle cx="66" cy="74" r="17"/><circle cx="34" cy="74" r="17"/><circle cx="24" cy="43" r="17"/></g><circle cx="50" cy="52" r="13" fill="#ffd76a"/>`,
      star: c => `<path d="M50 4 C54 34 66 46 96 50 C66 54 54 66 50 96 C46 66 34 54 4 50 C34 46 46 34 50 4Z" fill="${c}"/>`,
      ring: c => `<circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="10"/>`,
      squiggle: c => `<path d="M6 60 C20 20 34 20 48 50 S76 80 94 40" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
      heart: c => `<path d="M50 88 C10 60 14 22 36 22 C44 22 48 28 50 32 C52 28 56 22 64 22 C86 22 90 60 50 88Z" fill="${c}"/>`,
    };
    const DECO = {
      album: [["flower", "#ffb3c6", 110, 3, 6, .10], ["star", "#ffd76a", 70, 90, 14, -.14], ["squiggle", "#8ccdf0", 120, 90, 62, .08], ["ring", "#9fd8bd", 80, 2, 72, -.10]],
      studio: [["star", "#ff8fa3", 64, 5, 12, -.12], ["flower", "#ffd76a", 100, 88, 8, .12], ["heart", "#ffb3c6", 60, 92, 70, -.10], ["squiggle", "#ffffff", 110, 3, 78, .10]],
      wrapped: [["ring", "#ffffff", 90, 4, 10, .12], ["flower", "#ffffff", 120, 89, 68, -.10], ["star", "#ff6f81", 50, 92, 12, .14]],
      palette: [["squiggle", "#ffb3c6", 130, 2, 14, .10], ["star", "#ffd76a", 60, 92, 10, -.12], ["flower", "#8ccdf0", 100, 89, 72, .10], ["heart", "#9fd8bd", 54, 4, 76, -.10]],
      receipt: [["flower", "#9fd8bd", 110, 5, 10, -.10], ["ring", "#ffb3c6", 80, 90, 18, .12], ["star", "#ffd76a", 56, 92, 72, -.12]],
      letters: [["heart", "#ff8fa3", 60, 4, 12, .12], ["flower", "#ffd76a", 100, 89, 10, -.10], ["squiggle", "#8ccdf0", 110, 90, 68, .10], ["star", "#9fd8bd", 56, 3, 74, -.12]],
      cake: [["star", "#ffd76a", 70, 6, 10, .12], ["flower", "#ff8fa3", 120, 88, 16, -.10], ["ring", "#8ccdf0", 80, 4, 66, -.12], ["heart", "#ffb3c6", 64, 92, 72, .10]],
    };
    const small = innerWidth < 600;
    Object.entries(DECO).forEach(([id, items]) => {
      const sec = $(id); if (!sec) return;
      const deco = document.createElement("div"); deco.className = "deco"; deco.setAttribute("aria-hidden", "true");
      items.forEach(([type, color, size, left, top, speed], i) => {
        const d = document.createElement("span"), px = size * (small ? .55 : 1);
        d.className = "doodle"; d.dataset.speed = speed;
        d.style.cssText = `width:${px}px;height:${px}px;left:${left}%;top:${top}%;--spin:${40 + i * 13}s;animation-direction:${i % 2 ? "reverse" : "normal"};opacity:${small ? .5 : .75}`;
        d.innerHTML = `<svg viewBox="0 0 100 100">${D[type](color)}</svg>`;
        deco.appendChild(d);
      });
      sec.prepend(deco);
    });
    document.querySelectorAll(".shape").forEach((s, i) => { s.dataset.speed = [.15, -.12, .22, -.2][i] || 0; });

    // Interlude lines light up word by word as you scroll.
    const scrubs = [...document.querySelectorAll(".scrub")].map(p => {
      const parts = (C.interludes[+p.dataset.scrub] || "").split(/\s+/);
      p.innerHTML = parts.map(w => {
        const hl = /^\*.*\*[.,!?]*$/.test(w);
        const clean = w.replace(/\*/g, "");
        return `<span class="sw${hl ? " hl" : ""}">${esc(clean)}</span>`;
      }).join(" ");
      return { p, words: [...p.querySelectorAll(".sw")] };
    });

    // One scroll loop drives parallax, the lit-up lines, and the ribbons' speed and lean.
    const par = [...document.querySelectorAll(".doodle, .shape")];
    const ribbons = [...document.querySelectorAll(".ribbon")], tracks = [...document.querySelectorAll(".ribbon .track")];
    let lastY = scrollY, vel = 0, queued = false;
    function update() {
      queued = false;
      const vh = innerHeight;
      for (const el of par) {
        const r = el.parentElement.getBoundingClientRect();
        el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * +el.dataset.speed).toFixed(1)}px`;
      }
      for (const { p, words } of scrubs) {
        const r = p.getBoundingClientRect(), prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5)));
        words.forEach((w, i) => { w.style.opacity = (.15 + .85 * Math.min(1, Math.max(0, prog * (words.length + 2) - i))).toFixed(3); });
      }
      vel += ((scrollY - lastY) - vel) * .25; lastY = scrollY;
      const skew = Math.max(-9, Math.min(9, -vel * .2)), rate = 1 + Math.min(9, Math.abs(vel) * .4);
      ribbons.forEach(r => r.style.setProperty("--sk", skew.toFixed(2) + "deg"));
      tracks.forEach(t => { const a = t.getAnimations()[0]; if (a) a.updatePlaybackRate(rate); });
      if (Math.abs(vel) > .05) schedule();
    }
    function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    update();

    // Highlight the nav link for the section in view.
    const links = new Map([...document.querySelectorAll(".nav a")].map(a => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.classList.remove("active"));
      const a = links.get(en.target.id); if (a) a.classList.add("active");
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((_, id) => { const s = $(id); if (s) spy.observe(s); });
  })();

  // ---------- intro: broad brushstrokes paint the screen, a line appears, then the paint wipes away ----------
  (function intro() {
    const el = $("intro");
    const finish = () => { document.body.classList.remove("intro-on"); el.remove(); };
    const cvs = document.createElement("canvas"), g = cvs.getContext("2d");
    if (reduceMotion || !g) { finish(); return; }

    const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cvs.width = W * dpr; cvs.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const text = document.createElement("div");
    text.className = "in-text";
    text.innerHTML = `<div class="ln in-eyebrow"><span>${esc(C.hero.eyebrow)}</span></div>
      <div class="ln in-title"><span>Painted with love,</span></div>
      <div class="ln in-script"><span>for ${esc(C.name)}</span></div>`;
    const hint = document.createElement("p");
    hint.className = "hint"; hint.textContent = "tap to skip";
    el.append(cvs, text, hint);

    let skip = false;
    el.addEventListener("click", () => { skip = true; });
    addEventListener("keydown", () => { skip = true; }, { once: true });

    // A flat brush is a stack of thin bands that start and stop at slightly different moments,
    // which gives each stroke its bristly, combed edge.
    const ROWS = H > 760 ? 6 : 5, K = 16;
    const HSL = [[345, 100, 85], [22, 100, 85], [46, 100, 77], [152, 52, 79], [200, 80, 83], [336, 100, 90]];
    const rows = Array.from({ length: ROWS }, (_, i) => {
      const rowH = H / ROWS, yc = (i + .5) * rowH, hh = rowH * .68, bh = hh * 2 / K, [hue, sat, lig] = HSL[i % HSL.length];
      return {
        dir: i % 2 ? -1 : 1, hue, sat, hh, yc, phase: Math.random() * 6,
        bands: Array.from({ length: K }, (_, k) => ({
          y: yc - hh + (k + .5) * bh, lag: Math.random() * .14, l: lig + (Math.random() - .5) * 8,
          w: bh * (1.2 + Math.random() * .4), off: (Math.random() - .5) * hh * .05,
        })),
      };
    });
    const clamp01 = u => Math.min(1, Math.max(0, u));
    const outCubic = u => 1 - Math.pow(1 - clamp01(u), 3);
    const inOut = u => { u = clamp01(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
    const wave = (r, x) => Math.sin(x * .0042 + r.phase) * r.hh * .2 + Math.sin(x * .012 + r.phase * 2) * r.hh * .05;
    const SPAN = W + 80, STEP = 14 / SPAN;

    function drawRow(r, s, e) {
      g.lineCap = "round"; g.lineJoin = "round";
      for (const b of r.bands) {
        const bs = clamp01(s * 1.14 - b.lag), be = clamp01(e * 1.14 - b.lag);
        if (be - bs < .002) continue;
        g.strokeStyle = `hsl(${r.hue} ${r.sat}% ${b.l}%)`; g.lineWidth = b.w;
        g.beginPath();
        for (let u = bs; ; u = Math.min(be, u + STEP)) {
          const x = r.dir > 0 ? -40 + u * SPAN : W + 40 - u * SPAN, y = b.y + b.off + wave(r, x);
          u === bs ? g.moveTo(x, y) : g.lineTo(x, y);
          if (u >= be) break;
        }
        g.stroke();
      }
    }

    const T_ROW = .16, T_PAINT = .85, T_TEXT = 1.05, T_WIPE = 3.1, T_WSTAG = .12, T_WDUR = .9;
    let wipeAt = T_WIPE, shown = false, wiping = false;
    const t0 = performance.now();

    function frame(now) {
      const t = (now - t0) / 1000;
      if (skip && t < wipeAt) wipeAt = t;
      if (!shown && t >= T_TEXT && !skip) { shown = true; text.classList.add("show"); }
      if (!wiping && t >= wipeAt) {
        wiping = true;
        text.classList.remove("show"); text.classList.add("hide");
        document.body.classList.remove("intro-on");
        setTimeout(() => el.classList.add("reveal-now"), 160);
      }
      g.clearRect(0, 0, W, H);
      rows.forEach((r, i) => drawRow(r, wiping ? inOut((t - wipeAt - i * T_WSTAG) / T_WDUR) : 0, outCubic((t - i * T_ROW) / T_PAINT)));
      if (wiping && t > wipeAt + T_WSTAG * (ROWS - 1) + T_WDUR + .05) { finish(); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
