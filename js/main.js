/* amirhzarei.ir — no libraries. Small pieces, each guarded so one failing never breaks the rest. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const safe = (fn) => { try { fn(); } catch (e) { console.warn(e); } };
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} },
  };
  const fmt = (n, loc) => Number(n).toLocaleString(loc || "en-GB", { useGrouping: false });

  /* ---------- theme toggle ---------- */
  safe(() => {
    const btn = $("[data-theme-btn]");
    if (!btn) return;
    const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches);
    const paint = () => {
      const dark = isDark();
      btn.textContent = dark ? "🌙" : "☀️";
      const label = dark ? btn.dataset.toLight : btn.dataset.toDark;
      btn.setAttribute("aria-label", label);
      btn.title = label;
    };
    btn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      store.set("az-theme", next);
      paint();
    });
    paint();
  });

  /* ---------- header shadow, progress bar ---------- */
  safe(() => {
    const top = $(".top");
    const bar = $(".progress");
    let tick = false;
    const update = () => {
      tick = false;
      if (top) top.classList.toggle("scrolled", scrollY > 8);
      if (bar) {
        const max = root.scrollHeight - innerHeight;
        bar.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      }
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  });

  /* ---------- aurora parallax + card spotlight + tilt ---------- */
  safe(() => {
    if (reduce || !fine) return;
    const au = $(".aurora");
    addEventListener("pointermove", (e) => {
      if (au) {
        au.style.setProperty("--px", ((e.clientX / innerWidth - 0.5) * 2).toFixed(3));
        au.style.setProperty("--py", ((e.clientY / innerHeight - 0.5) * 2).toFixed(3));
      }
    }, { passive: true });
    $$(".glass").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
    $$(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ty", (x * 7).toFixed(2) + "deg");
        el.style.setProperty("--tx", (-y * 7).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--tx", "0deg");
        el.style.setProperty("--ty", "0deg");
      });
    });
  });

  /* ---------- active menu item for sections on the home page ---------- */
  safe(() => {
    if (!("IntersectionObserver" in window)) return;
    const map = new Map();
    ["skills", "interests"].forEach((id) => {
      const a = $(`.nav [data-nav="${id}"]`);
      const sec = document.getElementById(id);
      if (a && sec) map.set(sec, a);
    });
    if (!map.size) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const a = map.get(e.target);
          if (!a) return;
          if (e.isIntersecting) {
            map.forEach((x) => x.removeAttribute("aria-current"));
            a.setAttribute("aria-current", "true");
          } else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    map.forEach((_, sec) => io.observe(sec));
  });

  /* ---------- language: remember the choice, send Persian browsers to /fa/ once ---------- */
  safe(() => {
    const KEY = "az-lang";
    const here = root.lang;
    const sw = $(".lang");
    if (!sw) return;
    sw.addEventListener("click", () => store.set(KEY, here === "en" ? "fa" : "en"));
    const saved = store.get(KEY);
    if (saved && saved !== here) location.replace(sw.getAttribute("href"));
    else if (!saved && here === "en" && /^fa/i.test(navigator.language || "") && !location.hash) location.replace(sw.getAttribute("href"));
  });

  /* ---------- ECG monitor ---------- */
  safe(() => {
    const mon = $(".monitor");
    const canvas = $(".ecg");
    if (!mon || !canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const out = $("[data-bpm-out]", mon);
    const BASE = +mon.dataset.bpm || 72;
    const FAST = +mon.dataset.bpmHover || 112;
    const SPEED = 240, GAP = 28;
    const toText = mon.dataset.digits === "fa" ? (n) => Math.round(n).toLocaleString("fa-IR", { useGrouping: false }) : (n) => String(Math.round(n));
    const g = (x, m, s, a) => a * Math.exp(-((x - m) * (x - m)) / (2 * s * s));
    const wave = (p) => g(p, 0.14, 0.03, 0.14) + g(p, 0.235, 0.009, -0.13) + g(p, 0.26, 0.011, 1) + g(p, 0.287, 0.011, -0.27) + g(p, 0.5, 0.05, 0.28);

    let W = 1, H = 1, pts = [], sweep = 0, x = 0, phase = 0.1, grad;
    let bpm = BASE, target = BASE, shown = BASE, lastCss = 0, last = 0, running = false;
    const yOf = (v, px) => H * 0.64 - v * H * 0.44 + Math.sin(px / 53) * H * 0.008;

    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.floor(r.width));
      H = Math.max(1, Math.floor(r.height));
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "#1fd1f9");
      grad.addColorStop(0.5, "#34e3a6");
      grad.addColorStop(1, "#8b5cf6");
      pts = []; x = 0; sweep = 0;
      if (reduce) drawStatic();
    }
    function stroke(list) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 2.4;
      ctx.lineJoin = ctx.lineCap = "round";
      ctx.strokeStyle = grad;
      ctx.shadowColor = "#34e3a6";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      list.forEach((p, i) => (i === 0 || p.x < list[i - 1].x ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
    }
    function drawStatic() {
      const per = W / 3.2, list = [];
      for (let px = 0; px <= W; px += 0.5) list.push({ x: px, y: yOf(wave((px / per + 0.1) % 1), px) });
      stroke(list);
    }
    function frame(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
      last = now;
      bpm += (target - bpm) * Math.min(1, dt * 2.5);
      const T = 60 / bpm, dx = SPEED * dt, steps = Math.max(1, Math.ceil(dx / 0.5));
      for (let i = 0; i < steps; i++) {
        x += dx / steps;
        phase = (phase + dx / steps / SPEED / T) % 1;
        if (x >= W) { x -= W; sweep++; }
        pts.push({ x, y: yOf(wave(phase), x), s: sweep });
      }
      while (pts.length && pts[0].s < sweep && pts[0].x < x + GAP) pts.shift();
      while (pts.length && pts[0].s < sweep - 1) pts.shift();
      stroke(pts);
      const head = pts[pts.length - 1];
      if (head) {
        ctx.shadowBlur = 16; ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(head.x, head.y, 3.2, 0, 6.2832); ctx.fill();
      }
      const r = Math.round(bpm);
      if (r !== shown) { shown = r; if (out) out.textContent = toText(r); }
      if (now - lastCss > 160) { lastCss = now; mon.style.setProperty("--beat", (60 / bpm).toFixed(2) + "s"); }
      requestAnimationFrame(frame);
    }
    const start = () => { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
    const stop = () => { running = false; };

    if ("ResizeObserver" in window) new ResizeObserver(size).observe(canvas); else addEventListener("resize", size);
    size();
    if (reduce) return;
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => (es[0].isIntersecting ? start() : stop()), { threshold: 0.05 }).observe(mon);
    else start();
    let timer;
    mon.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") target = FAST; });
    mon.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") target = BASE; });
    mon.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      target = FAST; clearTimeout(timer); timer = setTimeout(() => (target = BASE), 2200);
    });
  });

  /* ---------- piano (WebAudio) ---------- */
  safe(() => {
    const keys = $$(".key");
    if (!keys.length) return;
    let ac;
    const play = (f) => {
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === "suspended") ac.resume();
        const t = ac.currentTime, master = ac.createGain();
        master.gain.setValueAtTime(0, t);
        master.gain.linearRampToValueAtTime(0.3, t + 0.012);
        master.gain.exponentialRampToValueAtTime(0.0008, t + 1.7);
        master.connect(ac.destination);
        [[1, 1], [2, 0.3], [3, 0.12], [4, 0.05]].forEach(([m, a]) => {
          const o = ac.createOscillator(), og = ac.createGain();
          o.type = "sine"; o.frequency.value = f * m; og.gain.value = a;
          o.connect(og).connect(master); o.start(t); o.stop(t + 1.8);
        });
      } catch (_) {}
    };
    keys.forEach((k) => {
      const hit = () => { play(+k.dataset.f); k.classList.add("down"); setTimeout(() => k.classList.remove("down"), 170); };
      k.addEventListener("pointerdown", hit);
      k.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(); } });
    });
  });

  /* ---------- tiny cached fetch (1 hour) ---------- */
  const cached = async (key, url, ttl = 3600e3) => {
    try {
      const c = JSON.parse(store.get(key) || "null");
      if (c && Date.now() - c.t < ttl) return c.d;
    } catch (_) {}
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ctl.signal, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      store.set(key, JSON.stringify({ t: Date.now(), d }));
      return d;
    } finally { clearTimeout(to); }
  };

  /* ---------- GitHub card ---------- */
  safe(() => {
    const card = $("[data-gh]");
    if (!card) return;
    const user = card.dataset.gh, loc = card.dataset.locale;
    const list = $("[data-gh-list]", card);
    Promise.all([
      cached("az-gh-u", `https://api.github.com/users/${user}`),
      cached("az-gh-r", `https://api.github.com/users/${user}/repos?sort=pushed&per_page=3`),
    ]).then(([u, repos]) => {
      $("[data-gh-repos]", card).textContent = fmt(u.public_repos ?? 0, loc);
      $("[data-gh-followers]", card).textContent = fmt(u.followers ?? 0, loc);
      list.textContent = "";
      (repos || []).slice(0, 3).forEach((r) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = r.html_url; a.target = "_blank"; a.rel = "noopener";
        const n = document.createElement("span"); n.textContent = r.name; n.dir = "ltr";
        const s = document.createElement("small"); s.textContent = r.language || "";
        a.append(n, s); li.append(a); list.append(li);
      });
      if (!list.children.length) list.innerHTML = "";
    }).catch(() => {
      list.textContent = "";
      const li = document.createElement("li");
      li.className = "gh-note"; li.textContent = card.dataset.error; list.append(li);
    });
  });

  /* ---------- calendars: Formula 1 + FC Barcelona (data is inlined in the page, no network) ---------- */
  safe(() => {
    const tiles = $$("[data-cal]");
    const dataEl = $("#cal-data");
    if (!tiles.length || !dataEl) return;
    const data = JSON.parse(dataEl.textContent);
    const GRACE = { f1: 2.5 * 3600e3, barca: 2.5 * 3600e3 };

    tiles.forEach((card) => {
      const kind = card.dataset.cal, loc = card.dataset.locale, lang = card.dataset.lang;
      const name = $("[data-name]", card), meta = $("[data-meta]", card), list = $("[data-list]", card);
      const el = { d: $("[data-d]", card), h: $("[data-h]", card), m: $("[data-m]", card), s: $("[data-s]", card) };
      const set = (v) => Object.keys(el).forEach((k) => (el[k].textContent = v[k]));
      const two = (n) => (n < 10 ? fmt(0, loc) + fmt(n, loc) : fmt(n, loc));
      const dayFmt = (iso) => new Date(iso).toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" });
      const timeFmt = (iso) => new Date(iso).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", hour12: false });
      const when = (e) => (e.utc ? new Date(e.utc) : new Date(e.date + "T23:59:59Z"));

      // items: normalise both calendars to {title, sub, at(Date), utc|null}
      const items = (kind === "f1" ? data.f1 : data.barca).map((e) => {
        if (kind === "f1") return { title: e[lang], sub: e.place[lang], utc: e.utc, at: when(e), date: e.utc };
        const side = e.home === true ? card.dataset.home : e.home === false ? card.dataset.away : card.dataset.neutral;
        const B = lang === "fa" ? "بارسلونا" : "Barça";
        const t = e.home === false ? `${e.opp[lang]} – ${B}` : `${B} – ${e.opp[lang]}`;
        return { title: t, sub: `${e.comp[lang]} · ${side}`, utc: e.utc, at: when(e), date: e.utc || e.date + "T12:00:00Z" };
      });
      const slot = (e) => (e.utc ? `${dayFmt(e.utc)} · ${timeFmt(e.utc)}` : `${dayFmt(e.date)} · ${card.dataset.tba}`);

      const render = () => {
        const now = Date.now();
        const up = items.filter((e) => e.at.getTime() + GRACE[kind] > now);
        list.textContent = "";
        if (!up.length) {
          name.textContent = card.dataset.none || card.dataset.ended;
          meta.textContent = "";
          set({ d: "–", h: "–", m: "–", s: "–" });
          $(".cal-up", card).hidden = true;
          return null;
        }
        const first = up[0];
        name.textContent = first.title;
        meta.textContent = `${first.sub} · ${slot(first)}`;
        up.slice(1, card.dataset.cal === "f1" ? 3 : 4).forEach((e) => {
          const li = document.createElement("li");
          const a = document.createElement("span"); a.textContent = e.title;
          const b = document.createElement("small"); b.textContent = slot(e);
          li.append(a, b); list.append(li);
        });
        $(".cal-up", card).hidden = !list.children.length;
        return first;
      };

      let target = render();
      const tick = () => {
        if (!target) return;
        if (!target.utc) { set({ d: "–", h: "–", m: "–", s: "–" }); return; }
        const ms = target.at - Date.now();
        if (ms <= 0) {
          if (ms < -GRACE[kind]) { target = render(); return; }
          name.textContent = card.dataset.live; set({ d: two(0), h: two(0), m: two(0), s: two(0) }); return;
        }
        const t = Math.floor(ms / 1000);
        set({ d: fmt(Math.floor(t / 86400), loc), h: two(Math.floor(t / 3600) % 24), m: two(Math.floor(t / 60) % 60), s: two(t % 60) });
      };
      tick();
      if (!reduce) setInterval(tick, 1000);
    });
  });

  /* ---------- volleyball rally ---------- */
  safe(() => {
    const ball = $("[data-ball]");
    const out = $("[data-rally]");
    if (!ball || !out) return;
    const loc = out.dataset.locale;
    let n = 0, idle;
    ball.addEventListener("click", () => {
      n++;
      out.textContent = fmt(n, loc);
      ball.classList.remove("hop");
      void ball.offsetWidth;
      ball.classList.add("hop");
      clearTimeout(idle);
      idle = setTimeout(() => { n = 0; out.textContent = fmt(0, loc); }, 3500);
    });
  });

  /* ---------- contact brief builder ---------- */
  safe(() => {
    const form = $("[data-brief]");
    if (!form) return;
    const preview = $("[data-preview]", form), status = $("[data-status]", form);
    const msg = () => {
      const name = form.name.value.trim() || form.dataset.fallback;
      return form.dataset.template
        .replace("{name}", name)
        .replace("{type}", form.type.value)
        .replace("{details}", form.details.value.trim())
        .replace(/\s+$/, "");
    };
    const update = () => { preview.textContent = msg(); };
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = msg();
      const via = form.querySelector('input[name="via"]:checked');
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {}
      status.textContent = ok ? form.dataset.copied : form.dataset.failed;
      if (via) {
        const url = via.value.startsWith("mailto:") ? via.value + "?body=" + encodeURIComponent(text) : via.value;
        window.open(url, "_blank", "noopener");
      }
    });
  });
})();
