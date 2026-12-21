"""Scrape Tax Foundation state income tax tables into JSON for the simulator.

Usage: python3 scripts/fetch_state_taxes.py
Writes src/data/tax/states{YEAR}.json. Run once; output is committed.
"""
import html
import json
import re
import subprocess
import sys

URLS = {
    2025: "https://taxfoundation.org/data/all/state/state-income-tax-rates/",
    2026: "https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/",
}

ABBR = {
    "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR", "California": "CA",
    "Colorado": "CO", "Connecticut": "CT", "Delaware": "DE", "Florida": "FL", "Georgia": "GA",
    "Hawaii": "HI", "Idaho": "ID", "Illinois": "IL", "Indiana": "IN", "Iowa": "IA",
    "Kansas": "KS", "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME", "Maryland": "MD",
    "Massachusetts": "MA", "Michigan": "MI", "Minnesota": "MN", "Mississippi": "MS",
    "Missouri": "MO", "Montana": "MT", "Nebraska": "NE", "Nevada": "NV", "New Hampshire": "NH",
    "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY", "North Carolina": "NC",
    "North Dakota": "ND", "Ohio": "OH", "Oklahoma": "OK", "Oregon": "OR", "Pennsylvania": "PA",
    "Rhode Island": "RI", "South Carolina": "SC", "South Dakota": "SD", "Tennessee": "TN",
    "Texas": "TX", "Utah": "UT", "Vermont": "VT", "Virginia": "VA", "Washington": "WA",
    "West Virginia": "WV", "Wisconsin": "WI", "Wyoming": "WY", "Washington DC": "DC",
}


def money(s: str):
    s = s.strip()
    if not s or s.lower().startswith("n.a"):
        return None
    m = re.search(r"[\d,]+(\.\d+)?", s)
    if not m:
        return None
    return float(m.group(0).replace(",", ""))


def parse(year: int, url: str):
    raw = subprocess.run(["curl", "-sL", "-A", "Mozilla/5.0", url], capture_output=True, text=True).stdout
    tables = re.findall(r"<table.*?</table>", raw, re.S)
    table = next(t for t in tables if "Single Filer" in t or "Single Filers" in t)
    states: dict = {}
    current = None
    for r in re.findall(r"<tr.*?</tr>", table, re.S):
        cells = [html.unescape(re.sub("<.*?>", "", c)).strip() for c in re.findall(r"<t[dh].*?</t[dh]>", r, re.S)]
        if len(cells) < 2:
            continue
        name = cells[0]
        cont = name.startswith("-") or name.startswith("\u2014") or name.startswith("\u2013")
        clean = re.sub(r"\(.*?\)", "", name.lstrip("-\u2014\u2013 ")).strip()
        if clean not in ABBR:
            continue
        code = ABBR[clean]
        if not cont:
            current = {
                "name": clean, "single": [], "married": [],
                "stdSingle": 0, "stdMarried": 0, "exSingle": 0, "exMarried": 0,
                "creditSingle": 0, "creditMarried": 0, "none": False, "note": "",
            }
            states[code] = current
            rate = cells[1].lower()
            if rate == "none":
                current["none"] = True
                continue
            if "capital gains" in rate:
                current["none"] = True
                current["note"] = "No tax on wages; taxes long-term capital gains only."
                continue
            # deductions / exemptions
            if len(cells) >= 10:
                for key, cell in (("stdSingle", cells[7]), ("stdMarried", cells[8])):
                    v = money(cell)
                    if v is not None:
                        if "credit" in cell:
                            current["creditSingle" if key == "stdSingle" else "creditMarried"] += v
                        else:
                            current[key] = v
                for key, cell in (("exSingle", cells[9]), ("exMarried", cells[10] if len(cells) > 10 else "")):
                    v = money(cell)
                    if v is not None:
                        if "credit" in cell:
                            current["creditSingle" if key == "exSingle" else "creditMarried"] += v
                        else:
                            current[key] = v
        if current is None or current["none"]:
            continue
        def pct(c):
            m = re.search(r"([\d.]+)%", c)
            return float(m.group(1)) / 100 if m else None
        rs, ts = pct(cells[1]), money(cells[3]) if len(cells) > 3 else None
        rm, tm = (pct(cells[4]), money(cells[6])) if len(cells) > 6 else (None, None)
        if rs is not None and ts is not None:
            current["single"].append([ts, rs])
        if rm is not None and tm is not None:
            current["married"].append([tm, rm])
    return states


if __name__ == "__main__":
    for year, url in URLS.items():
        data = parse(year, url)
        out = f"src/data/tax/states{year}.json"
        with open(out, "w") as f:
            json.dump({"year": year, "source": url, "states": data}, f, indent=1)
        print(year, len(data), "states ->", out, file=sys.stderr)
