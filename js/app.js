/* Venue walk-through — Street-View style viewer. Data lives in js/stops.js. */
(function () {
  "use strict";
  const V = window.VENUE;
  const S = V.stops;
  const byId = Object.fromEntries(S.map(s => [s.id, s]));
  const $ = id => document.getElementById(id);
  const viewer = $("viewer"), pano = $("pano");
  const img = id => `images/${id}.jpg`;

  let cur = null, front = $("layerA"), back = $("layerB"), busy = false;
  let fit = false, z = 1, st = { ox: 0, oy: 0, s: 1, iw: 1, ih: 1 };

  /* ---------- layout & panning ---------- */
  const W = () => pano.clientWidth, H = () => pano.clientHeight;
  function baseScale(iw, ih) {
    // Tall photos on wide screens (and vice versa) are shown whole, over a blurred fill, instead of being cropped and enlarged
    const mismatch = (iw / ih) < (W() / H()) * 0.8 || (iw / ih) > (W() / H()) * 1.9;
    return (fit || mismatch) ? Math.min(W() / iw, H() / ih) : Math.max(W() / iw, H() / ih) * 1.04;
  }
  function clamp() {
    const dw = st.iw * st.s, dh = st.ih * st.s;
    st.ox = dw <= W() ? (W() - dw) / 2 : Math.min(0, Math.max(W() - dw, st.ox));
    st.oy = dh <= H() ? (H() - dh) / 2 : Math.min(0, Math.max(H() - dh, st.oy));
  }
  function apply(el, t) { el.style.transform = `translate(${t.ox}px,${t.oy}px) scale(${t.s})`; }
  function render() { clamp(); apply(front, st); updateDirection(); }
  function centre() {
    st.s = baseScale(st.iw, st.ih) * z;
    st.ox = (W() - st.iw * st.s) / 2;
    st.oy = (H() - st.ih * st.s) / 2;
  }
  function panAngle() {
    const dw = st.iw * st.s; if (dw <= W() + 1) return 0;
    const c = (W() - dw) / 2; return -((st.ox - c) / -c) * 22;
  }
  function zoomAt(factor, px, py) {
    const nz = Math.min(3, Math.max(1, z * factor)), k = nz / z; if (k === 1) return;
    z = nz; st.s *= k; st.ox = px - (px - st.ox) * k; st.oy = py - (py - st.oy) * k; render();
  }

  /* ---------- direction: compass, ground arrows, map cone ---------- */
  function updateDirection() {
    if (!cur) return;
    const pa = panAngle();
    $("needle").setAttribute("transform", `rotate(${-(cur.heading + pa)} 20 20)`);
    document.querySelectorAll(".arrow").forEach(a => {
      a.style.transform = `rotate(${(+a.dataset.angle) - pa}deg) translateY(-130px)`;
    });
    const cone = document.getElementById("cone");
    if (cone) cone.setAttribute("transform", `translate(${cur.x * 2.4} ${cur.y * 2}) rotate(${cur.heading + pa})`);
  }

  function buildArrows() {
    const g = $("ground"); g.innerHTML = "";
    cur.links.forEach(l => {
      if (!byId[l.to]) return;
      const a = document.createElement("div");
      a.className = "arrow"; a.tabIndex = 0; a.setAttribute("role", "button");
      a.setAttribute("aria-label", l.label); a.dataset.angle = l.angle;
      a.innerHTML = '<svg viewBox="0 0 74 74"><path d="M37 6 L68 50 L53 60 L37 37 L21 60 L6 50 Z"/></svg>';
      const lab = $("hoverLabel");
      a.onmouseenter = a.onfocus = () => { lab.textContent = l.label; lab.classList.add("on"); };
      a.onmouseleave = a.onblur = () => lab.classList.remove("on");
      a.onclick = () => go(l.to, l.angle - panAngle());
      a.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); a.click(); } };
      a.onpointerdown = e => e.stopPropagation();
      g.appendChild(a);
    });
    $("hoverLabel").classList.remove("on");
  }

  /* ---------- moving between stops ---------- */
  function loadImage(el, src) {
    return new Promise(res => {
      el.onload = () => res(); el.onerror = () => res(); el.src = src;
      if (el.complete && el.naturalWidth) res();
    });
  }

  async function go(id, angle) {
    const next = byId[id]; if (!next || busy || next === cur) return;
    busy = true;
    await loadImage(back, img(next.id));
    const iw = back.naturalWidth || 1600, ih = back.naturalHeight || 1200;
    back.style.width = iw + "px"; back.style.height = ih + "px";
    const ns = { iw, ih, s: 1, ox: 0, oy: 0 };
    const keepZ = z; z = 1; const old = { ...st }; Object.assign(st, ns); centre(); clamp();
    const target = { ...st }; Object.assign(st, old); z = keepZ;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    back.classList.remove("fade"); front.classList.remove("fade");
    back.style.transition = "none"; back.style.opacity = 0; back.style.filter = "blur(6px)";
    apply(back, target);
    if (cur && angle != null && !reduce) {
      // walk "into" the direction of the arrow
      const a = angle * Math.PI / 180, px = W() / 2 + Math.sin(a) * W() * 0.22, py = H() * 0.62;
      const k = Math.abs(angle) > 120 ? 0.8 : 1.45;
      const t = { s: st.s * k, ox: px - (px - st.ox) * k, oy: py - (py - st.oy) * k };
      front.style.transition = "transform .6s cubic-bezier(.4,0,.6,1), opacity .6s ease, filter .6s ease";
      apply(front, t); front.style.filter = "blur(5px)";
    } else {
      front.style.transition = "opacity .5s ease";
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      back.style.transition = "opacity .6s ease .1s, filter .6s ease .1s";
      back.style.opacity = 1; back.style.filter = "none"; front.style.opacity = 0;
    }));
    await new Promise(r => setTimeout(r, reduce ? 250 : 700));
    front.style.transition = "none"; front.style.filter = "none";
    [front, back] = [back, front];
    z = 1; Object.assign(st, target);
    cur = next; busy = false;
    showStop();
    preloadNeighbours();
  }

  function showStop() {
    $("backdrop").style.backgroundImage = `url("${img(cur.id)}")`;
    $("title").textContent = cur.title;
    $("desc").textContent = cur.desc;
    $("count").textContent = `${S.indexOf(cur) + 1} of ${S.length}`;
    front.alt = cur.title; back.alt = "";
    document.title = `${cur.title} · Venue Walk-through`;
    const tog = $("beforeToggle");
    const hasBefore = cur.before !== null;
    tog.disabled = !hasBefore;
    if (!hasBefore) { tog.checked = false; viewer.classList.remove("show-before"); }
    else { $("beforeImg").src = `images/before-${cur.id}.jpg`; viewer.classList.toggle("show-before", tog.checked); }
    try { history.replaceState(null, "", "#" + cur.id); } catch (e) {}
    buildArrows(); drawMap(); drawThumbs(); render();
  }

  function preloadNeighbours() {
    cur.links.forEach(l => { const i = new Image(); i.src = img(l.to); });
  }

  /* ---------- mini-map ---------- */
  function drawMap() {
    const w = 240, h = 200, P = (x, y) => [x * 2.4, y * 2];
    let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Map of the venue">
      <rect width="${w}" height="${h}" fill="#1f3a2b"/>
      <path d="M${w * .7} 0 Q${w * .78} ${h * .26} ${w} ${h * .42} L${w} 0Z" fill="#3b7ea1"/>
      <text x="${w * .9}" y="18" fill="#e3f2fb" font-size="10" text-anchor="middle">Lake</text>
      <rect x="${w * .38}" y="${h * .86}" width="${w * .24}" height="${h * .14}" fill="#55524a"/>
      <text x="${w * .5}" y="${h * .975}" fill="#d6d1c0" font-size="9" text-anchor="middle">drive</text>
      <path d="M${w * .5} ${h * .84} L${w * .5} ${h * .44}" stroke="#f0b429" stroke-width="2" stroke-dasharray="2 4"/>
      <rect x="${w * .44}" y="${h * .36}" width="${w * .12}" height="${h * .08}" fill="#7a4428" stroke="#f0b429"/>
      <text x="${w * .43}" y="${h * .415}" fill="#fff" font-size="9" text-anchor="end">mandap</text>
      <path d="M${w * .6} ${h * .58} Q${w * .72} ${h * .42} ${w * .84} ${h * .26}" fill="none" stroke="#c8c3b2" stroke-width="2" stroke-dasharray="3 3"/>
      <g id="cone"><path d="M0 0 L-17 -38 A42 42 0 0 1 17 -38 Z" fill="#8ab4f8" opacity=".45"/></g>`;
    S.forEach((p, i) => {
      const [x, y] = P(p.x, p.y), on = p === cur;
      s += `<g class="pt" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.title}">
        <circle cx="${x}" cy="${y}" r="${on ? 8.5 : 6.5}" fill="${on ? "#8ab4f8" : "#fff"}" stroke="#202124" stroke-width="2"/>
        <text x="${x}" y="${y + 3.3}" font-size="9" font-weight="700" text-anchor="middle" fill="#202124">${i + 1}</text>
        <title>${p.title}</title></g>`;
    });
    $("mapSvg").innerHTML = s + "</svg>";
    document.querySelectorAll("#mapSvg .pt").forEach(el => {
      el.onclick = () => go(el.dataset.id, null);
      el.onkeydown = e => { if (e.key === "Enter") go(el.dataset.id, null); };
    });
    updateDirection();
  }

  function drawThumbs() {
    $("thumbs").innerHTML = S.map((p, i) =>
      `<button data-id="${p.id}" class="${p === cur ? "on" : ""}"><img src="images/thumb-${p.id}.jpg" alt="" loading="lazy"><span>${i + 1}. ${p.title}</span></button>`).join("");
    document.querySelectorAll("#thumbs button").forEach(b => b.onclick = () => go(b.dataset.id, null));
  }

  /* ---------- input ---------- */
  const pts = new Map(); let pinch = null, moved = false;
  pano.addEventListener("pointerdown", e => {
    pano.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pano.classList.add("dragging");
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; }
  });
  pano.addEventListener("pointermove", e => {
    const p = pts.get(e.pointerId); if (!p || busy) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = pano.getBoundingClientRect();
      zoomAt(d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch.d = d; return;
    }
    st.ox += dx; st.oy += dy; render();
    if (!moved && Math.abs(dx) + Math.abs(dy) > 2) { moved = true; $("hint").classList.add("gone"); }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) pano.classList.remove("dragging"); };
  pano.addEventListener("pointerup", up); pano.addEventListener("pointercancel", up);
  pano.addEventListener("wheel", e => {
    e.preventDefault(); const r = pano.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  $("zoomIn").onclick = () => zoomAt(1.25, W() / 2, H() / 2);
  $("zoomOut").onclick = () => zoomAt(0.8, W() / 2, H() / 2);
  $("compass").onclick = () => { z = 1; centre(); render(); };
  $("fitBtn").onclick = () => { fit = !fit; $("fitBtn").classList.toggle("on", fit); z = 1; centre(); render(); };
  $("fsBtn").onclick = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    } catch (e) {}
  };
  $("beforeToggle").onchange = e => viewer.classList.toggle("show-before", e.target.checked);
  $("mapSize").onclick = () => $("minimap").classList.toggle("big");
  $("stripToggle").onclick = () => {
    const open = $("strip").classList.toggle("open");
    $("stripToggle").setAttribute("aria-expanded", open);
    if (open) { const on = document.querySelector("#thumbs .on"); on && on.scrollIntoView({ block: "nearest", inline: "center" }); }
  };

  function linkToward(test) {
    const ls = cur.links.map(l => ({ ...l, a: l.angle - panAngle() })).filter(l => test(l.a));
    ls.sort((p, q) => Math.abs(p.a) - Math.abs(q.a));
    return ls[0];
  }
  addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("input")) return;
    if (e.key === "ArrowUp") { e.preventDefault(); const l = linkToward(a => Math.abs(a) <= 60); l && go(l.to, l.a); }
    else if (e.key === "ArrowDown") { e.preventDefault(); const ls = cur.links.filter(l => Math.abs(l.angle) >= 120); ls[0] && go(ls[0].to, ls[0].angle); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); st.ox += 120; render(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); st.ox -= 120; render(); }
    else if (e.key === "+" || e.key === "=") zoomAt(1.25, W() / 2, H() / 2);
    else if (e.key === "-") zoomAt(0.8, W() / 2, H() / 2);
    else if (e.key.toLowerCase() === "b" && !$("beforeToggle").disabled) { $("beforeToggle").click(); }
  });
  addEventListener("resize", () => { if (cur) { centre(); render(); } });
  addEventListener("hashchange", () => { const id = location.hash.slice(1); if (byId[id] && byId[id] !== cur) go(id, null); });

  /* ---------- start ---------- */
  $("venueName").textContent = V.name;
  $("note").textContent = V.note;
  setTimeout(() => $("hint").classList.add("gone"), 7000);
  const startId = byId[location.hash.slice(1)] ? location.hash.slice(1) : V.start;
  front.style.opacity = 0; back.style.opacity = 0;
  go(startId, null);
})();
