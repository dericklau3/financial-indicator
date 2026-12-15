"""Fetch the latest available daily VIX closing observation from FRED."""
import csv
import io
import json
import math
from datetime import date, timedelta
from pathlib import Path
from urllib.request import Request, urlopen


def latest_observation(body):
    rows = csv.DictReader(io.StringIO(body))
    valid = []
    for row in rows:
        try:
            day = date.fromisoformat(row.get("observation_date") or row["DATE"])
            value = float(row["VIXCLS"])
        except (KeyError, ValueError, TypeError):
            continue
        if math.isfinite(value) and value > 0:
            valid.append((day, value))
    if not valid:
        raise ValueError("No valid FRED VIX observations")
    day, value = max(valid)
    return {"date": day.isoformat(), "value": value}


def main():
    since = date.today() - timedelta(days=30)
    url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id=VIXCLS&cosd={since}"
    with urlopen(Request(url, headers={"User-Agent": "financial-indicator/1.0"}), timeout=20) as response:
        snapshot = latest_observation(response.read().decode("utf-8-sig"))
    destination = Path("dist/vix.json")
    destination.write_text(json.dumps(snapshot), encoding="utf-8")
    print("VIX:", snapshot)


if __name__ == "__main__":
    main()
