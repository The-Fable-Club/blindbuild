"""Chennai weather (daily 2010-2025, hourly 2023-2025) + 6-city hourly air quality from Open-Meteo (CC BY 4.0)."""
import json, os, sys, time, urllib.request, urllib.parse
import pandas as pd
out = sys.argv[1]
def get(base, params):
    url = base + "?" + urllib.parse.urlencode(params)
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(url, timeout=120))
        except Exception as e:
            print("retry", e); time.sleep(5 * (i + 1))
    raise SystemExit("failed " + url)
ARCH = "https://archive-api.open-meteo.com/v1/archive"
AQ = "https://air-quality-api.open-meteo.com/v1/air-quality"
CHENNAI = dict(latitude=13.0827, longitude=80.2707, timezone="Asia/Kolkata")

# --- weather -------------------------------------------------------------
w = f"{out}/weather"; os.makedirs(w, exist_ok=True)
daily = ["weather_code", "temperature_2m_max", "temperature_2m_min", "temperature_2m_mean", "apparent_temperature_max",
         "precipitation_sum", "rain_sum", "precipitation_hours", "relative_humidity_2m_mean", "cloud_cover_mean",
         "wind_speed_10m_max", "wind_gusts_10m_max", "wind_direction_10m_dominant", "sunshine_duration", "sunrise", "sunset"]
j = get(ARCH, {**CHENNAI, "start_date": "2010-01-01", "end_date": "2025-11-30", "daily": ",".join(daily)})
D = pd.DataFrame(j["daily"]).rename(columns={"time": "date"})
D["sunshine_hours"] = (D.pop("sunshine_duration") / 3600).round(2)
D.to_csv(f"{w}/chennai_daily.csv", index=False)
hourly = ["temperature_2m", "relative_humidity_2m", "apparent_temperature", "precipitation", "rain", "weather_code",
          "cloud_cover", "cloud_cover_low", "visibility", "wind_speed_10m", "wind_direction_10m", "wind_gusts_10m",
          "shortwave_radiation", "is_day"]
j = get(ARCH, {**CHENNAI, "start_date": "2023-01-01", "end_date": "2025-11-30", "hourly": ",".join(hourly)})
H = pd.DataFrame(j["hourly"]).rename(columns={"time": "datetime"})
H.to_csv(f"{w}/chennai_hourly.csv", index=False)
print("weather", len(D), len(H), H.isna().mean().round(3).to_dict())

# --- air quality -----------------------------------------------------------
a = f"{out}/air"; os.makedirs(a, exist_ok=True)
cities = {"Chennai": (13.0827, 80.2707), "Delhi": (28.6139, 77.2090), "Mumbai": (19.0760, 72.8777),
          "Bengaluru": (12.9716, 77.5946), "Kolkata": (22.5726, 88.3639), "Hyderabad": (17.3850, 78.4867)}
aqv = ["pm2_5", "pm10", "nitrogen_dioxide", "ozone", "sulphur_dioxide", "carbon_monoxide", "dust", "us_aqi"]
frames = []
for c, (la, lo) in cities.items():
    j = get(AQ, {"latitude": la, "longitude": lo, "timezone": "Asia/Kolkata", "start_date": "2023-01-01", "end_date": "2025-11-30", "hourly": ",".join(aqv)})
    A = pd.DataFrame(j["hourly"]).rename(columns={"time": "datetime"})
    j = get(ARCH, {"latitude": la, "longitude": lo, "timezone": "Asia/Kolkata", "start_date": "2023-01-01", "end_date": "2025-11-30",
                   "hourly": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m"})
    W = pd.DataFrame(j["hourly"]).rename(columns={"time": "datetime"})
    A = A.merge(W, on="datetime", how="left"); A.insert(0, "city", c); frames.append(A)
    print(c, len(A), A["pm2_5"].isna().mean().round(3)); time.sleep(1)
pd.concat(frames).to_csv(f"{a}/air_quality_hourly.csv", index=False)
pd.DataFrame([{"city": c, "latitude": la, "longitude": lo} for c, (la, lo) in cities.items()]).to_csv(f"{a}/cities.csv", index=False)
