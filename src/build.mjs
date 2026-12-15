// Static site generator. Usage (from the project root):  node src/build.mjs
// Reads src/content/en.mjs and fa.mjs and writes every page (both languages),
// 404.html, sitemap.xml and robots.txt. No dependencies.
import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import en from "./content/en.mjs";
import fa from "./content/fa.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://amirhzarei.ir";
const YEAR = new Date().getFullYear();
const LANGS = { en, fa };

/* ---------- routes: the same page in both languages ---------- */
const ROUTES = {
  home: "",
  work: "work/",
  sina: "work/sina-insurance/",
  services: "services/",
  contact: "contact/",
};
const PREFIX = { en: "", fa: "fa/" };
const NAV_TARGET = {
  work: ["work", ""],
  services: ["services", ""],
  skills: ["home", "#skills"],
  interests: ["home", "#interests"],
  contact: ["contact", ""],
};

const esc = (s = "") =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const depth = (p) => p.split("/").filter(Boolean).length;
const relOf = (lang, key) => "../".repeat(depth(PREFIX[lang] + ROUTES[key]));
// relative link from page {lang,key} to page (toLang,toKey)
const link = (from, toLang, toKey, hash = "") => {
  // Always link to index.html explicitly, so opening the files locally never shows a folder listing.
  return relOf(from.lang, from.key) + PREFIX[toLang] + ROUTES[toKey] + "index.html" + hash;
};
const absUrl = (lang, key) => `${SITE}/${PREFIX[lang]}${ROUTES[key]}`;

/* ---------- icons ---------- */
// Brand SVGs from images/ are inlined so fill="currentColor" works in both themes.
const iconFile = (file) =>
  readFileSync(path.join(ROOT, "images", file), "utf8")
    .replace(/<\?xml[^>]*\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(width|height)="[^"]*"/g, "")
    .replace(/role="img"/g, 'aria-hidden="true"')
    .replace(/fill="(?:white|#ffffff|#fff)"/gi, 'fill="currentColor"')
    .replace(/stroke="(?:white|#ffffff|#fff|#000000|#000)"/gi, 'stroke="none"')
    .trim();

const ICON = {
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  email:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.4 2L12 12.6 19.6 7H4.4ZM20 8.7l-7.4 5.4a1 1 0 0 1-1.2 0L4 8.7V17h16V8.7Z"/></svg>',
  telegram:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5.2-3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/></svg>',
  bale: iconFile("bale.svg"),
  eitaa: iconFile("eitaa.svg"),
  linkedin: iconFile("linkedin.svg"),
  out: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico-out"><path d="M14 3h7v7h-2V6.4l-8.3 8.3-1.4-1.4L17.6 5H14V3ZM5 5h6v2H6v11h11v-5h2v7H4V5h1Z"/></svg>',
};
const SOCIAL_ORDER = ["telegram", "bale", "eitaa", "instagram", "linkedin", "github", "email"];
const handle = (url) => "@" + url.replace(/\/+$/, "").split("/").pop();

/* ---------- piano: two octaves, C4 to C6 ---------- */
const NOTE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const SHARP = new Set([1, 3, 6, 8, 10]);
const midis = Array.from({ length: 25 }, (_, i) => 60 + i);
const whites = midis.filter((m) => !SHARP.has(m % 12));
const UNIT = 100 / whites.length;
const BW = UNIT * 0.62;
const freq = (m) => (440 * 2 ** ((m - 69) / 12)).toFixed(2);
const noteName = (m) => NOTE[m % 12] + (Math.floor(m / 12) - 1);
const piano = (label) => `
<div class="piano" dir="ltr" role="group" aria-label="${esc(label)}">
  ${whites.map((m) => `<button type="button" class="key key-w" data-f="${freq(m)}" aria-label="${noteName(m)}"></button>`).join("")}
  ${midis
    .filter((m) => SHARP.has(m % 12))
    .map((m) => {
      const before = whites.filter((w) => w < m).length;
      return `<button type="button" class="key key-b" data-f="${freq(m)}" aria-label="${noteName(m)}" style="left:calc(${(before * UNIT).toFixed(3)}% - ${(BW / 2).toFixed(3)}%);width:${BW.toFixed(3)}%"></button>`;
    })
    .join("")}
</div>`;

