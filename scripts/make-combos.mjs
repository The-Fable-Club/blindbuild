// Content for the 30 pre-made briefs (12 datasets, 2-3 users each). Edit the lists, then run
//   node scripts/make-combos.mjs
// to regenerate db/combos.json. (Or edit combos from the admin page on the day.)
import fs from "node:fs";

// [name, description, download file in public/datasets/ (built from the datasets workspace)]
const D = {
  rain: ["Chennai rainfall & weather", "Real daily Chennai weather since 2010 (rain, temperature, humidity, wind, cloud, sunshine) plus hourly data from 2023.", "bb-rain-b56ab5.zip"],
  rail: ["Train delays", "Real stop-by-stop delays for Chennai long-distance and suburban trains, Sep 2025 to Feb 2026 (through the monsoon), with timetables and daily rain.", "bb-rail-08a203.zip"],
  food: ["Food & nutrition facts", "Real: official nutrients for 542 raw Indian foods (with Tamil and Hindi names) and for 1,014 cooked Indian dishes.", "bb-food-bdd9a6.zip"],
  ipl: ["IPL ball-by-ball", "Real: every ball bowled in the IPL 2008-2026 (batter, bowler, runs, extras, wickets), plus results and playing XIs.", "bb-ipl-9b1f59.zip"],
  movies: ["Movie ratings & plots", "Real: 227 Indian and world films with IMDb ratings, votes, runtimes and Wikipedia plots, plus 50,000 more IMDb films.", "bb-movies-b058f0.zip"],
  air: ["City air quality", "Real readings from 9 Chennai pollution-monitoring stations (hourly 2019 to 2023, daily from 2010), plus modelled data for 6 cities.", "bb-air-37ed75.zip"],
  crop: ["Crop market prices", "Real daily mandi prices from Chennai-region markets and six big Indian markets, 2023 to 2026.", "bb-crop-cfe4fb.zip"],
  spend: ["Personal expenses", "Synthetic (real bank data is private): 13 months of bank-statement transactions (UPI, card, cash) for 5 different households, with categories and balances.", "bb-spend-167cfd.zip"],
  roads: ["India road accidents", "Real: official Indian road-accident tables (MoRTH, NCRB) by state and city incl. Chennai: causes, road users, time, weather, road condition.", "bb-roads-8e18ae.zip"],
  power: ["Electricity use", "Real hourly smart-meter data from 84 homes in Mathura and Bareilly, UP, 2019-2021: use, voltage and power cuts.", "bb-power-ae2f29.zip"],
  bus: ["Chennai buses, metro & trains", "Real Chennai transit network: every MTC bus route, stop and timetable plus Metro and suburban rail, with Metro ridership.", "bb-bus-f27be7.zip"],
  books: ["Library books & borrowing", "Real: 220 Tamil, English and Hindi books, plus monthly borrowing of 2,800 children's and teen titles at a big public library.", "bb-books-36eaa1.zip"],
};
// Links are site-relative by default (served from public/datasets/). Set DATASET_BASE_URL
// to serve them from somewhere else, e.g. a storage bucket: DATASET_BASE_URL=https://.../datasets/
const BASE = process.env.DATASET_BASE_URL ?? "/datasets/";

