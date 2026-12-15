# Visa-smart trip finder

Pick a citizenship, then browse countries by visa type (visa free, visa on arrival, visa needed) or by month of travel. Country guides show the best time to go, monthly temperatures, sights, festivals, public holidays, a suggested trip length and a rough budget in the viewer's own currency.

Open `trip-finder/index.html` through any static server (for example `python3 -m http.server` from the repository root). It loads its data from `trip-finder/data/`, so opening the file directly from disk won't work.

## Data and weekly refresh

`.github/workflows/trip-finder-data.yml` runs `scripts/update_data.py` every Monday at 06:17 UTC, and whenever the script or guides change on `main`. It commits any changed files in `data/`. Every source is free and needs no API key.

| File | Source | Refresh |
|---|---|---|
| `visa.json`, `changes.json` | [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset) | Weekly; changes are kept for 8 weeks and shown on the page |
| `rates.json` | [Frankfurter](https://frankfurter.dev/) (ECB and other central banks) | Weekly |
| `holidays.json` | [Nager.Date](https://date.nager.at/) | Weekly, this year and next |
| `climate.json` | [Open-Meteo archive](https://open-meteo.com/) (10-year average daily high) | About every 6 months, or run the workflow by hand with "climate" ticked |
| `guides.json` | Written by hand | Edit to add countries. Each needs `ll` (latitude, longitude) for its climate data |

If one source fails, its previous file is kept and the rest still update. Budgets in `guides.json` are rough estimates in US dollars and are converted on the page.

The page guesses the viewer's currency from their browser language and time zone, and they can change it in the header.
