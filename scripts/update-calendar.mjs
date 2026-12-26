// Refreshes data/calendar.json, then rebuild with: node src/build.mjs
//
// Sources (all free, no API key):
//   · Formula 1  — Jolpica/Ergast
//   · Barcelona  — ESPN's public API (La Liga, Champions League, Copa del Rey, Supercopa)
//   · Volleyball — legavolley.it (SuperLega: last round results + next match)
//
// If a source fails the old data for it is kept as-is. The "updated" date only
// moves when at least one source actually refreshed, so a failed run never
// looks like a fresh one.
import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../data/calendar.json", import.meta.url);
const data = JSON.parse(await readFile(FILE, "utf8"));
const HEADERS = { "User-Agent": "amirhzarei.ir-calendar/1.0", Accept: "application/json" };
const HTML_HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; amirhzarei.ir-calendar/1.0)", Accept: "text/html" };

const getJSON = async (url, headers = {}) => {
  const r = await fetch(url, {
    headers: { ...HEADERS, ...headers },
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const text = await r.text();
  if (!text.trim()) throw new Error(`empty response from ${url}`);
  return JSON.parse(text);
};
const getText = async (url) => {
  const r = await fetch(url, { headers: HTML_HEADERS, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};

let fresh = false;

/* ================= Formula 1 ================= */
const COMP_FA = {
  "La Liga": "لالیگا",
  "Champions League": "لیگ قهرمانان",
  "Copa del Rey": "کوپا دل ری",
  "Super Cup final": "فینال سوپرکوپا",
  "Super Cup": "سوپرکوپا",
};
try {
  const table = (await getJSON("https://api.jolpi.ca/ergast/f1/current.json")).MRData.RaceTable;
  const old = new Map(data.f1.map((e) => [e.en, e]));
  if (data.f1last && data.f1last.race) old.set(data.f1last.race.en, { ...data.f1last, ...data.f1last.race });
  const now = Date.now();
  data.f1 = table.Races.map((x) => {
    const prev = old.get(x.raceName);
    const place = { en: `${x.Circuit.Location.locality}, ${x.Circuit.Location.country}` };
    return {
      en: x.raceName,
      fa: prev?.fa || x.raceName,
      place: prev?.place || { en: place.en, fa: place.en },
      utc: `${x.date}T${x.time || "12:00:00Z"}`,
    };
  }).filter((e) => new Date(e.utc).getTime() > now - 864e5);
  fresh = true;

  // Last completed Grand Prix: shown on the F1 tile all season long and after the finale.
  try {
    const last = (await getJSON(`https://api.jolpi.ca/ergast/f1/${table.season}/last/results.json`)).MRData.RaceTable.Races[0];
    const result = last?.Results?.[0];
    if (last && result) {
      const prev = old.get(last.raceName);
      const place = { en: `${last.Circuit.Location.locality}, ${last.Circuit.Location.country}` };
      const winner = `${result.Driver.givenName} ${result.Driver.familyName}`;
      const pair = (oldPair, en) => (oldPair?.en === en ? oldPair : { en, fa: en });
      data.f1last = {
        season: table.season,
        race: { en: last.raceName, fa: prev?.fa || last.raceName },
        place: prev?.place || { en: place.en, fa: place.en },
        date: last.date,
        winner: pair(prev?.winner, winner),
        team: pair(prev?.team, result.Constructor.name),
      };
    }
  } catch (e) { console.warn("F1 last-race update skipped:", e.message); }
} catch (e) { console.warn("F1 update skipped:", e.message); }

/* ================= FC Barcelona (ESPN) ================= */
const ESPN = "https://sports.core.api.espn.com/v2/sports/soccer";
const BARCA_ID = 83;
const seasonYear = () => {
  const d = new Date();
  return d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
};
const SEASON = seasonYear();
const LEAGUE_COMP = {
  "esp.1": "La Liga",
  "uefa.champions": "Champions League",
  "esp.copa_del_rey": "Copa del Rey",
  "esp.super_cup": "Super Cup",
};
const CUP_LEAGUES = ["esp.copa_del_rey", "esp.super_cup"];
const FA_TEAM = {
  "Real Madrid": "رئال مادرید",
  "Atlético Madrid": "اتلتیکو مادرید",
  "Alavés": "آلاوس",
  "Aston Villa": "استون ویلا",
  "Villarreal": "ویارئال",
  "Sabah FK": "صباح",
  "Deportivo": "دپورتیوو لاکرونیا",
  "Deportivo de La Coruña": "دپورتیوو لاکرونیا",
  "Celta Vigo": "سلتا ویگو",
  "Manchester City": "منچسترسیتی",
  "Málaga": "مالاگا",
  "Real Sociedad": "رئال سوسیداد",
  "Espanyol": "اسپانیول",
  "Osasuna": "اوساسونا",
  "Elche": "التچه",
  "Sporting CP": "اسپورتینگ",
  "Sporting Lisbon": "اسپورتینگ لیسبون",
  "Como": "کومو",
  "Valencia": "والنسیا",
  "Real Zaragoza": "رئال ساراگوسا",
  "Real Betis": "رئال بتیس",
  "Sevilla": "سویا",
  "Rayo Vallecano": "رایو وایکانو",
  "Racing Santander": "راسینگ سانتاندر",
  "Getafe": "ختافه",
  "Levante": "لوانته",
  "Athletic Club": "اتلتیک بیلبائو",
  "Galatasaray": "گالاتاسرای",
  "Paris Saint-Germain": "پاری سن ژرمن",
  "Feyenoord Rotterdam": "فاینورد",
  "Barcelona": "بارسلونا",
};

try {
  const oldOpp = new Map(data.barca.map((e) => [e.opp.en, e.opp.fa]));
  const refs = [];
  for (const league of ["esp.1", "uefa.champions"]) {
    const list = await getJSON(`${ESPN}/leagues/${league}/seasons/${SEASON}/types/1/teams/${BARCA_ID}/events?limit=100`);
    refs.push(...(list.items || []).map((x) => ({ ref: x.$ref.replace("http://", "https://"), league })));
  }
  // The cross-league team feed only returns the immediate next fixture.
  const nextAny = await getJSON(`${ESPN}/teams/${BARCA_ID}/events?limit=10`);
  refs.push(...(nextAny.items || []).map((x) => {
    const ref = x.$ref.replace("http://", "https://");
    const league = ref.match(/leagues\/([^/]+)\/events\//)?.[1] || "";
    return { ref, league };
  }));

  // Cup competitions (Copa del Rey, Supercopa) have their own event lists; fetch
  // the season's ties and keep only the ones Barcelona is involved in.
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  const today = new Date();
  const rangeFrom = ymd(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 2)));
  const rangeTo = ymd(new Date(Date.UTC(SEASON + 1, 5, 30)));
  for (const league of CUP_LEAGUES) {
    try {
      const list = await getJSON(`${ESPN}/leagues/${league}/events?dates=${rangeFrom}-${rangeTo}&limit=300`);
      const refsList = (list.items || []).map((x) => x.$ref.replace("http://", "https://"));
      const details = await Promise.all(refsList.map((ref) => getJSON(ref).catch(() => null)));
      for (const ev of details) {
        if (!ev) continue;
        const comps = ev.competitions?.[0]?.competitors || [];
        const isBarca = comps.some((c) => String(c.team?.id ?? c.id) === String(BARCA_ID)
          || /barcelona/i.test(c.team?.displayName || c.team?.name || ev.name || ""));
        const id = String(ev.id || ev.$ref?.match(/events\/(\d+)/)?.[1] || "");
        if (!isBarca || !id) continue;
        refs.push({ ref: `${ESPN}/leagues/${league}/events/${id}`, league, ev });
      }
    } catch (e) { console.warn(`Barcelona cup list skipped (${league}):`, e.message); }
  }

  const seen = new Set();
  const unique = refs.filter((x) => {
    const id = x.ref.match(/events\/(\d+)/)?.[1];
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const events = await Promise.all(unique.map(async (x) => {
    const ev = x.ev || await getJSON(x.ref);
    return { ev, league: x.league };
  }));

  const now = Date.now();
  const next = events
    .map(({ ev, league }) => {
      const name = ev.name || "";
      const [a, b] = name.split(" at ");
      if (!a || !b) return null;
      const home = b === "Barcelona";
      const opp = home ? a : b;
      if (!opp) return null;
      const compEn = LEAGUE_COMP[league] || league;
      return {
        date: ev.date.slice(0, 10),
        utc: ev.date,
        comp: { en: compEn, fa: COMP_FA[compEn] || compEn },
        opp: { en: opp, fa: FA_TEAM[opp] || oldOpp.get(opp) || opp },
        home,
      };
    })
    .filter((e) => e && new Date(e.utc).getTime() > now - 6 * 3600e3)
    .sort((a, b) => a.utc.localeCompare(b.utc));

  if (next.length) {
    data.barca = next;
    fresh = true;
  } else {
    throw new Error("no upcoming matches returned");
  }
} catch (e) { console.warn("Barcelona update skipped:", e.message); }

/* ================= Volleyball: Italian SuperLega ================= */
const LV = "https://www.legavolley.it";
const pad = (n) => String(n).padStart(2, "0");
const clean = (s) => String(s || "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;|&apos;/g, "'")
  .replace(/\s+/g, " ")
  .trim();

const SHORT = {
  "Sir Susa Scai Perugia": { en: "Perugia", fa: "پروجا" },
  "Cucine Lube Civitanova": { en: "Lube Civitanova", fa: "لوبه چویتانووا" },
  "Rana Verona": { en: "Verona", fa: "ورونا" },
  "Pallavolo Padova": { en: "Padova", fa: "پادوا" },
  "Itas Trentino": { en: "Trentino", fa: "ترنتینو" },
  "Vero Volley Monza": { en: "Monza", fa: "مونزا" },
  "Valsa Group Modena": { en: "Modena", fa: "مودنا" },
  "Tinet Prata di Pordenone": { en: "Prata", fa: "پراتا" },
  "Allianz Milano": { en: "Milano", fa: "میلان" },
  "Gas Sales Bluenergy Piacenza": { en: "Piacenza", fa: "پیاچنزا" },
  "Cisterna Volley": { en: "Cisterna", fa: "چیسترنا" },
  "Acqua Sant'Anna Cuneo": { en: "Cuneo", fa: "کونئو" },
};
const short = (name) => SHORT[name] || { en: name, fa: name };

const parseRounds = (html) => [...html.matchAll(/<option(?: selected)? value=(\d+)>(\d+)ª Giornata \((\d{1,2})\/(\d{1,2})\/(\d{4})\)<\/option>/g)]
  .map((m) => ({ id: Number(m[1]), n: Number(m[2]), date: `${m[5]}-${pad(m[4])}-${pad(m[3])}` }));

const parseMatches = (html) => {
  const rows = [...html.matchAll(/<tr class="(?:EvenRow|OddRow)"[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
  const out = [];
  for (let i = 0; i + 1 < rows.length; i += 2) {
    const home = clean(/class="risultati-nomesq[^"]*"[^>]*>\s*([^<]+?)\s*<\/td>/.exec(rows[i])?.[1]);
    const away = clean(/class="risultati-nomesq[^"]*"[^>]*>\s*([^<]+?)\s*<\/td>/.exec(rows[i + 1])?.[1]);
    /* unplayed fixtures have no score cell at all; keep them as 0-0 so the
       upcoming match can still be picked from a partially played round */
    const score = /class="DettaglioRisCal"[^>]*>\s*([0-9]+\s*-\s*[0-9]+)/.exec(rows[i])?.[1]?.replace(/\s/g, "") || "0-0";
    const hs = [...rows[i].matchAll(/<td align=center>(\d+)<\/td>/g)].map((m) => Number(m[1]));
    const as = [...rows[i + 1].matchAll(/<td align=center>(\d+)<\/td>/g)].map((m) => Number(m[1]));
    if (!home || !away) continue;
    out.push({
      home, away, score,
      sets: hs.length ? hs.map((n, j) => (as[j] == null ? `${n}` : `${n}-${as[j]}`)).join(" · ") : "",
    });
  }
  return out;
};

const roundPage = (id, fase) => `${LV}/risultati/?Anno=${SEASON}&IdCampionato=999&IdFase=${fase}&IdGiornata=${id}`;

try {
  const base = await getText(`${LV}/risultati/?IdCampionato=999`);
  let fase = Number(/<option selected value=(\d)>(?:Andata|Ritorno)/.exec(base)?.[1] || 1);
  let rounds = parseRounds(base);
  if (!rounds.length) throw new Error("no rounds in the calendar page");

  const today = new Date().toISOString().slice(0, 10);
  let lastIdx = -1;
  rounds.forEach((r, i) => { if (r.date <= today) lastIdx = i; });
  let last = rounds[lastIdx];
  let upcoming = rounds[lastIdx + 1];

  // Between phases the current phase list can run out; try the return leg.
  if (!upcoming) {
    fase = fase === 1 ? 2 : fase;
    const ret = await getText(`${LV}/risultati/?IdCampionato=999&IdFase=${fase}`);
    const retRounds = parseRounds(ret);
    const future = retRounds.filter((r) => r.date > today);
    if (future.length) { rounds = retRounds; upcoming = future[0]; }
  }
  if (!upcoming) throw new Error("no upcoming round");

  const lastHtml = last ? await getText(roundPage(last.id, fase)) : "";
  const lastMatches = parseMatches(lastHtml).filter((m) => m.score !== "0-0");
  const nextHtml = await getText(roundPage(upcoming.id, fase));
  const nextMatches = parseMatches(nextHtml).filter((m) => m.score === "0-0");

  if (!nextMatches.length) throw new Error("no unplayed match in the next round");
  if (!lastMatches.length) throw new Error("no results in the last round");

  // Exact tip-off times live on the GTS agenda; fall back to the round's own time.
  let defaultTime = "18:00";
  const times = new Map();
  try {
    const gts = await getText(`${LV}/gts/prossimoturno.php?idCampionato=999&idSerie=1&lng=it`);
    defaultTime = /mon_oracamp'>[^<]*ore (\d{2}:\d{2})/.exec(gts)?.[1] || defaultTime;
    for (const m of gts.matchAll(/<td class='a'>\s*([^<]+?)\s*<\/td>(?:<td class='b'>([\s\S]*?)<\/td>)?/g)) {
      const time = m[2] && /ore (\d{2}:\d{2})/.exec(m[2])?.[1];
      if (time) times.set(clean(m[1]), time);
    }
  } catch (e) { console.warn("Volleyball times skipped:", e.message); }

  const romeUtc = (date, time) => {
    const fake = new Date(`${date}T${time}:00Z`);
    const name = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Rome", timeZoneName: "longOffset" })
      .formatToParts(fake).find((p) => p.type === "timeZoneName")?.value || "GMT+01:00";
    const m = name.match(/GMT([+-])(\d{2}):(\d{2})/);
    const offset = m ? (m[1] === "+" ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3])) : 60;
    return new Date(fake.getTime() - offset * 60e3).toISOString().replace(".000Z", "Z");
  };

  const next = nextMatches
    .map((m, i) => ({ ...m, i, time: times.get(`${m.home} - ${m.away}`) || defaultTime }))
    .sort((a, b) => a.time.localeCompare(b.time) || a.i - b.i)[0];

  const prevLast = data.volley && data.volley.last;
  data.volley = {
    ...(prevLast ? { last: prevLast } : {}),
    updated: new Date().toISOString().slice(0, 10),
    league: { en: "SuperLega", fa: "سوپرلگا" },
    stage: {
      en: `Round ${upcoming.n}`,
      fa: `هفته ${upcoming.n.toLocaleString("fa-IR")}`,
    },
    results: lastMatches.map((m) => ({ home: short(m.home), away: short(m.away), score: m.score, sets: m.sets })),
    next: {
      date: upcoming.date,
      utc: romeUtc(upcoming.date, next.time),
      home: short(next.home),
      away: short(next.away),
    },
  };
  fresh = true;
} catch (e) { console.warn("Volleyball update skipped:", e.message); }

/* ================= write ================= */
if (fresh) {
  data.updated = new Date().toISOString().slice(0, 10);
  await writeFile(FILE, JSON.stringify(data, null, 1) + "\n");
  console.log("calendar updated:", data.updated, "· barca:", data.barca.length, "· volley:", data.volley?.next?.utc || "—");
} else {
  console.warn("calendar unchanged (no source refreshed)");
}