const U = [
  ["70-year-old grandparent", "Lives alone, uses a basic smartphone, prefers calls to apps, worried about health and money."],
  ["First-year hosteller", "Away from home for the first time, tight budget, figuring out food, travel and routine."],
  ["Street food vendor", "Runs a cart six days a week, busy hands, decides stock every morning, cash-first."],
  ["Visually impaired student", "Uses a screen reader daily, independent, frustrated by apps that ignore accessibility."],
  ["Delivery rider", "On the bike 10 hours a day, paid per order, phone mounted on the handlebar."],
  ["School teacher", "Teaches 40 kids per class, little prep time, wants to make lessons stick."],
  ["Small-scale farmer", "Two acres, sells at the nearest mandi, decides what to sow and when to sell."],
  ["First-time traveller", "Has never travelled alone, anxious about getting lost or overpaying."],
  ["Auto-rickshaw driver", "Owns one auto, works long shifts, wants more rides and less waiting."],
  ["New parent", "Sleep-deprived, juggling a baby and a job, wants quick reassurance not lectures."],
  ["Night-shift nurse", "Works 12-hour nights, eats at odd hours, commutes when the city is empty."],
  ["Kirana shop owner", "Runs a neighbourhood store, keeps credit accounts in a notebook, orders stock weekly."],
  ["Daily suburban train commuter", "Two hours of travel a day, plans life around train timings."],
  ["Fantasy cricket player", "Picks a team before every match, loves stats, hates losing to friends."],
  ["Retired army officer", "Disciplined, curious, has free time and opinions, distrusts flashy apps."],
  ["Class 10 student", "Board exams in three months, easily distracted, parents watching closely."],
  ["Home tiffin-service cook", "Cooks 30 lunches a day from home, plans menus and costs on paper."],
  ["College sports coach", "Trains 25 students, wants to pick the right players and spot weaknesses."],
  ["Coastal fisherman", "Goes to sea before dawn, weather decides everything, limited signal at sea."],
  ["Wheelchair user", "Commutes in the city daily, plans routes around ramps, lifts and crowds."],
  ["Local journalist", "Covers the city beat, needs a story by evening, wants facts that hold up."],
  ["Gym beginner", "Just joined a gym, confused by diet advice, wants visible progress."],
  ["Migrant construction worker", "New to the city, speaks a different language, sends money home monthly."],
  ["Hostel mess manager", "Feeds 800 students three times a day, fights food waste and complaints."],
  ["Apartment association secretary", "Manages 120 flats, handles complaints, budgets and notices."],
  ["Person with diabetes", "Recently diagnosed, must watch food and sugar, finds labels confusing."],
  ["Wedding planner", "Plans 3 weddings a month, juggles vendors, dates and families' moods."],
  ["College club organiser", "Runs events on a tiny budget, needs footfall, always short on time."],
  ["Tourist who doesn't speak Tamil", "Visiting Chennai for a week, wants to see, eat and move around confidently."],
  ["Freelance photographer", "Shoots outdoors, income depends on light, weather and bookings."],
  ["Ward councillor", "Answers to 30,000 residents, wants to fix the problems that matter most first."],
  ["Pharmacy owner", "Runs a medical shop, stocks hundreds of items, customers ask for advice."],
  ["Cab driver", "Works with ride apps, pays for fuel himself, chooses where to wait for rides."],
  ["Single working mother", "Two kids, full-time job, every rupee and minute is planned."],
  ["Sports commentator", "Live on air, needs the right stat in five seconds, never wants dead air."],
  ["Library volunteer", "Helps run a community library, wants more people reading, especially kids."],
  ["Asthma patient", "Symptoms flare with pollution and weather, carries an inhaler everywhere."],
  ["Small cafe owner", "One cafe, 20 tables, decides menu, prices and staffing week to week."],
  ["First-salary earner", "Just got a first job, no idea where the money goes, wants to start saving."],
  ["School bus driver", "Drives the same route twice a day with 40 kids, safety is everything."],
];

// Format = what kind of product they build (participant guide). Stored in the
// database's mission / mission_desc columns.
const F = [
  ["Web app", "A website your user opens in a browser."],
  ["Mobile-first web app", "Built for a phone screen first; installable is a bonus."],
  ["Chatbot", "Your user types questions and gets answers in a chat."],
  ["Voice assistant", "Your user talks to it and it talks back."],
  ["WhatsApp or Telegram bot", "Lives inside a messaging app your user already has."],
  ["Browser extension", "Adds help right inside the websites your user already visits."],
  ["Dashboard", "One screen that shows your user what matters at a glance."],
  ["Alerts service", "Reaches out to your user at the right moment (SMS, email or push)."],
  ["Game or quiz", "A playable experience your user wants to come back to."],
  ["Kiosk app", "A touch screen in a public place: big buttons, walk-up use."],
];