/* ---------- small building blocks ---------- */
// Gradient text turns emoji into solid blocks, so the leading emoji stays outside the gradient span.
const gradTitle = (t) => {
  const m = String(t).match(/^(\P{L}+?)\s+(.+)$/u);
  return m ? `${esc(m[1])} <span class="grad-soft">${esc(m[2])}</span>` : `<span class="grad-soft">${esc(t)}</span>`;
};
const tags = (list) => `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;

const browser = (src, w, h, alt, host, extra = "") => `
<div class="browser ${extra}">
  <div class="bar"><i></i><i></i><i></i><span class="url" dir="ltr">${esc(host)}</span></div>
  <img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async">
</div>`;

const sectionHead = (id, title, intro) => `
  <header class="sec-head">
    <h2 id="${id}">${esc(title)}</h2>
    ${intro ? `<p class="sec-intro">${esc(intro)}</p>` : ""}
  </header>`;

const ctaBand = (c, from, title, text, button) => `
<section class="sec sec-cta" aria-label="${esc(title)}">
  <div class="band">
    <div>
      <h2>${esc(title)}</h2>
      <p>${esc(text)}</p>
    </div>
    <a class="btn btn-light" href="${link(from, from.lang, "contact")}">${esc(button)}</a>
  </div>
</section>`;

/* ---------- project cards (home + work page) ---------- */
function projectCards(c, from, rel) {
  const s = c.projects.sina;
  const m = c.projects.self;
  return `
    <article class="project glass">
      <a class="shot tilt" href="${link(from, from.lang, "sina")}" aria-label="${esc(c.ui.caseStudy)}: ${esc(s.title)}">
        ${browser(`${rel}images/work/sina-home.webp`, 1280, 800, s.alt, s.host)}
      </a>
      <div class="project-body">
        <h3>${esc(s.title)}</h3>
        <p class="sub">${esc(s.sub)}</p>
        <p>${esc(s.text)}</p>
        ${tags(s.tags)}
        <p class="btns">
          <a class="btn btn-primary" href="${link(from, from.lang, "sina")}">${esc(c.ui.caseStudy)}</a>
          <a class="btn btn-ghost" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(c.ui.visit)}${ICON.out}</a>
        </p>
      </div>
    </article>
    <article class="project project-flip glass">
      <a class="shot tilt" href="${link(from, from.lang, "home")}" aria-label="${esc(m.title)}">
        ${browser(`${rel}images/work/amirhzarei-home.webp`, 1280, 800, m.alt, m.host)}
      </a>
      <div class="project-body">
        <h3>${esc(m.title)}</h3>
        <p class="sub" dir="ltr">${esc(m.sub)}</p>
        <p>${esc(m.text)}</p>
        ${tags(m.tags)}
      </div>
    </article>`;
}


/* ---------- screenshots gallery strip (home + work page) ---------- */
function galleryStrip(c, from, rel) {
  const g = c.workGallery;
  return `
<section class="sec sec-gallery" aria-labelledby="gal-strip-h">
  ${sectionHead("gal-strip-h", g.title, g.intro)}
  <div class="gallery-strip">
    ${g.items
      .map(
        ([file, cap]) => `
      <figure class="gshot glass">
        <img src="${rel}images/work/${file}" alt="${esc(cap)}" loading="lazy" decoding="async">
        <figcaption>${esc(cap)}</figcaption>
      </figure>`
      )
      .join("")}
  </div>
</section>`;
}

/* ---------- calendar tiles (F1 + Barcelona): data comes from data/calendar.json, inlined into the home page ---------- */
function calTile(kind, title, hint, from, c) {
  const I = c.interests;
  const L = I.cal;
  const attrs = [["locale", from.lang === "fa" ? "fa-IR-u-ca-gregory" : "en-GB"], ["lang", from.lang], ["ended", I.f1.ended], ["live", I.f1.live], ["tba", L.tba], ["home", L.home], ["away", L.away], ["neutral", L.neutral], ["none", L.none]]
    .map(([k, v]) => `data-${k}="${esc(v)}"`).join(" ");
  return `<article class="tile tile-${kind} glass" data-cal="${kind}" ${attrs}>
      <h3>${esc(title)}</h3>
      <p class="tile-hint">${esc(hint)}</p>
      <p class="cal-name" data-name>…</p>
      <p class="cal-meta" data-meta></p>
      <div class="f1-clock" role="timer" aria-live="off">
        <div><b data-d>--</b><span>${esc(I.f1.d)}</span></div>
        <div><b data-h>--</b><span>${esc(I.f1.h)}</span></div>
        <div><b data-m>--</b><span>${esc(I.f1.m)}</span></div>
        <div><b data-s>--</b><span>${esc(I.f1.s)}</span></div>
      </div>
      <p class="tile-hint cal-up">${esc(L.upcoming)}</p>
      <ul class="cal-list" data-list></ul>
    </article>`;
}

/* ---------- home ---------- */
function home(c, from, rel) {
  const h = c.hero;
  const I = c.interests;
  const li = (k) => `<h3>${esc(I.items[k])}</h3>`;
  return `
