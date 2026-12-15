#!/usr/bin/env python3
"""Refresh the trip finder's data files from free, keyless sources.

Run from the repository root:  python3 trip-finder/scripts/update_data.py [--climate]

Writes into trip-finder/data/:
  visa.json      visa rule for every passport/destination pair (Passport Index dataset on GitHub)
  changes.json   rules that changed since the previous run (kept for 8 weeks)
  rates.json     exchange rates against USD (Frankfurter, European Central Bank and other central banks)
  holidays.json  public holidays this year and next for guided countries (Nager.Date)
  climate.json   10-year average daily high per month for each guide city (Open-Meteo archive);
                 rebuilt when missing, older than 180 days, or with --climate

Each source is fetched on its own; if one fails, its old file is kept and the others still update.
Standard library only, so the workflow needs no installs.
"""
import csv, io, json, sys, time, datetime as dt, urllib.request, urllib.error
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
UA = {"User-Agent": "trip-finder-data-refresh (github.com/raviksanthiya/website)"}
TODAY = dt.date.today()
CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except (urllib.error.URLError, TimeoutError) as e:
            if i == tries - 1:
                raise
            print(f"  retry {url}: {e}")
            time.sleep(3 * (i + 1))


def load(name, default):
    p = DATA / name
    try:
        return json.loads(p.read_text())
    except (OSError, ValueError):
        return default


def save(name, obj):
    (DATA / name).write_text(json.dumps(obj, separators=(",", ":"), ensure_ascii=False))
    print(f"  wrote {name}")


def visa():
    raw = get("https://raw.githubusercontent.com/ilyankou/passport-index-dataset/master/passport-index-tidy-iso2.csv")
    rows = list(csv.reader(io.StringIO(raw.decode("utf-8"))))[1:]
    rule = {(a, b): v for a, b, v in rows}
    codes = sorted({a for a, _, _ in rows})
    vals = sorted({v for _, _, v in rows})
    if len(codes) < 150 or len(vals) > len(CHARS):
        raise ValueError(f"unexpected dataset shape: {len(codes)} passports, {len(vals)} values")
    m = {v: CHARS[i] for i, v in enumerate(vals)}
    old = load("visa.json", None)
    new = {"updated": TODAY.isoformat(), "codes": codes, "vals": vals,
           "rows": {p: "".join(m[rule.get((p, d), "visa required")] for d in codes) for p in codes}}

    # Compare with the previous run to log changes.
    changes = load("changes.json", {"log": []})
    if old and old.get("rows"):
        def val(o, p, d):
            try:
                return o["vals"][CHARS.index(o["rows"][p][o["codes"].index(d)])]
            except (KeyError, ValueError, IndexError):
                return None
        diff = []
        for p in codes:
            for d in codes:
                a, b = val(old, p, d), rule.get((p, d))
                if a is not None and b is not None and a != b:
                    diff.append([p, d, a, b])
        if diff:
            changes["log"].append({"date": TODAY.isoformat(), "items": diff[:3000]})
            print(f"  {len(diff)} visa rule changes")
        else:
            print("  no visa rule changes")
    cutoff = (TODAY - dt.timedelta(weeks=8)).isoformat()
    changes["log"] = [e for e in changes["log"] if e["date"] >= cutoff]
    save("visa.json", new)
    save("changes.json", changes)


def rates():
    out = {}
    # Frankfurter v1: ECB reference rates, documented shape {"base","date","rates":{...}}
    d = json.loads(get("https://api.frankfurter.dev/v1/latest?base=USD"))
    out.update({k.upper(): float(v) for k, v in d["rates"].items()})
    date = d.get("date", TODAY.isoformat())
    # Frankfurter v2 adds many more central banks; parse defensively and only fill gaps.
    try:
        d2 = json.loads(get("https://api.frankfurter.dev/v2/rates?base=usd"))
        items = d2 if isinstance(d2, list) else d2.get("rates", d2.get("data", []))
        if isinstance(items, dict):
            items = [{"quote": k, "rate": v} for k, v in items.items()]
        for it in items:
            q, r = (it.get("quote") or it.get("currency") or ""), it.get("rate")
            if q and isinstance(r, (int, float)) and q.upper() not in out:
                out[q.upper()] = float(r)
    except Exception as e:  # v2 is a bonus; v1 alone is enough
        print(f"  v2 rates skipped: {e}")
    out["USD"] = 1.0
    if len(out) < 20:
        raise ValueError("too few currencies")
    save("rates.json", {"base": "USD", "date": date, "source": "Frankfurter", "rates": out})


def holidays(guides):
    old = load("holidays.json", {})
    out = {"updated": TODAY.isoformat(), "byCountry": old.get("byCountry", {})}
    for cc in guides:
        items = []
        for year in (TODAY.year, TODAY.year + 1):
            try:
                raw = get(f"https://date.nager.at/api/v3/PublicHolidays/{year}/{cc}", tries=2)
                if raw.strip():
                    items += [[h["date"], h.get("name") or h.get("localName")] for h in json.loads(raw)]
            except Exception as e:  # many countries aren't covered; that's fine
                print(f"  holidays {cc} {year}: {e}")
        if items:
            out["byCountry"][cc] = items
        time.sleep(0.2)
    if not out["byCountry"]:
        raise ValueError("no holidays fetched")
    save("holidays.json", out)


def climate(guides, force):
    old = load("climate.json", {})
    age = None
    if old.get("updated"):
        age = (TODAY - dt.date.fromisoformat(old["updated"])).days
    if not force and age is not None and age < 180:
        print(f"  climate is {age} days old; skipping")
        return
    end = dt.date(TODAY.year - 1, 12, 31)
    start = dt.date(end.year - 9, 1, 1)
    out = {"updated": TODAY.isoformat(), "years": f"{start.year}-{end.year}", "highs": old.get("highs", {})}
    for cc, g in guides.items():
        lat, lon = g["ll"]
        try:
            d = json.loads(get(
                "https://archive-api.open-meteo.com/v1/archive"
                f"?latitude={lat}&longitude={lon}&start_date={start}&end_date={end}"
                "&daily=temperature_2m_max&timezone=auto"))
            sums, counts = [0.0] * 12, [0] * 12
            for day, t in zip(d["daily"]["time"], d["daily"]["temperature_2m_max"]):
                if t is not None:
                    m = int(day[5:7]) - 1
                    sums[m] += t
                    counts[m] += 1
            if all(counts):
                out["highs"][cc] = [round(s / c) for s, c in zip(sums, counts)]
        except Exception as e:
            print(f"  climate {cc}: {e}")
        time.sleep(1)  # be gentle with the free archive
    if len(out["highs"]) < len(guides) // 2:
        raise ValueError(f"only {len(out['highs'])} cities fetched")
    save("climate.json", out)


def main():
    guides = load("guides.json", {})
    steps = [("visa", visa), ("rates", rates), ("holidays", lambda: holidays(guides)),
             ("climate", lambda: climate(guides, "--climate" in sys.argv))]
    failed = []
    for name, fn in steps:
        print(f"== {name}")
        try:
            fn()
        except Exception as e:
            failed.append(name)
            print(f"  FAILED, keeping previous file: {e}")
    if len(failed) == len(steps):
        sys.exit(1)


if __name__ == "__main__":
    main()
