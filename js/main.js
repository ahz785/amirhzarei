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

  /* ---------- header shadow, progress bar, back-to-top ---------- */
  safe(() => {
    const top = $(".top");
    const bar = $(".progress");
    const jump = $("[data-top]");
    const update = () => {
      if (top) top.classList.toggle("scrolled", scrollY > 8);
      if (bar) {
        const max = root.scrollHeight - innerHeight;
        bar.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      }
      if (jump) jump.classList.toggle("show", scrollY > 360);
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    if (jump) jump.addEventListener("click", (e) => {
      e.preventDefault();
      const behavior = reduce ? "auto" : "smooth";
      try { window.scrollTo({ top: 0, left: 0, behavior }); } catch (_) { window.scrollTo(0, 0); }
      /* guarantee the jump even if smooth scrolling is interrupted */
      setTimeout(() => {
        if (window.scrollY > 1) {
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      }, reduce ? 0 : 900);
    });
    update();
  });

  /* ---------- reveal cards as they scroll into view ---------- */
  safe(() => {
    if (reduce || !("IntersectionObserver" in window)) return;
    const SEL = ".sec-head, .project, .offer, .skill, .tile, .about, .overview, .built-item, .gallery figure, .included, .process, .faq details, .band";
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    root.classList.add("reveal-ready");
    $$(SEL).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight * 0.92) {
        el.classList.add("reveal");
        io.observe(el);
      }
    });
  });

  /* ---------- aurora parallax + card spotlight ---------- */
  safe(() => {
    if (reduce || !fine) return;
    const au = $(".aurora");
    addEventListener("pointermove", (e) => {
      if (au) {
        au.style.setProperty("--px", ((e.clientX / innerWidth - 0.5) * 2).toFixed(3));
        au.style.setProperty("--py", ((e.clientY / innerHeight - 0.5) * 2).toFixed(3));
      }
    }, { passive: true });
    $$(".glass,.btn,.tile-btn,.pedal,.hero-chip,.via-chip span,.theme,.lang,.to-top,.collapse-btn").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  });

  /* ---------- cursor: soft spotlight + drifting snow dust ---------- */
  safe(() => {
    if (!fine || reduce) return;
    const HOT = "a,button,input,textarea,select,label,summary,[role='button'],.tile,.project,.offer,.quick";
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    const cv = document.createElement("canvas");
    cv.className = "cursor-canvas";
    cv.setAttribute("aria-hidden", "true");
    document.body.append(glow, cv);
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const vars = () => {
      const cs = getComputedStyle(root);
      const list = ["--a2", "--a3", "--a5", "--a4"].map((k) => cs.getPropertyValue(k).trim()).filter(Boolean);
      return list.length ? list : ["#9fb4d8"];
    };
    let cols = vars();
    let dpr = 1, W = 0, H = 0;
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.width = Math.floor(innerWidth * dpr);
      H = cv.height = Math.floor(innerHeight * dpr);
    };
    size();
    addEventListener("resize", size, { passive: true });

    const parts = [];
    let tx = innerWidth / 2, ty = innerHeight / 2;
    let gx = tx, gy = ty, px = tx, py = ty;
    let raf = 0, last = 0, lastSpawn = 0, started = false, hot = false;

    const start = () => {
      gx = tx; gy = ty;
      started = true;
      document.body.classList.add("cursor-ready");
    };

    const draw = (p) => {
      const a = Math.max(0, p.life) ** 1.6;
      const color = cols[p.c % cols.length];
      const x = p.x * dpr, y = p.y * dpr, r = p.r * dpr;
      ctx.fillStyle = color;
      ctx.globalAlpha = a * 0.06;
      ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = a * 0.34;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      if (p.star) {
        ctx.globalAlpha = a * 0.22;
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.8 * dpr;
        ctx.beginPath();
        ctx.moveTo(x - r * 2.8, y); ctx.lineTo(x + r * 2.8, y);
        ctx.moveTo(x, y - r * 2.8); ctx.lineTo(x, y + r * 2.8);
        ctx.stroke();
      }
    };

    const frame = (now) => {
      raf = 0;
      const dt = Math.min(2.5, (now - (frame.t || now)) / 16.667) || 1;
      frame.t = now;
      gx += (tx - gx) * Math.min(1, 0.1 * dt);
      gy += (ty - gy) * Math.min(1, 0.1 * dt);
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.965, dt);
        p.vy = p.vy * Math.pow(0.965, dt) + 0.012 * dt;
        p.life -= 0.017 * dt;
        if (p.life <= 0 || p.x < -40 || p.x > innerWidth + 40 || p.y > innerHeight + 40) { parts.splice(i, 1); continue; }
        draw(p);
      }
      ctx.globalAlpha = 1;
      if (parts.length || now - last < 400) raf = requestAnimationFrame(frame);
      else frame.t = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = e.clientX; ty = e.clientY;
      if (!started) start();
      const dx = tx - px, dy = ty - py;
      const dist = Math.hypot(dx, dy);
      const now = performance.now();
      if (now - lastSpawn > 40 && dist > 2) {
        lastSpawn = now;
        const n = dist > 34 ? 2 : 1;
        for (let k = 0; k < n && parts.length < 48; k++) {
          const t = (k + 1) / n;
          parts.push({
            x: px + dx * t, y: py + dy * t,
            vx: -dx * 0.09 + (Math.random() - 0.5) * 0.5,
            vy: -dy * 0.09 + (Math.random() - 0.5) * 0.5 - 0.08,
            r: 0.5 + Math.random() * 1.15,
            life: 0.7 + Math.random() * 0.3,
            c: (Math.random() * cols.length) | 0,
            star: Math.random() < 0.1,
          });
        }
      }
      px = tx; py = ty; last = now;
      const h = !!(e.target.closest && e.target.closest(HOT));
      if (h !== hot) { hot = h; document.body.classList.toggle("cursor-hot", h); }
      kick();
    }, { passive: true });

    /* follow theme switches without polling */
    if ("MutationObserver" in window) new MutationObserver(() => { cols = vars(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    if (scheme.addEventListener) scheme.addEventListener("change", () => { cols = vars(); });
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
      grad.addColorStop(0, "#22d3ee");
      grad.addColorStop(0.5, "#38bdf8");
      grad.addColorStop(1, "#2563eb");
      pts = []; x = 0; sweep = 0;
      if (reduce) drawStatic();
    }
    function stroke(list) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 2.4;
      ctx.lineJoin = ctx.lineCap = "round";
      ctx.strokeStyle = grad;
      ctx.shadowColor = "#38bdf8";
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

  /* ---------- piano (WebAudio): sampled grand piano with a real sustain pedal ---------- */
  safe(() => {
    const keys = $$(".key");
    if (!keys.length) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const holder = $(".piano");
    const base = (holder && holder.dataset.audio) || "audio/piano/";
    /* Salamander Grand Piano samples (Alexander Holm, CC BY 3.0): nearest sample is pitch-shifted */
    const SAMPLES = [
      [261.63, "C4.mp3"], [311.13, "Ds4.mp3"], [369.99, "Fs4.mp3"], [440.0, "A4.mp3"],
      [523.25, "C5.mp3"], [622.25, "Ds5.mp3"], [739.99, "Fs5.mp3"], [880.0, "A5.mp3"],
      [1046.5, "C6.mp3"],
    ];
    let ac, master, verb, hammer = null;
    let pedal = false;
    const active = new Map();
    const sustained = new Set();
    const samples = [];
    let loadState = 0; /* 0 idle, 1 loading, 2 ready, -1 failed */

    const build = () => {
      ac = new Ctx();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 22;
      comp.ratio.value = 3;
      comp.attack.value = 0.003;
      comp.release.value = 0.24;
      master = ac.createGain();
      master.gain.value = 0.82;
      master.connect(comp).connect(ac.destination);

      /* a warm wooden room, built from a decaying noise impulse */
      verb = ac.createConvolver();
      const len = Math.floor(ac.sampleRate * 2.4);
      const ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const n = Math.random() * 2 - 1;
          lp += (n - lp) * 0.38;
          d[i] = lp * Math.pow(1 - i / len, 2.5);
        }
      }
      verb.buffer = ir;
      const wet = ac.createGain();
      wet.gain.value = 0.17;
      verb.connect(wet).connect(master);

      /* hammer noise for the fallback synth */
      hammer = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.045), ac.sampleRate);
      const hd = hammer.getChannelData(0);
      for (let i = 0; i < hd.length; i++) hd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / hd.length, 3);
    };

    const loadSamples = async () => {
      if (loadState === 1 || loadState === 2) return;
      loadState = 1;
      try {
        if (!ac) build();
        const decoded = await Promise.all(
          SAMPLES.map(async ([f, name]) => {
            const r = await fetch(base + name);
            if (!r.ok) throw new Error(String(r.status));
            const ab = await r.arrayBuffer();
            return [f, await ac.decodeAudioData(ab)];
          })
        );
        samples.push(...decoded);
        loadState = 2;
      } catch (_) {
        loadState = -1;
      }
    };

    const damp = (v, fast = 0.085) => {
      if (!v || v.damped) return;
      v.damped = true;
      try {
        const t = ac.currentTime;
        const g = v.gate.gain;
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
        else {
          g.cancelScheduledValues(t);
          g.setValueAtTime(Math.max(0.0001, g.value), t);
        }
        g.setTargetAtTime(0.0001, t, fast);
        if (v.tone) {
          v.tone.frequency.cancelScheduledValues(t);
          v.tone.frequency.setTargetAtTime(Math.max(280, v.f * 1.4), t, fast * 1.5);
        }
        if (v.src) {
          try { v.src.stop(t + fast * 7 + 0.06); } catch (_) {}
        }
        if (v.oscs) v.oscs.forEach((o) => { try { o.stop(t + fast * 7 + 0.12); } catch (_) {} });
      } catch (_) {}
    };

    const nearest = (f) => {
      let best = samples[0], dist = Infinity;
      for (const s of samples) {
        const d = Math.abs(Math.log2(f / s[0]));
        if (d < dist) { dist = d; best = s; }
      }
      return best;
    };

    const route = (gate, f) => {
      const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      if (pan) {
        pan.pan.value = Math.max(-0.5, Math.min(0.5, Math.log2(f / 440) * 0.42));
        gate.connect(pan);
        pan.connect(master);
        const send = ac.createGain();
        send.gain.value = 0.2;
        pan.connect(send).connect(verb);
      } else {
        gate.connect(master);
        const send = ac.createGain();
        send.gain.value = 0.2;
        gate.connect(send).connect(verb);
      }
    };

    const playSample = (key, f, sample) => {
      const [sf, buf] = sample;
      const t = ac.currentTime;
      const rate = f / sf;
      const vel = 0.74 + Math.random() * 0.16;
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;

      /* strings lose brightness as the note dies away — and faster once damped */
      const tone = ac.createBiquadFilter();
      tone.type = "lowpass";
      tone.Q.value = 0.18;
      tone.frequency.setValueAtTime(Math.min(17500, f * 20 + 3200), t);
      tone.frequency.setTargetAtTime(Math.max(1500, f * 5), t + 0.04, 1.6);

      const gate = ac.createGain();
      gate.gain.setValueAtTime(vel, t);

      src.connect(tone).connect(gate);
      route(gate, f);
      src.start(t);
      src.stop(t + buf.duration / rate + 0.05);
      return { gate, tone, src, f, key, down: true, damped: false };
    };

    /* fallback voice: inharmonic partials + unison shimmer, sustains while gated */
    const playSynth = (key, f) => {
      const t = ac.currentTime;
      const low = f < 220;
      const vel = 0.86 + Math.random() * 0.2;
      const bus = ac.createGain();
      const gate = ac.createGain();
      gate.gain.value = 1;
      const tone = ac.createBiquadFilter();
      tone.type = "lowpass";
      tone.Q.value = 0.35;
      tone.frequency.setValueAtTime(Math.min(16000, f * 16 + 1200), t);
      tone.frequency.setTargetAtTime(Math.max(900, f * 3.4), t + 0.02, 0.9);
      bus.connect(tone).connect(gate);
      route(gate, f);

      const tau = low ? 1.9 : f < 440 ? 1.45 : 1.05;
      bus.gain.setValueAtTime(0.0001, t);
      bus.gain.exponentialRampToValueAtTime(0.9 * vel, t + 0.006);
      bus.gain.setTargetAtTime(0.0001, t + 0.006, tau);

      const n = ac.createBufferSource();
      n.buffer = hammer;
      const nf = ac.createBiquadFilter();
      nf.type = "bandpass";
      nf.frequency.value = Math.min(5200, f * 7);
      nf.Q.value = 0.9;
      const ng = ac.createGain();
      ng.gain.value = low ? 0.16 : 0.1;
      n.connect(nf).connect(ng).connect(bus);
      n.start(t);

      const oscs = [];
      const B = 0.00035;
      for (let k = 1; k <= 9; k++) {
        const pf = f * k * Math.sqrt(1 + B * k * k);
        if (pf > 15000) break;
        const amp = (0.7 / Math.pow(k, 1.18)) * (k % 2 ? 1 : 0.72);
        const dTau = Math.max(0.4, tau / Math.pow(k, 0.72));
        const strings = k <= 3 ? [-3.2, 3.2] : [0];
        strings.forEach((cents) => {
          const o = ac.createOscillator();
          o.type = "sine";
          o.frequency.value = pf;
          o.detune.value = cents + (Math.random() - 0.5) * 1.6;
          const og = ac.createGain();
          og.gain.setValueAtTime(0.0001, t);
          og.gain.exponentialRampToValueAtTime(amp / strings.length, t + 0.01);
          og.gain.setTargetAtTime(0.0001, t + 0.01, dTau);
          o.connect(og).connect(bus);
          o.start(t);
          o.stop(t + 18);
          oscs.push(o);
        });
      }
      return { gate, tone, oscs, f, key, down: true, damped: false };
    };

    const play = (key, f) => {
      try {
        if (!ac) build();
        if (ac.state === "suspended") ac.resume();
        const prev = active.get(key);
        if (prev) { damp(prev, 0.045); active.delete(key); }
        /* re-striking a pedal-sustained key should replace its old voice, not stack it */
        sustained.forEach((v) => {
          if (v.key === key) { damp(v, 0.045); sustained.delete(v); }
        });
        if (loadState === 0) loadSamples();
        const v = loadState === 2 ? playSample(key, f, nearest(f)) : playSynth(key, f);
        active.set(key, v);
      } catch (_) {}
    };
    const start = (k) => {
      if (k.classList.contains("down")) return;
      k.classList.add("down");
      play(k, +k.dataset.f);
    };
    const stop = (k) => {
      const v = active.get(k);
      if (!v) { k.classList.remove("down"); return; }
      v.down = false;
      active.delete(k);
      k.classList.remove("down");
      if (pedal) sustained.add(v);
      else damp(v, 0.075);
    };
    keys.forEach((k) => {
      k.addEventListener("pointerdown", (e) => {
        if (typeof e.button === "number" && e.button !== 0) return;
        e.preventDefault();
        start(k);
      });
      k.addEventListener("pointerup", () => stop(k));
      k.addEventListener("pointercancel", () => stop(k));
      k.addEventListener("pointerleave", () => stop(k));
      k.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (!e.repeat) start(k);
      });
      k.addEventListener("keyup", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        stop(k);
      });
      k.addEventListener("blur", () => stop(k));
    });

    const pedalBtn = $("[data-pedal]");
    if (pedalBtn) {
      const setPedal = (on) => {
        pedal = on;
        pedalBtn.classList.toggle("on", on);
        pedalBtn.setAttribute("aria-pressed", String(on));
        if (!on) {
          sustained.forEach((v) => damp(v, 0.14));
          sustained.clear();
        }
      };
      pedalBtn.addEventListener("click", () => setPedal(!pedal));
      setPedal(false);
    }

    /* warm the samples in the background so the first key press is immediate */
    const preload = () => { if (loadState === 0) loadSamples(); };
    if ("requestIdleCallback" in window) requestIdleCallback(preload, { timeout: 1500 });
    else setTimeout(preload, 500);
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

  /* ---------- live Tehran clock (footer) ---------- */
  safe(() => {
    const zone = "Asia/Tehran";
    $$("[data-clock]").forEach((card) => {
      const loc = card.dataset.locale || "en-GB";
      const time = $("[data-clock-time]", card);
      const jalali = $("[data-clock-jalali]", card);
      const gregorian = $("[data-clock-gregorian]", card);
      const timeFmt = new Intl.DateTimeFormat(loc, { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
      const dateOpts = { timeZone: zone, day: "numeric", month: "short", year: "numeric" };
      const jalaliFmt = new Intl.DateTimeFormat(loc + "-u-ca-persian", dateOpts);
      const gregFmt = new Intl.DateTimeFormat(loc + "-u-ca-gregory", dateOpts);
      const date = (f, now) => f.formatToParts(now).filter((p) => p.type !== "era").map((p) => p.value).join("").trim();
      const tick = () => {
        const now = new Date();
        if (time) time.textContent = timeFmt.format(now);
        if (jalali) jalali.textContent = date(jalaliFmt, now);
        if (gregorian) gregorian.textContent = date(gregFmt, now);
      };
      tick();
      setInterval(tick, 1000);
    });
  });

  /* ---------- calendars: Formula 1, FC Barcelona, Volleyball (data is inlined in the page, no network) ---------- */
  safe(() => {
    const tiles = $$("[data-cal]");
    const dataEl = $("#cal-data");
    if (!tiles.length || !dataEl) return;
    const data = JSON.parse(dataEl.textContent);
    const GRACE = { f1: 2.5 * 3600e3, barca: 2.5 * 3600e3, volley: 2.5 * 3600e3 };

    tiles.forEach((card) => {
      const kind = card.dataset.cal, loc = card.dataset.locale, lang = card.dataset.lang;
      const name = $("[data-name]", card), meta = $("[data-meta]", card), list = $("[data-list]", card);
      const el = { d: $("[data-d]", card), h: $("[data-h]", card), m: $("[data-m]", card), s: $("[data-s]", card) };
      const clock = $(".f1-clock", card);
      const nextHint = $(".cal-next", card);
      const upHint = $(".cal-up", card);
      const lastBox = $("[data-cal-last]", card);
      const lastLabel = $("[data-last-label]", card), lastTitle = $("[data-last-title]", card), lastMeta = $("[data-last-meta]", card);
      const lastWin = $("[data-last-win]", card), lastWinner = $("[data-last-winner]", card), lastTeam = $("[data-last-team]", card);
      const set = (v) => Object.keys(el).forEach((k) => (el[k].textContent = v[k]));
      const two = (n) => (n < 10 ? fmt(0, loc) + fmt(n, loc) : fmt(n, loc));
      const dateAt = (iso) => (iso && iso.length <= 10 ? new Date(iso + "T12:00:00Z") : new Date(iso));
      const dayFmt = (iso) => dateAt(iso).toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" });
      const timeFmt = (iso) => new Date(iso).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", hour12: false });
      const when = (e) => (e.utc ? new Date(e.utc) : new Date(e.date + "T23:59:59Z"));
      const pick = (o) => (!o ? "" : typeof o === "string" ? o : o[lang] || o.en || "");

      const raw = kind === "f1" ? data.f1 || [] : kind === "barca" ? data.barca || [] : data.volley && data.volley.next ? [data.volley.next] : [];
      const items = raw.map((e) => {
        if (kind === "f1") return { title: pick(e), sub: pick(e.place), utc: e.utc, at: when(e) };
        if (kind === "volley") return { title: `${pick(e.home)} – ${pick(e.away)}`, sub: card.dataset.comp || "", utc: e.utc, at: when(e) };
        const side = e.home === true ? card.dataset.home : e.home === false ? card.dataset.away : card.dataset.neutral;
        const B = lang === "fa" ? "بارسلونا" : "Barça";
        const t = e.home === false ? `${pick(e.opp)} – ${B}` : `${B} – ${pick(e.opp)}`;
        return { title: t, sub: `${pick(e.comp)} · ${side}`, utc: e.utc, at: when(e) };
      });
      const slot = (e) => (e.utc ? `${dayFmt(e.utc)} · ${timeFmt(e.utc)}` : `${dayFmt(e.date)} · ${card.dataset.tba}`);

      const showLast = () => {
        if (!lastBox) return false;
        if (kind === "f1" && data.f1last) {
          const L = data.f1last;
          lastLabel.textContent = card.dataset.last || "";
          lastTitle.textContent = pick(L.race);
          lastMeta.textContent = [pick(L.place), L.date ? dayFmt(L.date) : ""].filter(Boolean).join(" · ");
          if (lastWin) {
            lastWin.hidden = false;
            lastWinner.textContent = pick(L.winner);
            lastTeam.textContent = pick(L.team);
          }
          lastBox.hidden = false;
          return true;
        }
        if (kind === "volley" && data.volley && data.volley.last) {
          const L = data.volley.last;
          lastLabel.textContent = card.dataset.lastNews || "";
          lastTitle.textContent = pick(L.title) || pick(L.event);
          lastMeta.textContent = [pick(L.detail) || pick(L.event), L.date ? dayFmt(L.date) : ""].filter(Boolean).join(" · ");
          if (lastWin) lastWin.hidden = true;
          lastBox.hidden = false;
          return true;
        }
        lastBox.hidden = true;
        return false;
      };

      const render = () => {
        const now = Date.now();
        const up = items.filter((e) => e.at.getTime() + GRACE[kind] > now);
        list.textContent = "";
        if (!up.length) {
          if (clock) clock.hidden = true;
          if (nextHint) nextHint.hidden = true;
          if (upHint) upHint.hidden = true;
          set({ d: "–", h: "–", m: "–", s: "–" });
          if (showLast()) {
            name.hidden = true;
            meta.hidden = true;
          } else {
            name.hidden = false;
            meta.hidden = false;
            name.textContent = kind === "f1" ? card.dataset.ended : card.dataset.none || card.dataset.ended;
            meta.textContent = "";
          }
          return null;
        }
        if (lastBox) lastBox.hidden = true;
        name.hidden = false;
        meta.hidden = false;
        if (clock) clock.hidden = false;
        if (nextHint) nextHint.hidden = false;
        const first = up[0];
        name.textContent = first.title;
        meta.textContent = `${first.sub} · ${slot(first)}`;
        up.slice(1, kind === "f1" ? 3 : 9).forEach((e) => {
          const li = document.createElement("li");
          const a = document.createElement("span"); a.textContent = e.title;
          const b = document.createElement("small"); b.textContent = slot(e);
          li.append(a, b); list.append(li);
        });
        if (upHint) upHint.hidden = !list.children.length;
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
      setInterval(tick, 1000);
    });
  });

  /* ---------- chess: forced-mate puzzles ---------- */
  safe(() => {
    const card = $("[data-chess]");
    const dataEl = $("#chess-data");
    const board = $("[data-chess-board]", card || document);
    if (!card || !dataEl || !board) return;
    let puzzles;
    try { puzzles = JSON.parse(dataEl.textContent); } catch (_) { return; }
    if (!Array.isArray(puzzles) || !puzzles.length) return;

    const msg = $("[data-chess-msg]", card);
    const count = $("[data-chess-count]", card);
    const hintBtn = $("[data-chess-hint]", card);
    const nextBtn = $("[data-chess-next]", card);
    const loc = card.dataset.locale || "en-GB";
    const mateTpl = card.dataset.mateIn || "Mate in {n}";
    const replyTpl = card.dataset.reply || "Black plays {move} — your move.";
    const goodMsg = card.dataset.good || "Good — keep going.";
    const squares = {};
    let index = 0, puzzle, pieces = {}, selected = "", hintSq = "", lastMove = null;
    let ply = 0, solved = false, busy = false, timer = 0, drag = null, suppressClick = 0;

    for (let rank = 8; rank >= 1; rank--) {
      for (let file = 0; file < 8; file++) {
        const sq = String.fromCharCode(97 + file) + rank;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sq " + ((file + rank) % 2 ? "dark" : "light");
        btn.dataset.sq = sq;
        btn.setAttribute("role", "gridcell");
        btn.setAttribute("aria-label", sq);
        const glyph = document.createElement("span");
        glyph.className = "pc";
        glyph.setAttribute("aria-hidden", "true");
        btn.append(glyph);
        btn.addEventListener("click", () => clickSq(sq));
        btn.addEventListener("pointerdown", (e) => startDrag(e));
        board.append(btn);
        squares[sq] = btn;
      }
    }

    const parseFen = (fen) => {
      const out = {};
      fen.split(" ")[0].split("/").forEach((row, ri) => {
        let file = 0;
        for (const ch of row) {
          if (/\d/.test(ch)) { file += Number(ch); continue; }
          if (file < 8) out[String.fromCharCode(97 + file) + (8 - ri)] = ch;
          file++;
        }
      });
      return out;
    };
    const apply = (m) => {
      const moving = pieces[m.from];
      if (!moving) return;
      const color = moving === moving.toUpperCase() ? "w" : "b";
      // en passant: a pawn lands diagonally on an empty square
      if (moving.toLowerCase() === "p" && m.from[0] !== m.to[0] && !pieces[m.to]) {
        delete pieces[m.to[0] + m.from[1]];
      }
      delete pieces[m.from];
      pieces[m.to] = m.promo ? (color === "w" ? m.promo.toUpperCase() : m.promo.toLowerCase()) : moving;
      // castling: bring the rook along when the king moves two files
      if (moving.toLowerCase() === "k" && Math.abs(m.from.charCodeAt(0) - m.to.charCodeAt(0)) === 2) {
        const rank = m.from[1];
        if (m.to[0] === "g" && pieces["h" + rank]) { pieces["f" + rank] = pieces["h" + rank]; delete pieces["h" + rank]; }
        if (m.to[0] === "c" && pieces["a" + rank]) { pieces["d" + rank] = pieces["a" + rank]; delete pieces["a" + rank]; }
      }
      lastMove = { from: m.from, to: m.to };
    };
    const paint = () => {
      Object.keys(squares).forEach((sq) => {
        const btn = squares[sq];
        const p = pieces[sq];
        const glyph = btn.firstElementChild;
        glyph.className = p ? "pc " + (p === p.toUpperCase() ? "w" : "b") + p.toLowerCase() : "pc";
        btn.classList.remove("sel", "hint", "solved", "last");
        if (sq === selected) btn.classList.add("sel");
        if (sq === hintSq) btn.classList.add("hint");
        if (lastMove && (sq === lastMove.from || sq === lastMove.to)) btn.classList.add("last");
        if (solved && lastMove && sq === lastMove.to) btn.classList.add("solved");
        btn.setAttribute("aria-label", sq + (p ? " " + p : ""));
      });
    };
    const setMsg = (text, cls) => {
      if (!msg) return;
      msg.textContent = text || "";
      msg.className = "chess-msg" + (cls ? " " + cls : "");
    };
    const shake = () => {
      board.classList.remove("shake");
      void board.offsetWidth;
      board.classList.add("shake");
    };
    const finish = () => {
      solved = true;
      busy = false;
      setMsg(puzzle.solution, "ok");
      paint();
    };
    const opponentReply = () => {
      const reply = puzzle.line[ply];
      if (!reply) return finish();
      busy = true;
      paint();
      timer = setTimeout(() => {
        apply(reply);
        ply++;
        busy = false;
        setMsg(replyTpl.replace("{move}", "\u2068" + (reply.san || (reply.from + "–" + reply.to)) + "\u2069"), "hint");
        paint();
        if (ply >= puzzle.line.length) finish();
      }, 520);
    };
    const load = (i) => {
      index = ((i % puzzles.length) + puzzles.length) % puzzles.length;
      puzzle = puzzles[index];
      clearDrag();
      suppressClick = 0;
      pieces = parseFen(puzzle.fen);
      selected = "";
      hintSq = "";
      lastMove = null;
      ply = 0;
      solved = false;
      busy = false;
      clearTimeout(timer);
      board.classList.remove("shake");
      setMsg("", "");
      paint();
      if (count) {
        const bits = [`${fmt(index + 1, loc)}/${fmt(puzzles.length, loc)}`];
        if (puzzle.mate) bits.push(mateTpl.replace("{n}", fmt(puzzle.mate, loc)));
        if (puzzle.rating) bits.push(fmt(puzzle.rating, loc));
        count.textContent = bits.join(" · ");
      }
    };
    const tryMove = (from, to) => {
      const move = puzzle.line[ply];
      if (!move || from !== move.from || to !== move.to) return false;
      selected = "";
      apply(move);
      ply++;
      paint();
      if (ply >= puzzle.line.length) { finish(); return true; }
      setMsg(goodMsg, "hint");
      opponentReply();
      return true;
    };
    const clickSq = (sq) => {
      if (solved || busy || performance.now() < suppressClick) return;
      hintSq = "";
      const p = pieces[sq];
      if (!selected) {
        if (!p || p !== p.toUpperCase()) return;
        selected = sq;
        setMsg("", "");
        paint();
        return;
      }
      if (sq === selected) {
        selected = "";
        paint();
        return;
      }
      if (p && p === p.toUpperCase()) {
        selected = sq;
        setMsg("", "");
        paint();
        return;
      }
      const from = selected;
      if (tryMove(from, sq)) return;
      selected = "";
      setMsg(card.dataset.wrong || "", "bad");
      shake();
      paint();
    };

    const pieceClass = (p) => (p === p.toUpperCase() ? "w" : "b") + p.toLowerCase();
    const clearDrag = () => {
      if (!drag) return;
      if (drag.ghost) drag.ghost.remove();
      drag.btn.classList.remove("dragging");
      if (drag.over && squares[drag.over]) squares[drag.over].classList.remove("over");
      drag = null;
    };
    const startDrag = (e) => {
      if (solved || busy || drag) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const btn = e.currentTarget;
      const sq = btn.dataset.sq;
      const p = pieces[sq];
      if (!p || p !== p.toUpperCase()) return;
      drag = { id: e.pointerId, from: sq, btn, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, over: null };
    };
    const moveDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return;
        const p = pieces[drag.from];
        if (!p) { clearDrag(); return; }
        drag.moved = true;
        selected = "";
        hintSq = "";
        setMsg("", "");
        paint();
        drag.btn.classList.add("dragging");
        const size = Math.max(30, drag.btn.getBoundingClientRect().width * 1.22);
        const ghost = document.createElement("div");
        ghost.className = "pc drag-ghost " + pieceClass(p);
        ghost.style.width = ghost.style.height = size + "px";
        document.body.append(ghost);
        drag.ghost = ghost;
      }
      e.preventDefault();
      drag.ghost.style.left = e.clientX + "px";
      drag.ghost.style.top = e.clientY + "px";
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const target = under && under.closest ? under.closest(".sq") : null;
      const overSq = target && board.contains(target) ? target.dataset.sq : null;
      if (drag.over !== overSq) {
        if (drag.over && squares[drag.over]) squares[drag.over].classList.remove("over");
        if (overSq) squares[overSq].classList.add("over");
        drag.over = overSq;
      }
    };
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      if (!d.moved || e.type === "pointercancel") { clearDrag(); return; }
      suppressClick = performance.now() + 80;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const target = under && under.closest ? under.closest(".sq") : null;
      const to = target && board.contains(target) ? target.dataset.sq : "";
      const from = d.from;
      clearDrag();
      if (!to || to === from) { selected = ""; paint(); return; }
      if (tryMove(from, to)) return;
      selected = "";
      setMsg(card.dataset.wrong || "", "bad");
      shake();
      paint();
    };
    addEventListener("pointermove", moveDrag);
    addEventListener("pointerup", endDrag);
    addEventListener("pointercancel", endDrag);
    addEventListener("blur", clearDrag);

    if (hintBtn) hintBtn.addEventListener("click", () => {
      if (solved || busy) return;
      const move = puzzle.line[ply];
      if (!move) return;
      selected = "";
      hintSq = move.from;
      setMsg(card.dataset.hintMsg || "", "hint");
      paint();
    });
    if (nextBtn) nextBtn.addEventListener("click", () => load(index + 1));
    load(Math.floor(Math.random() * puzzles.length));
  });

  /* ---------- collapsible section titles ---------- */
  safe(() => {
    const body = document.body;
    const lCollapse = body.dataset.lCollapse || "Collapse section";
    const lExpand = body.dataset.lExpand || "Expand section";
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("button.collapse-btn[data-collapse]") : null;
      if (!btn) return;
      let scope = null;
      const secHead = btn.closest(".sec-head");
      if (secHead) scope = secHead.closest("section") || secHead.parentElement;
      else if (btn.closest(".page-hero")) scope = btn.closest(".page-hero");
      else if (btn.closest(".hero")) scope = btn.closest(".hero");
      else if (btn.closest(".quick-contact")) scope = btn.closest(".quick-contact");
      else if (btn.closest(".band")) scope = btn.closest(".band");
      if (!scope) return;
      scope.classList.toggle("is-collapsed");
      const closed = scope.classList.contains("is-collapsed");
      btn.setAttribute("aria-expanded", String(!closed));
      const label = closed ? lExpand : lCollapse;
      btn.setAttribute("aria-label", label);
      btn.title = label;
    });
  });

  /* ---------- close / show all widgets ---------- */
  safe(() => {
    const btn = $("[data-widgets-toggle]");
    const bento = $("[data-bento]");
    if (!btn || !bento) return;
    const label = $("[data-widgets-label]", btn);
    const set = (closed) => {
      bento.hidden = closed;
      btn.setAttribute("aria-expanded", String(!closed));
      const text = closed ? document.body.dataset.lWidgetsOpen : document.body.dataset.lWidgetsClose;
      if (label) label.textContent = text || "";
      if (text) { btn.setAttribute("aria-label", text); btn.title = text; }
    };
    btn.addEventListener("click", () => set(!bento.hidden));
    set(bento.hidden);
  });

  /* ---------- word of the day (EN / DE / ES) ---------- */
  safe(() => {
    const card = $("[data-word]");
    const dataEl = $("#word-data");
    if (!card || !dataEl) return;
    let data;
    try { data = JSON.parse(dataEl.textContent); } catch (_) { return; }
    if (!data) return;
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    const lang = root.lang === "fa" ? "fa" : "en";
    $$("[data-word-lang]", card).forEach((row) => {
      const list = data[row.dataset.wordLang];
      if (!Array.isArray(list) || !list.length) return;
      const item = list[((day % list.length) + list.length) % list.length];
      const w = $("[data-word-text]", row), ipa = $("[data-word-ipa]", row), def = $("[data-word-def]", row);
      if (w) w.textContent = item.w;
      if (ipa) ipa.textContent = item.ipa || "";
      if (def) def.textContent = item[lang] || item.en || "";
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
        if (via.value.startsWith("mailto:")) {
          const params = ["body=" + encodeURIComponent(text)];
          if (form.dataset.subject) params.unshift("subject=" + encodeURIComponent(form.dataset.subject));
          location.href = via.value + "?" + params.join("&");
        } else {
          window.open(via.value, "_blank", "noopener");
        }
      }
    });
  });
  /* ---------- cosmic particle field background ---------- */
  safe(() => {
    if (reduce) return;
    const cv = document.createElement("canvas");
    cv.className = "cosmos-canvas";
    cv.setAttribute("aria-hidden", "true");
    const aurora = $(".aurora");
    if (aurora) aurora.after(cv);
    else document.body.prepend(cv);
    const ctx = cv.getContext("2d");
    if (!ctx) {
      cv.remove();
      return;
    }
    let W = 0, H = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = cv.width = Math.floor(innerWidth * dpr);
      H = cv.height = Math.floor(innerHeight * dpr);
      cv.style.width = innerWidth + "px";
      cv.style.height = innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    addEventListener("resize", size, { passive: true });
    const N = 120;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34,
      r: Math.random() * 1.6 + 0.6,
    }));
    let mx = 0, my = 0, pointerActive = false, raf = 0, last = 0;
    let dotColor = "", lineColor = "";
    const updateColors = () => {
      const style = getComputedStyle(root);
      dotColor = style.getPropertyValue("--a2").trim() || "#38bdf8";
      lineColor = style.getPropertyValue("--a3").trim() || "#4f8ff7";
    };
    updateColors();
    new MutationObserver(updateColors).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      mx = e.clientX;
      my = e.clientY;
      pointerActive = true;
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { pointerActive = false; });
    addEventListener("blur", () => { pointerActive = false; });

    const loop = (now) => {
      raf = 0;
      const dt = last ? Math.min(2.5, (now - last) / 16.667) : 1;
      last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of pts) {
        if (pointerActive) {
          const dx = mx - p.x, dy = my - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < 32400) {
            const d = Math.sqrt(d2);
            const force = d < 72 ? -0.075 * (1 - d / 72) : 0.018 * (1 - (d - 72) / 108);
            p.vx += (dx / d) * force * dt;
            p.vy += (dy / d) * force * dt;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.992, dt);
        p.vy *= Math.pow(0.992, dt);
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 1.25) { p.vx = p.vx / speed * 1.25; p.vy = p.vy / speed * 1.25; }
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
        p.x = Math.max(0, Math.min(innerWidth, p.x));
        p.y = Math.max(0, Math.min(innerHeight, p.y));
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 12100) {
            ctx.globalAlpha = (1 - Math.sqrt(d2) / 110) * 0.24;
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = dotColor;
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (document.visibilityState === "visible") raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && document.visibilityState === "visible") {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      } else start();
    });
    start();
  });
  /* ---------- end cosmic particle field ---------- */
})();