<section class="hero" aria-labelledby="name">
  <h1 id="name" class="grad"><span>${esc(h.first)}</span> <span>${esc(h.last)}</span></h1>
  <p class="lead">${esc(h.lead)}</p>
  <p class="btns">
    <a class="btn btn-primary" href="${link(from, from.lang, "contact")}">${esc(h.primary)}</a>
    <a class="btn btn-ghost" href="${link(from, from.lang, "work")}">${esc(h.secondary)}</a>
  </p>

  <div class="monitor" data-bpm="72" data-bpm-hover="112" data-digits="${from.lang === "fa" ? "fa" : "en"}">
    <div class="mon-top">
      <span class="live"><i></i>${esc(c.ui.live)}</span>
      <span class="bpm"><b data-bpm-out>${from.lang === "fa" ? "۷۲" : "72"}</b> ${esc(c.ui.bpm)}</span>
    </div>
    <div class="mon-body">
      <div class="ecg-wrap"><canvas class="ecg" role="img" aria-label="${esc(c.ui.monitorLabel)}"></canvas></div>
      <dl class="readouts">
        ${h.channels.map(([k, v], i) => `<div style="--ch:var(--ch${i + 1})"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
      </dl>
    </div>
    <p class="mon-hint">${esc(c.ui.hoverHint)}</p>
  </div>
</section>

<section class="sec sec-work" id="work" aria-labelledby="featured-h">
  ${sectionHead("featured-h", c.featured.title, c.featured.intro)}
  <div class="projects">${projectCards(c, from, rel)}</div>
  <p class="more"><a class="btn btn-ghost" href="${link(from, from.lang, "work")}">${esc(c.featured.more)}</a></p>
</section>

${galleryStrip(c, from, rel)}

<section class="sec sec-services" aria-labelledby="hs-h">
  ${sectionHead("hs-h", c.homeServices.title, c.homeServices.intro)}
  <div class="offers">
    ${c.services.offers
      .map(([e, t, d]) => `<article class="offer glass"><span class="offer-e" aria-hidden="true">${e}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`)
      .join("")}
  </div>
  <p class="more"><a class="btn btn-ghost" href="${link(from, from.lang, "services")}">${esc(c.homeServices.more)}</a></p>
</section>

<section class="sec sec-skills" id="skills" aria-labelledby="skills-h">
  ${sectionHead("skills-h", c.skills.title, c.skills.intro)}
  <div class="skills">
    ${c.skills.groups
      .map(
        (g, i) => `
    <article class="skill glass" style="--s1:var(--a${[3, 1, 5][i]});--s2:var(--a${[4, 2, 2][i]})">
      <h3>${esc(g.title)}</h3>
      <ul>${g.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    </article>`
      )
      .join("")}
  </div>
</section>

<section class="sec sec-interests" id="interests" aria-labelledby="interests-h">
  ${sectionHead("interests-h", I.title, I.intro)}
  <div class="bento">
    <article class="tile tile-piano glass">
      ${li("piano")}
      <p class="tile-hint">${esc(I.pianoHint)}</p>
      ${piano(I.pianoLabel)}
    </article>

    ${calTile("f1", I.items.f1, I.f1.next, from, c)}

    ${calTile("barca", I.items.barca, I.cal.nextMatch, from, c)}

    <article class="tile tile-ball glass">
      ${li("volleyball")}
      <button class="ball" type="button" data-ball aria-label="${esc(I.ballHint)}"><span aria-hidden="true">🏐</span></button>
      <p class="tile-hint">${esc(I.ballHint)}</p>
      <p class="rally">${esc(I.rally)}: <b data-rally data-locale="${from.lang === "fa" ? "fa-IR" : "en-GB"}">0</b></p>
    </article>

    <article class="tile tile-gh glass" data-gh="${esc(c.githubUser)}" data-locale="${from.lang === "fa" ? "fa-IR" : "en-GB"}"
      data-error="${esc(I.github.error)}">
      ${li("computer")}
      <div class="gh-stats">
        <div><b data-gh-repos>–</b><span>${esc(I.github.repos)}</span></div>
        <div><b data-gh-followers>–</b><span>${esc(I.github.followers)}</span></div>
      </div>
      <p class="tile-hint">${esc(I.github.latest)}</p>
      <ul class="gh-list" data-gh-list><li class="gh-note">${esc(I.github.loading)}</li></ul>
      <a class="btn btn-ghost" href="${esc(c.links.github)}" target="_blank" rel="noopener">${ICON.github}${esc(I.github.open)}</a>
    </article>

    <article class="tile tile-med glass">
      ${li("medicine")}
      <svg class="med-line" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 34 H58 L68 34 L76 10 L86 52 L94 22 L100 34 H150 L160 34 L168 8 L178 52 L186 22 L192 34 H240" />
      </svg>
    </article>
  </div>
</section>

${ctaBand(c, from, c.cta.title, c.cta.text, c.cta.button)}`;
}

/* ---------- work page ---------- */
function workPage(c, from, rel) {
  return `
<section class="page-hero">
  <h1>${gradTitle(c.workPage.title)}</h1>
  <p class="lead">${esc(c.workPage.lead)}</p>
</section>
<section class="sec sec-work" aria-label="${esc(c.workPage.title)}">
  <div class="projects">${projectCards(c, from, rel)}</div>
  <p class="soon">${esc(c.workPage.soon)}</p>
</section>
${galleryStrip(c, from, rel)}
${ctaBand(c, from, c.cta.title, c.cta.text, c.cta.button)}`;
}

/* ---------- Sina case study ---------- */
function sinaPage(c, from, rel) {
  const S = c.sina;
  const p = c.projects.sina;
  const crumbHrefs = [link(from, from.lang, "home"), link(from, from.lang, "work"), null];
  return `
<nav class="crumbs" aria-label="${esc(c.ui.crumbs)}">
  ${S.crumbs.map((t, i) => (crumbHrefs[i] ? `<a href="${crumbHrefs[i]}">${esc(t)}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${esc(t)}</span>`)).join("")}
</nav>

<section class="page-hero case-hero">
  <div>
    <h1>${gradTitle(S.title)}</h1>
    <p class="lead">${esc(S.lead)}</p>
    <p class="btns">
      <a class="btn btn-primary" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(c.ui.visit)}${ICON.out}</a>
      <span class="badge"><i></i>${esc(c.ui.liveBadge)}</span>
    </p>
    <dl class="facts">
      ${S.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
    </dl>
  </div>
  <div class="case-shot">
    ${browser(`${rel}images/work/sina-home.webp`, 1280, 800, S.gallery[0][1], p.host, "browser-hero")}
    <figure class="phone tilt">
      <img src="${rel}images/work/sina-mobile.webp" width="480" height="1039" alt="${esc(S.mobileAlt)}" loading="lazy" decoding="async">
      <figcaption>${esc(S.mobileCaption)}</figcaption>
    </figure>
  </div>
</section>

<section class="sec" aria-labelledby="brief-h">
  ${sectionHead("brief-h", S.overviewTitle)}
  <p class="overview glass">${esc(S.overview)}</p>
</section>

<section class="sec" aria-labelledby="built-h">
  ${sectionHead("built-h", S.builtTitle)}
  <div class="built">
    ${S.built
      .map(([e, t, d], i) => `<article class="built-item glass" style="--s1:var(--a${[1, 3, 2, 5, 4, 1][i]});--s2:var(--a${[2, 4, 3, 2, 3, 3][i]})"><span class="offer-e" aria-hidden="true">${e}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`)
      .join("")}
  </div>
</section>

<section class="sec" aria-labelledby="gal-h">
  ${sectionHead("gal-h", S.galleryTitle)}
  <div class="gallery">
    <figure>
      ${browser(`${rel}images/work/sina-inner.webp`, 1280, 800, S.gallery[1][1], p.host)}
      <figcaption>${esc(S.gallery[1][0])}</figcaption>
    </figure>
    <figure>
      ${browser(`${rel}images/work/sina-contact.webp`, 1280, 800, S.gallery[2][1], p.host)}
      <figcaption>${esc(S.gallery[2][0])}</figcaption>
    </figure>
  </div>
</section>

<section class="sec" aria-labelledby="stack-h">
  ${sectionHead("stack-h", S.stackTitle)}
  ${tags(S.stack)}
</section>

${ctaBand(c, from, S.next, c.cta.text, c.cta.button)}`;
}

/* ---------- services page ---------- */
function servicesPage(c, from) {
  const V = c.services;
  return `
<section class="page-hero">
  <h1>${gradTitle(V.title)}</h1>
  <p class="lead">${esc(V.lead)}</p>
  <p class="btns"><a class="btn btn-primary" href="${link(from, from.lang, "contact")}">${esc(V.ctaButton)}</a></p>
</section>

<section class="sec sec-services" aria-labelledby="offer-h">
  ${sectionHead("offer-h", V.offerTitle)}
  <div class="offers">
    ${V.offers.map(([e, t, d]) => `<article class="offer glass"><span class="offer-e" aria-hidden="true">${e}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("")}
  </div>
</section>

<section class="sec sec-skills" aria-labelledby="inc-h">
  ${sectionHead("inc-h", V.includedTitle)}
  <ul class="included glass">
    ${V.included.map(([e, t]) => `<li><span aria-hidden="true">${e}</span>${esc(t)}</li>`).join("")}
  </ul>
</section>

<section class="sec sec-work" aria-labelledby="proc-h">
  ${sectionHead("proc-h", V.processTitle)}
  <ol class="steps">
    ${V.steps.map(([e, t, d], i) => `<li class="glass"><span class="step-n">${String(i + 1).padStart(2, "0")}</span><span class="step-e" aria-hidden="true">${e}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}
  </ol>
</section>

<section class="sec sec-interests" aria-labelledby="faq-h">
  ${sectionHead("faq-h", V.faqTitle)}
  <div class="faq">
    ${V.faq.map(([q, a]) => `<details class="glass"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
  </div>
</section>

${ctaBand(c, from, V.ctaTitle, V.ctaText, V.ctaButton)}`;
}

/* ---------- contact page ---------- */
function contactPage(c, from) {
  const P = c.contactPage;
  const F = P.form;
  const via = SOCIAL_ORDER.filter((k) => c.links[k] && k !== "github");
  const all = SOCIAL_ORDER.filter((k) => c.links[k]);
  return `
<section class="page-hero">
  <h1>${gradTitle(P.title)}</h1>
  <p class="lead">${esc(P.lead)}</p>
</section>

<section class="sec sec-contact" aria-label="${esc(P.title)}">
  <form class="brief glass" data-brief novalidate
    data-template="${esc(F.template)}" data-fallback="${esc(F.fallbackName)}"
    data-copied="${esc(F.copied)}" data-failed="${esc(F.failed)}">
    <label class="field"><span>${esc(F.name)}</span>
      <input type="text" name="name" autocomplete="name" placeholder="${esc(F.namePh)}"></label>
    <label class="field"><span>${esc(F.type)}</span>
      <select name="type">${F.types.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label>
    <label class="field"><span>${esc(F.details)}</span>
      <textarea name="details" rows="5" placeholder="${esc(F.detailsPh)}"></textarea></label>

    <fieldset class="via">
      <legend>${esc(F.via)}</legend>
      <div class="via-row">
        ${via
          .map(
            (k, i) => `<label class="via-chip"><input type="radio" name="via" value="${esc(k === "email" ? "mailto:" + c.links[k] : c.links[k])}" data-app="${k}"${i === 0 ? " checked" : ""}>
          <span>${ICON[k]}${esc(c.linkLabels[k])}</span></label>`
          )
          .join("")}
      </div>
    </fieldset>

    <div class="preview">
      <p class="preview-label">${esc(F.preview)}</p>
      <output data-preview></output>
    </div>
    <button class="btn btn-primary" type="submit">${esc(F.button)}</button>
    <p class="status" role="status" aria-live="polite" data-status></p>
  </form>

  <aside class="socials-wrap">
    <h2>${esc(P.socialsTitle)}</h2>
    <ul class="socials" aria-label="${esc(c.ui.socials)}">
      ${all
        .map(
          (k) => `<li><a class="social glass" href="${esc(k === "email" ? "mailto:" + c.links[k] : c.links[k])}"${k === "email" ? "" : ' target="_blank" rel="noopener"'}>
        <span class="social-ic">${ICON[k]}</span><span class="social-t"><b>${esc(c.linkLabels[k])}</b><small dir="ltr">${esc(k === "email" ? c.links[k] : handle(c.links[k]))}</small></span></a></li>`
        )
        .join("")}
    </ul>
  </aside>
</section>`;
}

/* ---------- document shell ---------- */
const CAL = readFileSync(path.join(ROOT, "data", "calendar.json"), "utf8");
const BODY = { home, work: workPage, sina: sinaPage, services: servicesPage, contact: contactPage };

function ldFor(c, lang, key) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: en.name,
    alternateName: fa.name,
    url: SITE + "/",
    jobTitle: "Medical student and web developer",
    sameAs: Object.entries(en.links)
      .filter(([k, v]) => v && k !== "email")
      .map(([, v]) => v),
  };
  if (key === "home") return [person];
  const crumbs = [
    { name: c.ui.home, url: absUrl(lang, "home") },
    ...(key === "sina" ? [{ name: c.workPage.title.replace(/^\S+\s/, ""), url: absUrl(lang, "work") }] : []),
    { name: c.meta[key].title.split(" | ")[0], url: absUrl(lang, key) },
  ];
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.url })),
    },
  ];
}

function document_(lang, key) {
  const c = LANGS[lang];
  const other = lang === "en" ? "fa" : "en";
  const from = { lang, key };
  const rel = relOf(lang, key);
  const isFa = lang === "fa";
  const meta = c.meta[key];
  const url = absUrl(lang, key);
  const fonts = isFa
    ? ["vazirmatn-arabic-wght-normal", "vazirmatn-latin-wght-normal"]
    : ["bricolage-grotesque-latin-wght-normal"];

  const nav = c.nav
    .map(([id, label]) => {
      const [toKey, hash] = NAV_TARGET[id];
      return `<a href="${link(from, lang, toKey, hash)}" data-nav="${id}"${key === toKey && !hash ? ' aria-current="page"' : ""}>${esc(label)}</a>`;
    })
    .join("");

  const footLinks = ["home", "work", "services", "contact"]
    .map((k) => `<a href="${link(from, lang, k)}">${esc(k === "home" ? c.ui.home : c.nav.find(([id]) => id === k)[1])}</a>`)
    .join("");
  const footSocial = SOCIAL_ORDER.filter((k) => c.links[k])
    .map((k) => `<li><a href="${esc(k === "email" ? "mailto:" + c.links[k] : c.links[k])}"${k === "email" ? "" : ' target="_blank" rel="noopener"'} aria-label="${esc(c.linkLabels[k])}" title="${esc(c.linkLabels[k])}">${ICON[k]}</a></li>`)
    .join("");

  return `<!doctype html>
<html lang="${lang}" dir="${c.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${absUrl("en", key)}">
  <link rel="alternate" hreflang="fa" href="${absUrl("fa", key)}">
  <link rel="alternate" hreflang="x-default" href="${absUrl("en", key)}">
  <meta name="theme-color" content="#eef3fb" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#050b1a" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(en.name)}">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/images/og.png">
  <meta property="og:locale" content="${isFa ? "fa_IR" : "en_US"}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${rel}images/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${rel}images/apple-touch-icon.png">
${fonts.map((f) => `  <link rel="preload" href="${rel}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join("\n")}
  <script>try{var t=localStorage.getItem("az-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
  <link rel="stylesheet" href="${rel}css/style.css">
${ldFor(c, lang, key).map((o) => `  <script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
  <script src="${rel}js/main.js" defer></script>
  <script defer src="https://cloud.umami.is/script.js" data-website-id="67dc5333-a1b5-4b75-b592-1994e3d47d7d"></script>
</head>
<body data-page="${key}">
<a class="skip" href="#main">${esc(c.ui.skip)}</a>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<div class="progress" aria-hidden="true"></div>

<header class="top" id="top">
  <div class="pill">
    <a class="brand" href="${link(from, lang, "home")}" aria-label="${esc(c.name)}" title="${esc(c.ui.home)}">AZ</a>
    <nav class="nav" aria-label="${esc(c.ui.menu)}">${nav}</nav>
    <div class="tools">
      <button class="theme" type="button" data-theme-btn data-to-dark="${esc(c.ui.themeToDark)}" data-to-light="${esc(c.ui.themeToLight)}" aria-label="${esc(c.ui.themeToDark)}">🌓</button>
      <a class="lang" href="${link(from, other, key)}" hreflang="${other}" lang="${other}" title="${esc(c.ui.switchTitle)}">${esc(c.ui.switchLabel)}</a>
    </div>
  </div>
</header>

<main id="main">
${BODY[key](c, from, rel)}
</main>
${key === "home" ? `<script type="application/json" id="cal-data">${JSON.stringify(JSON.parse(CAL)).replaceAll("<", "\\u003c")}</script>` : ""}

<footer class="foot">
  <div class="foot-in glass-flat">
    <div class="foot-brand">
      <a class="brand" href="${link(from, lang, "home")}" aria-label="${esc(c.name)}">AZ</a>
      <p>&copy; ${isFa ? YEAR.toLocaleString("fa-IR", { useGrouping: false }) : YEAR} ${esc(c.footer.copy)}</p>
    </div>
    <nav class="foot-nav" aria-label="${esc(c.footer.pages)}">${footLinks}</nav>
    <ul class="foot-social" aria-label="${esc(c.ui.socials)}">${footSocial}</ul>
  </div>
</footer>
</body>
</html>
`;
}

/* ---------- Persian pages: wrap Latin runs in <bdi dir="ltr"> ----------
   (so "C#" or ".NET Core" don't get their punctuation flipped inside RTL text) */
const LATIN = /(?<![&A-Za-z0-9])\.?[A-Za-z][A-Za-z0-9.#+\-]*(?:\s[A-Za-z0-9][A-Za-z0-9.#+\-]*)*/g;
function fixBidi(html) {
  const i = html.indexOf("<body");
  const skip = /^<(script|style|svg|textarea|output)\b/i;
  let inSkip = null;
  const body = html
    .slice(i)
    .split(/(<[^>]+>)/)
    .map((seg, n) => {
      if (n % 2) {
        const open = seg.match(skip);
        if (open) inSkip = open[1].toLowerCase();
        else if (inSkip && new RegExp(`^</${inSkip}>`, "i").test(seg)) inSkip = null;
        return seg;
      }
      return inSkip ? seg : seg.replace(LATIN, (m) => `<bdi dir="ltr">${m}</bdi>`);
    })
    .join("");
  return html.slice(0, i) + body;
}

/* ---------- 404 (bilingual) ---------- */
const notFound = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>404 | Amirhossein Zarei</title>
  <link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
  <script>try{var t=localStorage.getItem("az-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
  <style>
    /* self-contained on purpose: this file is served at any depth, so it can't rely on relative paths */
    @font-face{font-family:"Bricolage Grotesque";src:url("/fonts/bricolage-grotesque-latin-wght-normal.woff2") format("woff2");font-weight:200 800;font-display:swap}
    @font-face{font-family:"Vazirmatn";src:url("/fonts/vazirmatn-arabic-wght-normal.woff2") format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E}
    :root{color-scheme:dark;--bg:#050b1a;--ink:#eaf0ff;--ink2:#a9b6d6;--card:rgba(255,255,255,.06);--line:rgba(255,255,255,.14)}
    :root[data-theme="light"]{color-scheme:light;--bg:#eef3fb;--ink:#0b1633;--ink2:#44527a;--card:rgba(255,255,255,.7);--line:rgba(11,22,51,.12)}
    @media (prefers-color-scheme:light){:root:not([data-theme]){color-scheme:light;--bg:#eef3fb;--ink:#0b1633;--ink2:#44527a;--card:rgba(255,255,255,.7);--line:rgba(11,22,51,.12)}}
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:var(--bg);color:var(--ink);font:400 1.05rem/1.7 "Bricolage Grotesque","Vazirmatn",system-ui,"Segoe UI",Tahoma,sans-serif;overflow:hidden;position:relative}
    body::before,body::after{content:"";position:fixed;width:60vmax;height:60vmax;border-radius:50%;filter:blur(90px);opacity:.5;z-index:-1}
    body::before{background:#2f5bff;inset:-25vmax auto auto -15vmax}
    body::after{background:#8b5cf6;inset:auto -20vmax -28vmax auto}
    main{width:min(560px,100%);padding:2.4rem 2rem;text-align:center;border-radius:28px;background:var(--card);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 30px 70px -30px rgba(0,0,0,.6)}
    .code{margin:0;font-size:clamp(4.5rem,18vw,7.5rem);font-weight:800;line-height:1.05;letter-spacing:-.03em;background:linear-gradient(100deg,#1fd1f9,#2f5bff 35%,#8b5cf6 65%,#ff6b8b);-webkit-background-clip:text;background-clip:text;color:transparent}
    svg{display:block;width:100%;height:56px;margin:.4rem 0 1rem;overflow:visible}
    path{fill:none;stroke:#34e3a6;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 6px #34e3a6);stroke-dasharray:700;stroke-dashoffset:700;animation:draw 2.4s ease-out forwards}
    @keyframes draw{to{stroke-dashoffset:0}}
    h1{margin:0 0 .3rem;font-size:1.5rem;line-height:1.35}
    p{margin:.2rem 0;color:var(--ink2)}
    .fa{font-family:"Vazirmatn",system-ui,sans-serif;margin-top:.8rem}
    .btns{display:flex;flex-wrap:wrap;gap:.7rem;justify-content:center;margin-top:1.6rem}
    a.b{display:inline-flex;align-items:center;gap:.4rem;padding:.7rem 1.3rem;border-radius:999px;font-weight:620;text-decoration:none;color:var(--ink);border:1px solid var(--line);background:var(--card);transition:transform .2s}
    a.b:hover{transform:translateY(-2px)}
    a.p{color:#fff;border-color:transparent;background:linear-gradient(120deg,#2f5bff,#8b5cf6 55%,#ff6b8b)}
    @media (prefers-reduced-motion:reduce){path{animation:none;stroke-dashoffset:0}}
  </style>
  <script defer src="https://cloud.umami.is/script.js" data-website-id="67dc5333-a1b5-4b75-b592-1994e3d47d7d"></script>
</head>
<body>
  <main>
    <p class="code">404</p>
    <svg viewBox="0 0 400 56" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 H110 L122 30 L132 6 L144 52 L152 20 L158 30 H400"/></svg>
    <h1>${esc(en.notFound.title)}</h1>
    <p>${esc(en.notFound.text)}</p>
    <p class="fa" lang="fa" dir="rtl">${esc(fa.notFound.title)} ${esc(fa.notFound.text)}</p>
    <div class="btns"><a class="b p" href="/index.html">${esc(en.notFound.home)}</a><a class="b" href="/fa/index.html" lang="fa" dir="rtl">${esc(fa.notFound.home)}</a></div>
  </main>
</body>
</html>
`;

/* ---------- write everything ---------- */
const out = async (rel, data) => {
  const file = path.join(ROOT, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
};
const today = new Date().toISOString().slice(0, 10);
const urls = [];
for (const lang of ["en", "fa"]) {
  for (const key of Object.keys(ROUTES)) {
    let html = document_(lang, key);
    if (lang === "fa") html = fixBidi(html);
    await out(`${PREFIX[lang]}${ROUTES[key]}index.html`, html);
    urls.push(key);
  }
}
await out("404.html", notFound);

const keys = Object.keys(ROUTES);
const sm = keys
  .flatMap((key) =>
    ["en", "fa"].map(
      (lang) => `  <url>
    <loc>${absUrl(lang, key)}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${absUrl("en", key)}"/>
    <xhtml:link rel="alternate" hreflang="fa" href="${absUrl("fa", key)}"/>
  </url>`
    )
  )
  .join("\n");
await out(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sm}
</urlset>
`
);
await out("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${keys.length * 2} pages + 404.html, sitemap.xml, robots.txt`);
