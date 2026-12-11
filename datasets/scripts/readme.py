"""Write README.md for every dataset: hand-written meaning + auto-profiled type/range/missing from the actual CSVs."""
import os, sys
import pandas as pd
OUT = sys.argv[1]
SYN = "**Synthetic.** Generated for Blind Build 2026 by The Fable Club. It is made to behave like real data (seasons, noise, gaps), but it records no real people or events. Free to use under CC BY 4.0."
MESSY = "Like real data, it may have gaps, duplicate rows and outliers. Check before you trust a number."
D = {
"rain": dict(dir="weather", title="Chennai rainfall & weather",
  about="Daily weather for Chennai from 2010, and hourly weather from 2023, both up to Nov 2025.",
  source="**Real.** [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api) (ERA5 / ERA5-Land reanalysis by ECMWF / Copernicus). Licence: CC BY 4.0, credit \"Weather data by Open-Meteo.com\". Values are modelled reanalysis for a ~10-25 km grid cell centred on Chennai (13.08 N, 80.27 E), not readings from one rain gauge, so local downpours can differ.",
  files={"chennai_daily.csv": ("One row per day.", dict(date="Day (IST)", weather_code="WMO weather code (0 clear, 1-3 cloud, 51-55 drizzle, 61-65 rain, 80-82 showers, 95-99 thunderstorm)",
     temperature_2m_max="Max air temperature, deg C", temperature_2m_min="Min air temperature, deg C", temperature_2m_mean="Mean air temperature, deg C", apparent_temperature_max="Max 'feels like' temperature, deg C",
     precipitation_sum="Total precipitation, mm", rain_sum="Rain only, mm", precipitation_hours="Hours with precipitation", relative_humidity_2m_mean="Mean relative humidity, %",
     cloud_cover_mean="Mean cloud cover, %", wind_speed_10m_max="Max wind speed at 10 m, km/h", wind_gusts_10m_max="Max wind gust, km/h", wind_direction_10m_dominant="Dominant wind direction, degrees (0 = from north, 90 = from east)",
     sunrise="Sunrise, local time", sunset="Sunset, local time", sunshine_hours="Hours of sunshine")),
   "chennai_hourly.csv": ("One row per hour (IST).", dict(datetime="Hour (IST)", temperature_2m="Air temperature, deg C", relative_humidity_2m="Relative humidity, %", apparent_temperature="'Feels like' temperature, deg C",
     precipitation="Precipitation in the hour, mm", rain="Rain in the hour, mm", weather_code="WMO weather code (see daily file)", cloud_cover="Total cloud cover, %", cloud_cover_low="Low cloud cover, %",
     wind_speed_10m="Wind speed at 10 m, km/h", wind_direction_10m="Wind direction, degrees", wind_gusts_10m="Wind gust, km/h", shortwave_radiation="Sunlight energy reaching the ground, W/m2", is_day="1 = daylight, 0 = night"))}),
"air": dict(dir="air", title="Air quality, 6 Indian cities",
  about="Hourly air pollution and weather for Chennai, Delhi, Mumbai, Bengaluru, Kolkata and Hyderabad, Jan 2023 to Nov 2025.",
  source="**Real.** [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (CAMS global atmospheric composition forecasts by Copernicus / ECMWF) plus Open-Meteo historical weather. Licence: CC BY 4.0, credit \"Air quality data by Open-Meteo.com / CAMS\". These are modelled values for a ~40 km grid cell over each city centre, not readings from one monitoring station.",
  files={"air_quality_hourly.csv": ("One row per city per hour (IST).", dict(city="City", datetime="Hour (IST)", pm2_5="Fine particles PM2.5, ug/m3", pm10="Particles PM10, ug/m3", nitrogen_dioxide="NO2, ug/m3", ozone="O3, ug/m3",
     sulphur_dioxide="SO2, ug/m3", carbon_monoxide="CO, ug/m3", dust="Dust, ug/m3", us_aqi="US EPA Air Quality Index (0-50 good, 51-100 moderate, 101-150 unhealthy for sensitive groups, 151-200 unhealthy, 201-300 very unhealthy, 300+ hazardous). India's own AQI scale is different.",
     temperature_2m="Air temperature, deg C", relative_humidity_2m="Relative humidity, %", precipitation="Precipitation in the hour, mm", wind_speed_10m="Wind speed at 10 m, km/h")),
   "cities.csv": ("Grid point used for each city.", dict(city="City", latitude="Latitude", longitude="Longitude"))}),
"ipl": dict(dir="ipl", title="IPL ball-by-ball",
  about="Every IPL match from 2008 to 2026 with full ball-by-ball detail, results and playing XIs.",
  source="**Real.** [Cricsheet](https://cricsheet.org/) IPL data, licensed under the Open Data Commons Attribution License (ODC-By 1.0). Credit: \"Data from cricsheet.org\". Team and player names are as Cricsheet records them (e.g. 'Royal Challengers Bangalore' before 2024, 'Royal Challengers Bengaluru' after). A small number of matches may be missing from Cricsheet.",
  files={"matches.csv": ("One row per match.", dict(match_id="Cricsheet match id (joins to the other files)", season="IPL season as Cricsheet labels it", date="Match date", match_number="Match number in the league stage (blank for some playoff matches)",
     venue="Ground", city="City", team1="First team listed", team2="Second team listed", toss_winner="Team that won the toss", toss_decision="bat or field", winner="Winning team (blank if no result)",
     result="Result in words", winner_runs="Won by this many runs (batting first)", winner_wickets="Won by this many wickets (chasing)", method="D/L if the result used the Duckworth-Lewis method", player_of_match="Player of the match")),
   "deliveries.csv": ("One row per ball bowled.", dict(match_id="Match id", season="Season", date="Match date", venue="Ground", innings="1 or 2 (3+ = super over)", over="Over number, starting at 1", ball_in_over="Ball number within the over (wides/no-balls add extra balls)",
     batting_team="Batting team", bowling_team="Bowling team", batter="Batter on strike", non_striker="Batter at the other end", bowler="Bowler", runs_off_bat="Runs scored off the bat", extras="Total extras on this ball",
     total_runs="runs_off_bat + extras", wides="Wide runs", noballs="No-ball runs", byes="Byes", legbyes="Leg byes", penalty="Penalty runs", is_wicket="1 if a wicket fell", wicket_type="How the batter got out", player_dismissed="Batter dismissed", fielder="Fielder(s) involved in the dismissal")),
   "match_players.csv": ("Playing squad per team per match.", dict(match_id="Match id", team="Team", player="Player name"))}),
"crop": dict(dir="crop", title="Crop market (mandi) prices",
  about="Daily wholesale prices and arrivals for 18 vegetables, fruits, grains and pulses in 12 markets (most in Tamil Nadu, plus big markets in Karnataka, Telangana, Maharashtra and Andhra Pradesh), Jan 2023 to Nov 2025.",
  source=SYN + " The columns follow the government Agmarknet price reports, and price levels are in realistic ranges. Seasons, festival demand, monsoon shocks and market holidays are modelled, but the rupee values are not real reports.",
  files={"mandi_prices.csv": ("One row per market, commodity and trading day.", dict(date="Trading day", state="State", district="District", market="Market (APMC / mandi) name", commodity="Commodity", variety="Variety",
     grade="Grade (FAQ = fair average quality)", min_price_rs_per_quintal="Lowest price that day, Rs per quintal (100 kg)", max_price_rs_per_quintal="Highest price that day, Rs per quintal", modal_price_rs_per_quintal="Most common price that day, Rs per quintal",
     arrivals_tonnes="Quantity that arrived at the market, tonnes")),
   "markets.csv": ("The markets.", dict(market="Market", district="District", state="State"))}),
"spend": dict(dir="spend", title="Personal spending (bank statements)",
  about="13 months (Nov 2024 to Nov 2025) of bank-statement transactions for 5 different Chennai households, each with its own income pattern.",
  source=SYN + " Merchant names are generic labels, and card numbers are masked placeholders.",
  files={"accounts.csv": ("Who each account belongs to.", dict(account_id="Account id", persona="Short description of the account holder", monthly_income_approx_rs="Typical monthly income, Rs")),
   "transactions.csv": ("One row per transaction, in time order per account.", dict(txn_id="Transaction id", account_id="Account id", datetime="Date and time", amount="Amount, Rs (always positive, see direction)", direction="debit (money out) or credit (money in)",
     mode="UPI, Card, Cash (ATM withdrawal), NetBanking or AutoDebit", merchant="Merchant / payee as a short label", category="Spending category ('Uncategorised' where the bank could not tell)", subcategory="Finer category",
     narration="Raw statement text as a bank prints it", balance_after="Account balance after this transaction, Rs"))}),
"roads": dict(dir="roads", title="Road accidents, Chennai",
  about="23,500 road accident records across Chennai, Jan 2022 to Nov 2025, with place, time, conditions, vehicles, cause and outcome.",
  source=SYN + " Place names are real Chennai roads and junctions, and coordinates are approximate. The overall patterns (two-wheelers and pedestrians most affected, late-night and highway crashes deadlier, more crashes in rain) follow published Indian road-safety statistics, but no record describes a real accident.",
  files={"accidents.csv": ("One row per reported accident.", dict(accident_id="Record id", datetime="Date and time", location="Road / junction", zone="City zone", road_type="Type of road", speed_limit_kmph="Posted speed limit, km/h",
     latitude="Approximate latitude", longitude="Approximate longitude", weather="Weather at the time", light_condition="Daylight / dark, street lit or not", accident_type="How the crash happened", vehicle_1="Main vehicle involved",
     vehicle_2="Other vehicle or party (blank if only one vehicle)", delivery_rider_involved="True if an app-based delivery rider was involved", primary_cause="Main cause recorded", severity="Fatal, Grievous injury, Minor injury or Non-injury",
     persons_killed="Number of people killed", persons_injured="Number of people injured", main_victim="Main victim type", victim_age_group="Age group of the main victim", helmet_worn="For two-wheeler victims: Yes / No; blank otherwise"))}),
"rail": dict(dir="rail", title="Train delays, Chennai",
  about="Station-by-station running records for Chennai suburban trains (4 lines) and 10 long-distance trains, Aug to Nov 2025, with delays, cancellations and rain days.",
  source=SYN + " Station names and line layouts are real. Train numbers, timetables and every delay are invented: do not use them to plan a real journey. The weather_flag column uses the **real** daily Chennai rainfall (Open-Meteo, CC BY 4.0).",
  files={"stations.csv": ("Stations.", dict(station_code="Station code", station_name="Station name", lines="Line(s) serving the station")),
   "trains.csv": ("One row per train service.", dict(train_no="Train number", train_name="Train name", service="Suburban EMU, Express, Mail or Superfast", line="Line", runs_on="Days it runs", origin="First station", destination="Last station", num_stops="Number of stops")),
   "timetable.csv": ("Scheduled time at each stop.", dict(train_no="Train number", station_code="Station code", scheduled_time="Scheduled time, HH:MM", day_offset="0 = same day it starts, 1 = next day")),
   "train_runs.csv": ("One row per train, per stop, per day it ran (or was meant to).", dict(date="Day the train started", train_no="Train number", station_code="Station code", stop_seq="Stop number along the route",
     scheduled_time="Scheduled time, HH:MM (blank if cancelled)", delay_minutes="Minutes late at this stop (blank if cancelled)", status="Ran or Cancelled", weather_flag="Rainfall in Chennai that day, in India Meteorological Department bands: Light rain 2.5-15.5 mm, Moderate rain 15.6-64.4 mm, Heavy rain 64.5 mm+ (blank if dry)"))}),
"power": dict(dir="power", title="Electricity use, homes and small shops",
  about="One year (Dec 2024 to Nov 2025) of hourly smart-meter readings, with a split by appliance, for 20 flats in one Chennai apartment block, its 3 common-area meters, and 4 small shops.",
  source=SYN + " Appliance splits are estimates, as a smart meter with appliance detection would give. The tariff table is an approximate summary of Tamil Nadu slabs for reference only, so check the current TNERC order before relying on it.",
  files={"meters.csv": ("One row per meter.", dict(meter_id="Meter id", type="Apartment flat, Apartment common area, Small cafe or Small shop", description="Who / what is on this meter")),
   "meter_readings_hourly.csv": ("One row per meter per hour. Appliance columns are blank when that meter has no such appliance.", dict(meter_id="Meter id", datetime="Hour starting (IST)", total_kwh="Total energy used that hour, kWh (units)", outdoor_temp_c="Outdoor temperature, deg C",
     air_conditioner="kWh by air conditioners", refrigerator="kWh by fridge", lighting="kWh by lights", water_heater="kWh by geyser", kitchen="kWh by kitchen appliances", washing_machine="kWh by washing machine", fans_tv_other="kWh by fans, TV and other plug loads",
     standby="kWh drawn by devices on standby", water_pump="kWh by water pump (common area)", lift="kWh by lift (common area)", coffee_machine="kWh by coffee / espresso machine (cafe)", refrigeration="kWh by fridges / freezers (shops)", other="Other shop loads, kWh", fans="kWh by fans (shops)", machines="kWh by sewing machines (tailor)")),
   "tariff_approx.csv": ("Approximate tariff slabs.", dict(category="Tariff category", slab_units="Units in the slab", rs_per_unit="Rs per unit (kWh)"))}),
"food": dict(dir="food", title="Food nutrition (Indian foods)",
  about="Nutrition facts for 121 everyday South Indian and Indian foods (Tamil names included), plus 4 weeks of meal logs for 3 people and glucose readings for one of them.",
  source="**Mixed.** `foods.csv` is a curated table: values are approximate, compiled from public food-composition references (IFCT 2017 by ICMR-NIN, USDA FoodData Central) and published glycemic-index tables, for typical home recipes. Real dishes vary a lot, so treat the numbers as estimates. It is **not medical or dietary advice**. Costs are rough Chennai prices in 2025. `people.csv`, `meal_log.csv` and `glucose_log.csv` are **synthetic** (CC BY 4.0).",
  files={"foods.csv": ("One row per food.", dict(food_id="Food id", food="Food name", name_tamil="Name in Tamil", category="Food group", diet="Veg, Egg or Non-veg", serving="A typical serving in words", serving_g="Serving weight, g",
     kcal_per_100g="Energy, kcal per 100 g", protein_g_per_100g="Protein, g per 100 g", carbs_g_per_100g="Carbohydrate, g per 100 g", sugar_g_per_100g="Sugars, g per 100 g", fiber_g_per_100g="Fibre, g per 100 g", fat_g_per_100g="Fat, g per 100 g",
     sat_fat_g_per_100g="Saturated fat, g per 100 g", sodium_mg_per_100g="Sodium, mg per 100 g", glycemic_index="Glycemic index (glucose = 100), blank if not known", approx_cost_rs_per_serving="Rough cost per serving, Rs",
     kcal_per_serving="Energy per serving, kcal", carbs_g_per_serving="Carbohydrate per serving, g", protein_g_per_serving="Protein per serving, g")),
   "people.csv": ("The 3 people in the logs.", dict(person_id="Person id", description="Who they are")),
   "meal_log.csv": ("What each person ate.", dict(person_id="Person id", datetime="When", meal="Breakfast, Lunch, Snack or Dinner", food="Food name (matches foods.csv)", servings="Number of servings")),
   "glucose_log.csv": ("Blood glucose readings for P1.", dict(person_id="Person id", datetime="When", reading="fasting, or 2 hours after a named meal", glucose_mg_dl="Blood glucose, mg/dL", walked_after_meal="For post-meal readings: whether they walked after the meal"))}),
"movies": dict(dir="movies", title="Movies, ratings & reviews",
  about="227 well-known films (Tamil, Telugu, Malayalam, Kannada, Hindi, English, Korean, Japanese) with ratings and short reviews from 1,800 viewers.",
  source="**Mixed.** Titles, years, languages, genres and directors are **real**, curated by hand. Every viewer, rating and review is **synthetic** (CC BY 4.0), and so are the columns runtime_band, has_songs, audio_description_available and dialogue_heavy: treat them as illustrative, not facts about the film.",
  files={"movies.csv": ("One row per film.", dict(movie_id="Movie id", title="Title", year="Release year", language="Original language", genres="Genres, separated by ;", director="Director", runtime_band="Running time band (illustrative)",
     has_songs="Has song sequences (illustrative)", audio_description_available="Audio description track available (illustrative)", dialogue_heavy="Mostly dialogue-driven (illustrative)", avg_user_rating="Average rating in ratings.csv", num_ratings="Number of ratings in ratings.csv")),
   "users.csv": ("One row per viewer.", dict(user_id="User id", age_group="Age group", home_state="Home state", languages_watched="Languages they watch, separated by ;", is_hosteller="Lives in a hostel", uses_screen_reader="Uses a screen reader")),
   "ratings.csv": ("One row per rating.", dict(user_id="User id", movie_id="Movie id", rating="Rating 0.5 to 5 in half-star steps", rated_on="Date rated")),
   "reviews.csv": ("Short written reviews (a subset of ratings).", dict(user_id="User id", movie_id="Movie id", rating="Rating given with the review", review_text="Review text", review_language="English or Tanglish (Tamil in English letters)"))}),
"bus": dict(dir="bus", title="City bus routes & timings, Chennai",
  about="A Chennai city-bus network: 64 stops across 22 routes, with full weekday and weekend timetables, step-free and other accessibility flags at each stop, low-floor buses, stop names in English, Tamil and Hindi, and hourly boardings for Sep to Nov 2025.",
  source=SYN + " Stop names, landmarks and approximate coordinates are real Chennai localities, and Tamil and Hindi names are transliterations. Route numbers, timetables, fares, accessibility flags and boardings are invented, so do not use them for a real trip. The chennai_rain_mm_that_day column is the **real** daily Chennai rainfall (Open-Meteo, CC BY 4.0).",
  files={"stops.csv": ("One row per stop.", dict(stop_id="Stop id", stop_name="Stop name (English)", stop_name_tamil="Stop name in Tamil", stop_name_hindi="Stop name in Hindi (Devanagari)", lat="Approximate latitude", lon="Approximate longitude",
     landmark="Nearby landmarks", metro_interchange="Metro / train station within walking distance", shelter="Has a covered shelter", step_free_access="Can be reached without steps from the footpath", ramp_to_bus_bay="Has a ramp down to the bus bay",
     tactile_paving="Has tactile paving for blind users", audio_announcements="Has audio arrival announcements", typical_crowding="Usual crowding: Low / Medium / High")),
   "routes.csv": ("One row per route.", dict(route_id="Route number", route_name="Route name", stops="Stop ids in order (Up direction), separated by spaces", base_headway_min="Minutes between buses off-peak on weekdays",
     low_floor_share="Share of buses on this route that are low-floor (wheelchair accessible)", fare_ordinary_rs="End-to-end ordinary fare, Rs", ac_service="AC service")),
   "trips.csv": ("One row per scheduled bus trip.", dict(trip_id="Trip id", route_id="Route", direction="Up (as listed in routes.csv) or Down (reverse)", service_day="Weekday or Weekend timetable", low_floor_bus="This trip uses a low-floor bus")),
   "stop_times.csv": ("Scheduled time at each stop of each trip.", dict(trip_id="Trip id", stop_sequence="Order of the stop in the trip", stop_id="Stop id", scheduled_time="Scheduled departure, HH:MM")),
   "hourly_boardings.csv": ("People boarding at each stop, per hour.", dict(date="Day", stop_id="Stop id", hour="Hour of day (5 = 5:00-5:59)", boardings="Passengers who boarded in that hour", chennai_rain_mm_that_day="Real Chennai rainfall that day, mm"))}),
"books": dict(dir="books", title="Library catalogue & loans",
  about="A neighbourhood community library in west Chennai: 220 books (Tamil, English and Hindi), 950 members from small children to seniors, about 21,000 loans over two years (Dec 2023 to Nov 2025), and library events.",
  source="**Mixed.** Book titles, authors, languages, first-publication years and genres are **real**, curated by hand. Years are for the first publication in the original language (so a translation shows the original's year), and 'retold' marks modern retellings. Members, loans, ratings, events, copies, shelves and reading levels are **synthetic** (CC BY 4.0). The library is fictional, and so are the school names, which are generic.",
  files={"books.csv": ("One row per title.", dict(book_id="Book id", title="Title", author="Author", language="Language of the library's copy", original_language="Language the work was first written in (differs for translations and retellings)", first_published="Year of first publication in the original language (negative = BCE; blank for oral folk traditions with no known date)", year_is_approximate="True where the year is a scholarly estimate (ancient texts, folk tales) or sources disagree", genre="Genre",
     audience="Children, Young adult, Adult or All ages", reading_level="Suggested reader age band", copies="Copies the library owns", shelf="Shelf code", added_on="Date added to the catalogue")),
   "members.csv": ("One row per member.", dict(member_id="Member id", member_type="Child, Teen, Adult or Senior", age="Age at joining", preferred_language="Language they mostly read", school="School (children and teens only)", area="Neighbourhood", joined_on="Date joined", grade="School grade/class (children and teens only)")),
   "loans.csv": ("One row per book borrowed.", dict(loan_id="Loan id", member_id="Member id", book_id="Book id", borrowed_on="Date borrowed", due_on="Due date (14 days, 28 if renewed)", returned_on="Date returned (blank if not yet)", renewed="Renewed once",
     days_late="Days returned after the due date", fine_rs="Late fine, Rs (Re 1 a day, max Rs 30)", rating_on_return="Optional 1-5 star rating given when returning", status="Returned, On loan, Overdue or Lost (as of 30 Nov 2025)")),
   "events.csv": ("One row per library event.", dict(event_id="Event id", date="Date", event="Event", audience="Who it is for", attendees="People who came", new_members_signed_up="New members who joined at the event"))}),
}
def profile(s):
    miss = s.isna().mean()
    nn = s.dropna()
    if pd.api.types.is_bool_dtype(s) or set(map(str, nn.unique()[:3])) <= {"True", "False"}: rng = "True / False"
    elif pd.api.types.is_numeric_dtype(s): rng = f"{nn.min():g} to {nn.max():g}" if len(nn) else ""
    else:
        u = nn.astype(str).unique()
        if len(u) <= 8 and max((len(x) for x in u), default=0) < 30: rng = ", ".join(sorted(u))
        elif s.name and any(k in s.name for k in ("date", "_on", "datetime")) and len(nn): rng = f"{min(nn.astype(str))} to {max(nn.astype(str))}"
        else: rng = f"{len(u):,} distinct, e.g. {u[0]}"
    return rng.replace("|", "/"), (f"{miss:.0%}" if miss >= 0.005 else ("<1%" if miss > 0 else ""))
for slug, d in D.items():
    p = f"{OUT}/{d['dir']}"
    L = [f"# {d['title']}", "", d["about"], "", "## Source and licence", "", d["source"], "", "## Files", ""]
    for f, (fdesc, cols) in d["files"].items():
        df = pd.read_csv(f"{p}/{f}", low_memory=False)
        assert list(df.columns) == list(cols), (slug, f, set(df.columns) ^ set(cols))
        L += [f"### `{f}` ({len(df):,} rows, {(lambda b: f'{b/1e6:.1f} MB' if b >= 1e6 else f'{max(1, round(b/1e3))} KB')(os.path.getsize(f'{p}/{f}'))})", "", fdesc, "", "| Column | Meaning | Values in this file | Missing |", "|---|---|---|---|"]
        for c, m in cols.items():
            r, miss = profile(df[c]); L.append(f"| `{c}` | {m} | {r} | {miss} |")
        L.append("")
    L += ["## Notes", "", f"- {MESSY}", "- All times are Indian Standard Time (IST).", "- Files are UTF-8 CSV with a header row. Open them in Python/pandas, R, Excel or Google Sheets (large files may be too big for Sheets).", ""]
    open(f"{p}/README.md", "w").write("\n".join(L)); print("wrote", slug)
