(() => {
  const C = window.CONTENT;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const COLORS = ["#f2a0b0", "#e9c98b", "#f6eee6", "#ffc2cf", "#d4a95c", "#ffffff"];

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
    const r = e.currentTarget.getBoundingClientRect();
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
      const col = COLORS[(Math.random() * 5) | 0];
      d.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${s}px;height:${s}px;background:${col};color:${col}`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 900);
    });
  }

  // ---------- photo collage ----------
  $("collageTitle").textContent = C.collage.title;
  $("collageSub").textContent = C.collage.sub;
  const IMG_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
  const probe = src => new Promise(res => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });
  async function listPhotos() {
    const { repo, folder } = C.collage;
    try { // every image in the folder, whatever it is called
      const r = await fetch(`https://api.github.com/repos/${repo}/contents/${folder}`);
      if (!r.ok) throw 0;
      const files = (await r.json()).filter(f => f.type === "file" && IMG_RE.test(f.name)).map(f => `${folder}/${f.name}`);
      if (files.length) return files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    } catch (e) { /* offline or rate-limited: fall back to numbered files */ }
    const found = []; let miss = 0;
    for (let n = 1; n <= 80 && miss < 3; n++) {
      const name = `${folder}/${String(n).padStart(2, "0")}.jpg`;
      if (await probe(name)) { found.push(name); miss = 0; } else miss++;
    }
    return found;
  }
  const bub = $("collage-grid");
  let armed = false;
  const reveal = () => { if (armed) { armed = false; bub.classList.add("go"); } };
  if (!reduceMotion && "IntersectionObserver" in window) {
    bub.classList.add("armed"); armed = true;
    const bio = new IntersectionObserver(es => { if (es[0].isIntersecting) { bio.disconnect(); reveal(); } }, { threshold: .2 });
    bio.observe(bub);
    const check = () => { const r = bub.getBoundingClientRect(); if (r.top < innerHeight * .85 && r.bottom > 0) { removeEventListener("scroll", check); reveal(); } };
    addEventListener("scroll", check, { passive: true }); setTimeout(check, 1500);
  }

  // click a bubble to see the whole photo
  function zoomPhoto(src) {
    const z = document.createElement("div"); z.className = "zoom";
    z.innerHTML = `<figure><img alt="A favourite moment" src="${src}"></figure>`;
    const close = () => { z.remove(); removeEventListener("keydown", onKey); };
    const onKey = e => { if (e.key === "Escape") close(); };
    z.addEventListener("click", close); addEventListener("keydown", onKey);
    document.body.appendChild(z);
  }

  // Layouts as [centre x %, centre y %, diameter % of the width] for wide screens and for phones.
  const WIDE = [[50, 50, 27], [24, 36, 20], [77, 33, 21], [10, 74, 15], [37, 80, 16], [64, 79, 17], [91, 68, 13], [5, 24, 11], [92, 18, 11]];
  const TALL = [[50, 24, 46], [22, 58, 34], [78, 55, 36], [34, 86, 30], [74, 88, 26], [10, 14, 17], [91, 91, 14]];
  function place(n) {
    const tall = matchMedia("(max-width: 700px)").matches, set = tall ? TALL : WIDE, out = [];
    for (let k = 0; k < n; k++) {
      if (set[k]) { out.push(set[k]); continue; }
      const a = k * 2.399, r = Math.sqrt((k + 1) / n); // spill-over photos spiral outwards
      out.push([50 + Math.cos(a) * r * 44, 50 + Math.sin(a) * r * (tall ? 44 : 40), tall ? 16 : 11]);
    }
    return out;
  }

  listPhotos().then(list => {
    if (!list.length) return;
    ["d1", "d2", "d3"].forEach(c => { const d = document.createElement("div"); d.className = "b-deco " + c; bub.appendChild(d); });
    const els = list.map((src, i) => {
      const b = document.createElement("button");
      b.className = "bub"; b.setAttribute("aria-label", "Open photo " + (i + 1));
      b.style.setProperty("--i", i);
      b.style.setProperty("--dur", (6 + (i % 4) * 1.1).toFixed(1) + "s");
      b.style.setProperty("--ph", (-i * 1.3).toFixed(1) + "s");
      const inn = document.createElement("span"); inn.className = "bub-in";
      const img = new Image(); img.src = src; img.alt = "A favourite moment"; img.draggable = false;
      let tries = 0; img.onerror = () => { if (tries++ < 3) setTimeout(() => { img.src = src + "?r=" + tries; }, 1200 * tries); };
      inn.appendChild(img); b.appendChild(inn); bub.appendChild(b);
      b.addEventListener("click", () => zoomPhoto(img.currentSrc || src));
      return b;
    });
    const layout = () => place(els.length).forEach(([x, y, d], k) => {
      const e = els[k]; e.style.left = x + "%"; e.style.top = y + "%"; e.style.width = d + "%"; e.style.height = "auto"; e.style.aspectRatio = "1";
    });
    layout();
    let wasTall = matchMedia("(max-width: 700px)").matches;
    addEventListener("resize", () => { const t = matchMedia("(max-width: 700px)").matches; if (t !== wasTall) { wasTall = t; layout(); } });
  });

  // ---------- the painting ----------
  const PW = 900, PH = 1125;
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
    sky.addColorStop(0, "#d98fa5"); sky.addColorStop(.6, "#f7c4b0"); sky.addColorStop(1, "#f9e3b0");
    g.fillStyle = sky; g.fillRect(0, 0, PW, PH);
    const glow = g.createRadialGradient(560, 300, 10, 560, 300, 220);
    glow.addColorStop(0, "#fff7c9"); glow.addColorStop(1, "rgba(255,247,201,0)");
    g.fillStyle = glow; g.fillRect(0, 0, PW, PH);
    g.fillStyle = "#ffcf4d"; g.beginPath(); g.arc(560, 300, 92, 0, 7); g.fill();
    [["#b9d3bf", 640, 120], ["#9fc2a8", 700, 150], ["#86b192", 780, 170]].forEach(([col, y, r], i) => {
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
    flower(610, 680, 85, "#fff4d6", "#ff9d5c"); flower(110, 800, 62, "#f4efe6", "#e9c98b");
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
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      const F = C.canvas.focus;
      if (F) { // zoom in on her face: crop a 4:5 window out of the photo
        const sw = img.width * F.w, sh = sw * PH / PW;
        g.drawImage(img, img.width * F.x, img.height * F.y, sw, sh, 0, 0, PW, PH);
      } else {
        const r = Math.max(PW / img.width, PH / img.height), w = img.width * r, h = img.height * r;
        g.drawImage(img, (PW - w) / 2, (PH - h) * .3, w, h);
      }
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
  const LAYERS = [{ s: 64, dur: 1.4 }, { s: 38, dur: 1.9 }, { s: 22, dur: 2.3 }, { s: 12, dur: 2.3 }, { s: 6, dur: 1.9 }, { s: 3, dur: 1.6 }];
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
      if (list.length > 70000) list.length = 70000;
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
  const paintBtn = $("paintBtn"), paintLabel = paintBtn.querySelector("span");
  function clearCanvas() { pctx.globalAlpha = 1; pctx.fillStyle = "#fffdf8"; pctx.fillRect(0, 0, PW, PH); }

  async function paint() {
    const me = ++token;
    painted = true;
    board.classList.remove("done"); board.classList.add("started", "painting");
    paintLabel.textContent = "Painting…"; paintBtn.disabled = true;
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
    // a last light glaze of the real photo so every detail comes through sharp
    for (let k = 0; k < 8 && me === token; k++) {
      pctx.globalAlpha = .13; pctx.drawImage(src, 0, 0, PW, PH);
      if (!reduceMotion) await new Promise(r => setTimeout(r, 90));
    }
    pctx.globalAlpha = 1;
    if (me !== token) return;
    board.classList.remove("painting"); board.classList.add("done");
    dabs.forEach(d => d.classList.remove("hot"));
    paintBtn.disabled = false; paintLabel.textContent = "Paint it again";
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
    `<div class="stat reveal" data-anim="flip">${s.text ? `<b>${esc(s.text)}</b>` : `<b data-n="${Number(s.n)}">0</b>`}<span>${esc(s.label)}</span></div>`).join("");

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
  const sq = $("sq");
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
  // Four bottles at the corners of a square. Their brushes paint the four sides, all at the same moment.
  const SW = C.palette.swatches.slice(0, 4);
  const CORNER = [[16, 16], [84, 16], [84, 84], [16, 84]];      // % of the square
  const TH = 5.6;                                                 // stroke thickness, %
  const DIR = ["inset(0 100% 0 0)", "inset(0 0 100% 0)", "inset(0 0 0 100%)", "inset(100% 0 0 0)"]; // where each stroke starts
  const bars = [], bottleEls = [], brushEls = [];
  const barBox = k => {
    const [x0, y0] = CORNER[k], [x1, y1] = CORNER[(k + 1) % 4], h = TH / 2;
    return [Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.abs(x1 - x0) + TH, Math.abs(y1 - y0) + TH];
  };
  SW.forEach((w, k) => {
    const [bx, by, bw, bh] = barBox(k);
    const bar = document.createElement("div");
    bar.className = "sq-bar"; bar.style.cssText = `left:${bx}%;top:${by}%;width:${bw}%;height:${bh}%;background:${w.color};clip-path:${DIR[k]}`;
    sq.appendChild(bar); bars.push(bar);
  });
  const lines = document.createElement("div"); lines.className = "sq-lines";
  lines.innerHTML = SW.map(w => `<p style="color:${esc(w.color)}">${esc(w.text)}</p>`).join("");
  sq.appendChild(lines);
  SW.forEach((w, k) => {
    const b = document.createElement("button");
    b.className = "bottle"; b.style.setProperty("--c", w.color);
    b.style.left = (CORNER[k][0] - 10) + "%"; b.style.top = (CORNER[k][1] - 17) + "%";
    b.setAttribute("aria-label", `${w.name}: tap to paint again`);
    b.innerHTML = bottleSVG(w);
    b.addEventListener("click", () => paintSide(k, true));
    sq.appendChild(b); bottleEls.push(b);
    const br = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    br.setAttribute("viewBox", "0 0 44 176"); br.setAttribute("class", "sq-brush"); br.setAttribute("aria-hidden", "true");
    br.innerHTML = `<rect x="17" y="0" width="10" height="130" rx="5" fill="#f2c88f"/><rect x="15.5" y="120" width="13" height="22" rx="2.5" fill="#cfd8de"/><path d="M15 140 L29 140 L27 166 Q22 176 17 166 Z" fill="${esc(w.color)}"/>`;
    sq.appendChild(br); brushEls.push(br);
  });

  const SIDE_MS = 2400;
  function paintSide(k, solo) {
    const bar = bars[k], br = brushEls[k], bottle = bottleEls[k], S = sq.clientWidth;
    const px = v => v / 100 * S;
    if (reduceMotion) { bar.style.clipPath = "inset(0)"; return; }
    bar.getAnimations().forEach(a => a.cancel()); br.getAnimations().forEach(a => a.cancel());
    const [x0, y0] = CORNER[k], [x1, y1] = CORNER[(k + 1) % 4];
    const fh = S * .24, fw = fh * 44 / 176;
    br.style.width = fw + "px"; br.style.height = fh + "px";
    const at = (x, y, a) => `translate(${x - fw / 2}px, ${y - fh}px) rotate(${a}deg)`;
    const start = { x: px(CORNER[k][0]), y: px(CORNER[k][1]) + S * .04 };
    const N = 30, frames = [{ transform: at(start.x, start.y, 8), opacity: 1, offset: 0 }];
    for (let i = 0; i <= N; i++) {
      const f = i / N, wob = Math.sin(f * Math.PI * 5) * S * .006;
      const vertical = x0 === x1;
      frames.push({
        transform: at(px(x0 + (x1 - x0) * f) + (vertical ? wob : 0), px(y0 + (y1 - y0) * f) + S * .035 + (vertical ? 0 : wob), 28 + Math.sin(f * Math.PI * 4) * 4),
        opacity: 1, offset: .14 + .74 * f });
    }
    frames.push({ transform: at(px(x1), px(y1) + S * .02, 14), opacity: 0, offset: 1 });
    bottle.classList.add("lent", "active");
    br.style.opacity = 1;
    const anim = br.animate(frames, { duration: SIDE_MS, easing: "linear", fill: "forwards" });
    bar.animate([{ clipPath: DIR[k] }, { clipPath: DIR[k], offset: .14 }, { clipPath: "inset(0 0 0 0)", offset: .88 }, { clipPath: "inset(0 0 0 0)" }], { duration: SIDE_MS, easing: "linear", fill: "forwards" });
    anim.finished.then(() => { br.style.opacity = 0; bottle.classList.remove("lent"); }, () => {});
    if (solo) return;
  }
  function writeLines() {
    if (reduceMotion) { lines.style.clipPath = "inset(0)"; return; }
    lines.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1800, delay: SIDE_MS * .8, easing: "cubic-bezier(.45,0,.25,1)", fill: "both" });
  }
  let sqDone = false;
  const paintAll = () => { if (sqDone) return; sqDone = true; SW.forEach((_, k) => paintSide(k)); writeLines(); };
  if (!reduceMotion && "IntersectionObserver" in window) {
    const sio = new IntersectionObserver(es => { if (es[0].isIntersecting) { sio.disconnect(); paintAll(); } }, { threshold: .3 });
    sio.observe(sq);
    const chk = () => { const r = sq.getBoundingClientRect(); if (r.top < innerHeight * .7 && r.bottom > 0) { removeEventListener("scroll", chk); paintAll(); } };
    addEventListener("scroll", chk, { passive: true }); setTimeout(chk, 1500);
  } else { paintAll(); }

  // ---------- the letter ----------
  $("lettersTitle").textContent = C.letters.title;
  $("lettersSub").textContent = C.letters.sub;
  $("mText").textContent = C.letters.text;
  $("mSign").textContent = "— " + C.from;
  const mail = $("mail"), post = $("post");
  let mailOpened = false;
  mail.addEventListener("click", () => {
    if (mailOpened) return; mailOpened = true;
    mail.setAttribute("aria-expanded", "true");
    mail.classList.add("open");                          // the flap lifts
    setTimeout(() => mail.classList.add("out"), 650);    // the letter slides up out of the envelope
    setTimeout(() => { mail.classList.add("read"); post.classList.add("read"); }, 1450); // and whips out to the front
    setTimeout(() => burst(innerWidth / 2, innerHeight / 2, 140), 1700);
  });

  // ---------- cake ----------
  $("cakeTitle").textContent = C.cake.title;
  $("cakeSub").textContent = C.cake.sub;

  function cakeSVG(n) {
    const CX = 200, RY = 15;
    const rnd = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const front = (cx, rx, yb, t) => yb + RY * Math.sqrt(Math.max(0, 1 - t * t)); // y of the front edge of an ellipse at t in [-1,1]

    // One cylindrical tier: body, top face, soft side shading.
    const tier = ({ x, y, w, h, grad, top, id }) => {
      const rx = w / 2, yb = y + h;
      const body = `M${x} ${y} V${yb} A${rx} ${RY} 0 0 0 ${x + w} ${yb} V${y} Z`;
      return { rx, yb, body, svg: `
        <clipPath id="c${id}"><path d="${body}"/></clipPath>
        <path d="${body}" fill="url(#${grad})"/>
        <path d="${body}" fill="url(#shade)"/>
        <ellipse cx="${CX}" cy="${y}" rx="${rx}" ry="${RY}" fill="${top}"/>` };
    };

    // Icing: a glossy top, a rim, and rounded drips that hang over the front edge.
    const icing = (x, y, w, color, shine, seed) => {
      const rx = w / 2, m = Math.round(w / 21), sw = w / m;
      let drips = "";
      for (let i = 0; i < m; i++) {
        const xm = x + sw * (i + .5), t = (xm - CX) / rx, len = 8 + rnd(i + seed) * 30, y0 = front(CX, rx, y, t) - 2, dw = sw * .64;
        drips += `<rect x="${xm - dw / 2}" y="${y0}" width="${dw}" height="${len}" rx="${dw / 2}" fill="${color}"/>
                  <rect x="${xm - dw / 2 + dw * .18}" y="${y0 + 3}" width="${dw * .16}" height="${Math.max(4, len - 12)}" rx="${dw * .08}" fill="#fff" opacity=".5"/>`;
      }
      return `<ellipse cx="${CX}" cy="${y}" rx="${rx}" ry="${RY}" fill="${color}"/>
        <ellipse cx="${CX - rx * .25}" cy="${y - 4}" rx="${rx * .45}" ry="${RY * .32}" fill="#fff" opacity=".28"/>
        <path d="M${x} ${y} A${rx} ${RY} 0 0 0 ${x + w} ${y}" fill="none" stroke="${color}" stroke-width="9"/>${drips}`;
    };

    // Rows of pearls or little piped rosettes along a tier's bottom edge.
    const pearls = (w, yb, count, r, fill, ring) => {
      const rx = w / 2; let o = "";
      for (let k = 0; k <= count; k++) {
        const t = -1 + 2 * k / count, px = CX + t * (rx - r - 2), py = front(CX, rx, yb, t * (rx - r - 2) / rx) - r - 1;
        o += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${fill}"${ring ? ` stroke="${ring}" stroke-width="1.2"` : ""}/><circle cx="${(px - r * .3).toFixed(1)}" cy="${(py - r * .3).toFixed(1)}" r="${r * .32}" fill="#fff" opacity=".85"/>`;
      }
      return o;
    };

    const petals = (r, k, c, off) => Array.from({ length: k }, (_, i) =>
      `<ellipse cx="0" cy="${-r * .55}" rx="${r * .4}" ry="${r * .52}" fill="${c}" transform="rotate(${i * 360 / k + off})"/>`).join("");
    const flower = (x, y, r, a, b, c) => `<g transform="translate(${x} ${y})">${petals(r, 8, a, 0)}${petals(r * .74, 7, b, 22)}${petals(r * .44, 6, c, 8)}<circle r="${r * .15}" fill="#ffd76a"/></g>`;
    const leaf = (x, y, len, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 C${len * .3} ${-len * .28} ${len * .75} ${-len * .22} ${len} 0 C${len * .75} ${len * .22} ${len * .3} ${len * .28} 0 0Z" fill="#8fd0aa"/><path d="M2 0 H${len * .85}" stroke="#6fb88f" stroke-width="1.4"/></g>`;
    const balloon = (bx, by, rx, ry, c1, c2, ax, ay, i) => `
      <g class="balloon" style="transform-origin:${ax}px ${ay}px">
        <path d="M${bx} ${by + ry} Q${bx + (i % 2 ? 14 : -14)} ${(by + ry + ay) / 2} ${ax} ${ay}" fill="none" stroke="#b9c2c9" stroke-width="1.4"/>
        <ellipse cx="${bx}" cy="${by}" rx="${rx}" ry="${ry}" fill="url(#${c1})"/>
        <ellipse cx="${bx - rx * .35}" cy="${by - ry * .35}" rx="${rx * .22}" ry="${ry * .3}" fill="#fff" opacity=".55" transform="rotate(-25 ${bx - rx * .35} ${by - ry * .35})"/>
        <path d="M${bx - 5} ${by + ry + 6} L${bx} ${by + ry - 1} L${bx + 5} ${by + ry + 6}Z" fill="${c2}"/>
      </g>`;
    const spark = (x, y, s, c) => `<path class="twinkle" d="M${x} ${y - s} C${x + 1.5} ${y - 2} ${x + 2} ${y - 1.5} ${x + s} ${y} C${x + 2} ${y + 1.5} ${x + 1.5} ${y + 2} ${x} ${y + s} C${x - 1.5} ${y + 2} ${x - 2} ${y + 1.5} ${x - s} ${y} C${x - 2} ${y - 1.5} ${x - 1.5} ${y - 2} ${x} ${y - s}Z" fill="${c}"/>`;

    // Geometry: three tiers on a pedestal.
    const T1 = tier({ x: 62, y: 276, w: 276, h: 106, grad: "gPink", top: "#ffdbe4", id: 1 });
    const T2 = tier({ x: 100, y: 196, w: 200, h: 82, grad: "gCream", top: "#fffaf3", id: 2 });
    const T3 = tier({ x: 138, y: 128, w: 124, h: 70, grad: "gBlush", top: "#ffeaf0", id: 3 });

    // Ruffled first tier.
    let ruffles = "";
    const N = 15, pw = 276 / N;
    for (let i = 0; i < N; i++) {
      const rx0 = 62 + i * pw;
      ruffles += `<rect x="${rx0}" y="262" width="${pw}" height="140" fill="${i % 2 ? "rgba(255,255,255,.3)" : "rgba(214,106,134,.12)"}"/>
                  <path d="M${rx0} 276 V400" stroke="rgba(200,90,120,.28)" stroke-width="1.2"/>`;
    }

    // Candles.
    const span = Math.min(96, 24 * (n - 1)), x0 = CX - span / 2;
    const candles = Array.from({ length: n }, (_, i) => {
      const x = n === 1 ? CX : x0 + (span / (n - 1)) * i, base = 130 + 4 * (1 - Math.pow((x - CX) / 62, 2));
      const col = ["#e9c98b", "#f2a0b0", "#f6eee6", "#e9c98b"][i % 4], top = base - 58;
      return `<g class="candle-g" data-i="${i}" role="button" tabindex="0" aria-label="Blow out candle ${i + 1}">
        <rect x="${x - 15}" y="${top - 34}" width="30" height="104" fill="transparent"/>
        <rect class="stick" x="${x - 4.2}" y="${top}" width="8.4" height="58" rx="3" fill="#fff" stroke="${col}" stroke-width="1.8"/>
        <path d="M${x - 4.2} ${top + 12} l8.4 -6 M${x - 4.2} ${top + 26} l8.4 -6 M${x - 4.2} ${top + 40} l8.4 -6 M${x - 4.2} ${top + 54} l8.4 -6" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M${x} ${top} v-5" stroke="#2f3e4e" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse class="glow" cx="${x}" cy="${top - 18}" rx="19" ry="21" fill="url(#gGlow)"/>
        <path class="flame" d="M${x} ${top - 34} C${x + 10} ${top - 21} ${x + 8} ${top - 6} ${x} ${top - 6} C${x - 8} ${top - 6} ${x - 10} ${top - 21} ${x} ${top - 34}Z" fill="url(#gFlame)"/>
        <path class="flame" d="M${x} ${top - 22} C${x + 4.5} ${top - 15} ${x + 3.5} ${top - 7} ${x} ${top - 7} C${x - 3.5} ${top - 7} ${x - 4.5} ${top - 15} ${x} ${top - 22}Z" fill="#fff8d6"/>
        <circle class="smoke" cx="${x}" cy="${top - 14}" r="5" fill="#b9c2c9"/>
      </g>`;
    }).join("");

    return `<svg viewBox="0 0 460 470" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gPink" x1="0" x2="1"><stop offset="0" stop-color="#ffe3ea"/><stop offset=".5" stop-color="#ffc6d4"/><stop offset="1" stop-color="#f6a6bb"/></linearGradient>
        <linearGradient id="gCream" x1="0" x2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset=".5" stop-color="#fff2e2"/><stop offset="1" stop-color="#f1dcc6"/></linearGradient>
        <linearGradient id="gBlush" x1="0" x2="1"><stop offset="0" stop-color="#ffeef2"/><stop offset=".5" stop-color="#ffd3de"/><stop offset="1" stop-color="#f4adc0"/></linearGradient>
        <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#7a3b4f" stop-opacity="0"/><stop offset="1" stop-color="#7a3b4f" stop-opacity=".16"/></linearGradient>
        <linearGradient id="gPlate" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fbe9e4"/><stop offset="1" stop-color="#eed5d0"/></linearGradient>
        <radialGradient id="gFlame" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc94a"/><stop offset="1" stop-color="#ff8f3c"/></radialGradient>
        <radialGradient id="gGlow"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
        <radialGradient id="bPink" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffd3de"/><stop offset="1" stop-color="#ff8fa8"/></radialGradient>
        <radialGradient id="bButter" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#ffc94a"/></radialGradient>
        <radialGradient id="bSky" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e2d2bb"/></radialGradient>
        <radialGradient id="bMint" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffdcc9"/><stop offset="1" stop-color="#e29a7e"/></radialGradient>
      </defs>

      ${balloon(46, 168, 30, 37, "bPink", "#ff8fa8", 74, 400, 0)}${balloon(92, 120, 27, 33, "bButter", "#ffc94a", 74, 400, 1)}
      ${balloon(414, 160, 30, 37, "bSky", "#d9c7ae", 388, 400, 0)}${balloon(368, 110, 27, 33, "bMint", "#e29a7e", 388, 400, 1)}
      ${spark(112, 70, 11, "#e9c98b")}${spark(352, 58, 9, "#f2a0b0")}${spark(30, 290, 8, "#f6eee6")}${spark(432, 270, 10, "#e9c98b")}${spark(250, 28, 7, "#ffffff")}

      <ellipse cx="230" cy="452" rx="190" ry="11" fill="#000" opacity=".45"/>
      <g transform="translate(30 0)">
        <!-- pedestal -->
        <path d="M176 400 Q190 418 184 438 H216 Q210 418 224 400Z" fill="url(#gPlate)" stroke="#f3d4cf" stroke-width="1.2"/>
        <ellipse cx="200" cy="440" rx="62" ry="9" fill="url(#gPlate)" stroke="#f3d4cf" stroke-width="1.2"/>
        <ellipse cx="200" cy="388" rx="176" ry="17" fill="#eed5d0"/>
        <ellipse cx="200" cy="384" rx="176" ry="17" fill="url(#gPlate)" stroke="#f3d4cf" stroke-width="1.4"/>
        <ellipse cx="200" cy="383" rx="150" ry="12" fill="#fff" opacity=".7"/>

        <!-- tier 1: ruffles + pearls -->
        ${T1.svg}
        <g clip-path="url(#c1)">${ruffles}</g>
        <ellipse cx="${CX}" cy="276" rx="${T1.rx}" ry="${RY}" fill="#ffdbe4"/>
        <ellipse cx="${CX - 50}" cy="272" rx="82" ry="4.6" fill="#fff" opacity=".35"/>
        ${pearls(276, 382, 23, 4.2, "#fff", "#f4c3d0")}

        <!-- tier 2: cream + rose icing -->
        ${T2.svg}
        ${icing(100, 196, 200, "#ff9eb5", true, 3)}
        ${pearls(200, 278, 17, 3.8, "#fff", "#f3d9c2")}

        <!-- tier 3: blush + cream icing -->
        ${T3.svg}
        ${icing(138, 128, 124, "#fffaf0", true, 9)}
        ${pearls(124, 198, 11, 3.4, "#fff", "#f3b8c8")}

        <!-- fresh flowers tucked between the tiers -->
        ${leaf(98, 282, 40, 200)}${leaf(92, 292, 38, 150)}${leaf(118, 288, 36, 20)}
        ${flower(100, 280, 24, "#ff8fa8", "#ffb3c6", "#ffd3de")}
        ${flower(74, 296, 17, "#ffd76a", "#ffe9a0", "#fff4cf")}
        ${flower(126, 296, 15, "#ffb3c6", "#ffd3de", "#fff0f4")}
        ${leaf(298, 202, 34, -20)}${leaf(302, 214, 30, 30)}
        ${flower(292, 200, 19, "#ffd76a", "#ffe9a0", "#fff4cf")}
        ${flower(312, 214, 13, "#ff8fa8", "#ffb3c6", "#ffd3de")}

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
  document.querySelectorAll(".reveal").forEach((el, i) => {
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
    // Hand-drawn doodles that drift at different speeds as you scroll.
    const D = {
      flower: c => `<g fill="${c}"><circle cx="50" cy="24" r="17"/><circle cx="76" cy="43" r="17"/><circle cx="66" cy="74" r="17"/><circle cx="34" cy="74" r="17"/><circle cx="24" cy="43" r="17"/></g><circle cx="50" cy="52" r="13" fill="#e9c98b"/>`,
      star: c => `<path d="M50 4 C54 34 66 46 96 50 C66 54 54 66 50 96 C46 66 34 54 4 50 C34 46 46 34 50 4Z" fill="${c}"/>`,
      ring: c => `<circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="10"/>`,
      squiggle: c => `<path d="M6 60 C20 20 34 20 48 50 S76 80 94 40" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
      heart: c => `<path d="M50 88 C10 60 14 22 36 22 C44 22 48 28 50 32 C52 28 56 22 64 22 C86 22 90 60 50 88Z" fill="${c}"/>`,
    };
    const DECO = {
      collage: [["flower", "#f2a0b0", 110, 3, 6, .10], ["star", "#e9c98b", 70, 90, 14, -.14], ["squiggle", "#f6eee6", 120, 90, 62, .08], ["ring", "#e9c98b", 80, 2, 72, -.10]],
      studio: [["star", "#f2a0b0", 64, 5, 12, -.12], ["flower", "#e9c98b", 100, 88, 8, .12], ["heart", "#f2a0b0", 60, 92, 70, -.10], ["squiggle", "#f6eee6", 110, 3, 78, .10]],
      wrapped: [["ring", "#f6eee6", 90, 4, 10, .12], ["flower", "#f6eee6", 120, 89, 68, -.10], ["star", "#f2a0b0", 50, 92, 12, .14]],
      palette: [["squiggle", "#f2a0b0", 130, 2, 14, .10], ["star", "#e9c98b", 60, 92, 10, -.12], ["flower", "#f6eee6", 100, 89, 72, .10], ["heart", "#e9c98b", 54, 4, 76, -.10]],
      letters: [["heart", "#f2a0b0", 60, 4, 12, .12], ["flower", "#e9c98b", 100, 89, 10, -.10], ["squiggle", "#f6eee6", 110, 90, 68, .10], ["star", "#e9c98b", 56, 3, 74, -.12]],
      cake: [["star", "#e9c98b", 70, 6, 10, .12], ["flower", "#f2a0b0", 120, 88, 16, -.10], ["ring", "#f6eee6", 80, 4, 66, -.12], ["heart", "#f2a0b0", 64, 92, 72, .10]],
    };
    const small = innerWidth < 600;
    Object.entries(DECO).forEach(([id, items]) => {
      const sec = $(id); if (!sec) return;
      const deco = document.createElement("div"); deco.className = "deco"; deco.setAttribute("aria-hidden", "true");
      items.forEach(([type, color, size, left, top, speed], i) => {
        const d = document.createElement("span"), px = size * (small ? .55 : 1);
        d.className = "doodle"; d.dataset.speed = speed;
        d.style.cssText = `width:${px}px;height:${px}px;left:${left}%;top:${top}%;--spin:${40 + i * 13}s;animation-direction:${i % 2 ? "reverse" : "normal"};opacity:${small ? .35 : .55}`;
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
    const HSL = [[345, 36, 43], [12, 40, 51], [38, 46, 56], [350, 34, 51], [26, 42, 49], [338, 30, 37]];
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
