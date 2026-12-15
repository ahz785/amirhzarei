// Refreshes data/calendar.json, then rebuild with: node src/build.mjs
// F1 comes from the free Jolpica API (no key). Barcelona fixtures need a free token
// from football-data.org in the FOOTBALL_DATA_TOKEN environment variable; without it the
// Barcelona list is left untouched. If any request fails the old file is kept.
import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../data/calendar.json", import.meta.url);
const data = JSON.parse(await readFile(FILE, "utf8"));

try {
  const r = await fetch("https://api.jolpi.ca/ergast/f1/current.json");
  const races = (await r.json()).MRData.RaceTable.Races;
  const old = new Map(data.f1.map((e) => [e.en, e]));
  data.f1 = races
    .map((x) => ({ en: x.raceName, fa: old.get(x.raceName)?.fa || x.raceName, place: old.get(x.raceName)?.place || { en: `${x.Circuit.Location.locality}, ${x.Circuit.Location.country}`, fa: `${x.Circuit.Location.locality}, ${x.Circuit.Location.country}` }, utc: `${x.date}T${x.time || "12:00:00Z"}` }))
    .filter((e) => new Date(e.utc) > new Date(Date.now() - 864e5));
} catch (e) { console.warn("F1 update skipped:", e.message); }

const token = process.env.FOOTBALL_DATA_TOKEN;
if (token) {
  try {
    const r = await fetch("https://api.football-data.org/v4/teams/81/matches?status=SCHEDULED", { headers: { "X-Auth-Token": token } });
    const ms = (await r.json()).matches;
    const old = new Map(data.barca.map((e) => [e.opp.en, e.opp.fa]));
    data.barca = ms.map((m) => {
      const home = m.homeTeam.id === 81;
      const opp = (home ? m.awayTeam : m.homeTeam).shortName;
      const tbd = m.status === "SCHEDULED" && /T00:00:00Z$/.test(m.utcDate);
      return { date: m.utcDate.slice(0, 10), utc: tbd ? null : m.utcDate.replace(".000Z", "Z"), comp: { en: m.competition.name, fa: m.competition.name }, opp: { en: opp, fa: old.get(opp) || opp }, home };
    });
  } catch (e) { console.warn("Barcelona update skipped:", e.message); }
}
data.updated = new Date().toISOString().slice(0, 10);
await writeFile(FILE, JSON.stringify(data, null, 1));
console.log("calendar updated");