const C = [
  ["No screens allowed", "Think voice-first. The user never looks at a display."],
  ["Works offline", "No internet dependency once it is on the device."],
  ["Explain it to a 10-year-old", "Extreme simplicity in words, flow and output."],
  ["One-minute experience", "Deliver the value within 60 seconds of opening it."],
  ["User doesn't understand English", "Must work in a regional language."],
  ["Zero technical knowledge", "Anyone can use it with no setup or jargon."],
  ["One-hand operation", "Usable with one hand, start to finish."],
  ["No notifications", "Find another way to bring the user back."],
  ["User is colour blind", "No meaning carried by colour alone."],
  ["User has low literacy", "Icons, audio and very simple words."],
  ["Slow internet only", "Must work on 2G-level speeds."],
  ["Multilingual", "Serve users in at least two languages."],
];

// [dataset, user#, format#, twist#] (1-based numbers into U, F, C)
const T = [
  ["rain", 19, 4, 1], ["rain", 30, 2, 7], ["rain", 28, 8, 4],
  ["rail", 13, 5, 11], ["rail", 8, 3, 12],
  ["food", 26, 3, 3], ["food", 22, 9, 8], ["food", 17, 5, 6],
  ["ipl", 14, 6, 4], ["ipl", 35, 4, 1], ["ipl", 18, 7, 9],
  ["movies", 2, 1, 11], ["movies", 4, 3, 4],
  ["air", 37, 2, 2], ["air", 1, 4, 1],
  ["crop", 3, 5, 5], ["crop", 24, 7, 2], ["crop", 12, 2, 10],
  ["spend", 39, 9, 3], ["spend", 34, 2, 7],
  ["roads", 21, 6, 11], ["roads", 31, 7, 6], ["roads", 5, 4, 1],
  ["power", 25, 7, 8], ["power", 15, 8, 4],
  ["bus", 20, 2, 7], ["bus", 29, 10, 5], ["bus", 9, 8, 11],
  ["books", 36, 10, 9], ["books", 6, 9, 12],
];
// Small-scale farmer + crop prices is the handbook's published example, so it
// is left out of the pool on purpose.

// Twists that would contradict the user (by user name).
const CLASH = {
  "Visually impaired student": ["No screens allowed", "User is colour blind", "User has low literacy"],
  "Tourist who doesn't speak Tamil": ["Multilingual"],
  "Wheelchair user": ["Explain it to a 10-year-old"],
};

// Twists that rule out a format (by number): "No screens" needs a voice
// assistant; "Works offline" can't be a messaging bot or alerts; "No
// notifications" can't be an alerts service.
const FORMAT_CLASH = { 1: [1, 2, 3, 5, 6, 7, 8, 9, 10], 2: [5, 8], 8: [8] };

const usedUsers = new Set();
const combos = T.map(([d, u, m, c]) => {
  if (usedUsers.has(u)) throw new Error(`user ${u} used twice`);
  usedUsers.add(u);
  if (!D[d]) throw new Error(`unknown dataset ${d}`);
  if (CLASH[U[u - 1][0]]?.includes(C[c - 1][0])) throw new Error(`twist "${C[c - 1][0]}" clashes with user "${U[u - 1][0]}"`);
  if (FORMAT_CLASH[c]?.includes(m)) throw new Error(`twist "${C[c - 1][0]}" clashes with format "${F[m - 1][0]}"`);
  return {
    dataset: D[d][0], dataset_desc: D[d][1], dataset_url: BASE + D[d][2],
    target_user: U[u - 1][0], user_desc: U[u - 1][1],
    mission: F[m - 1][0], mission_desc: F[m - 1][1],
    curveball: C[c - 1][0], curveball_desc: C[c - 1][1],
  };
});
const perDataset = {};
for (const [d] of T) perDataset[d] = (perDataset[d] ?? 0) + 1;
for (const d of Object.keys(D)) if ((perDataset[d] ?? 0) < 2) throw new Error(`dataset ${d} has fewer than 2 briefs`);
if (BASE.startsWith("/")) for (const d of Object.keys(D)) if (!fs.existsSync(new URL(`../public/datasets/${D[d][2]}`, import.meta.url))) throw new Error(`missing public/datasets/${D[d][2]}`);
fs.writeFileSync(new URL("../db/combos.json", import.meta.url), JSON.stringify(combos, null, 2) + "\n");
console.log(`wrote ${combos.length} combos across ${Object.keys(D).length} datasets`);
