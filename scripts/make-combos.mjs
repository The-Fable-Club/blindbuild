// Content for the 30 pre-made briefs (12 datasets, 2-3 users each). Edit the lists, then run
//   node scripts/make-combos.mjs
// to regenerate db/combos.json. (Or edit combos from the admin page on the day.)
import fs from "node:fs";

const D = {
  rain: ["Chennai rainfall & weather", "Daily rainfall, temperature and humidity for Chennai over 10+ years."],
  rail: ["Train delays", "Train-wise arrival and departure delays for long-distance and Chennai suburban trains."],
  food: ["Food & nutrition facts", "Calories, macros and micronutrients for common Indian and global foods."],
  ipl: ["IPL ball-by-ball", "Every ball bowled in the IPL: batter, bowler, runs, extras, wickets."],
  movies: ["Movie ratings & reviews", "Films with genres, ratings, languages and written audience reviews."],
  air: ["City air quality", "Hourly AQI and pollutant readings (PM2.5, PM10, NO2) for Indian cities."],
  crop: ["Crop market prices", "Daily mandi prices for vegetables, fruits and grains across states."],
  spend: ["Personal expenses", "A year of anonymised personal transactions with categories and amounts."],
  roads: ["Road accident records", "Road accidents with time, place, weather, vehicle type and severity."],
  power: ["Electricity use", "Smart-meter readings by hour and appliance, for homes and small shops."],
  bus: ["City bus routes & timings", "Bus routes, stops (with step-free access flags) and scheduled timings for a metro bus network."],
  books: ["Library catalogue & loans", "Books with genres and authors, plus who borrowed what and when."],
};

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

const M = [
  ["Predict something", "Use the data to tell your user what is likely to happen next."],
  ["Find hidden patterns", "Surface something in the data your user would never notice alone."],
  ["Make a decision easier", "Turn the data into a clear choice your user can act on."],
  ["Warn before it goes wrong", "Spot trouble early and tell your user in time to act."],
  ["Answer questions in plain language", "Let your user ask the data anything, the way they would ask a friend."],
  ["Compare and recommend", "Weigh the options in the data and suggest the best one for your user."],
  ["Turn it into a game or habit", "Make engaging with the data something your user wants to come back to."],
  ["Teach them something", "Help your user understand something new through the data."],
  ["Save them time or money", "Show your user a concrete saving hiding in the data."],
  ["Tell the story behind it", "Turn the numbers into a story your user cares about."],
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

// [dataset, user#, mission#, curveball#] (1-based numbers into U, M, C)
const T = [
  ["rain", 19, 4, 1], ["rain", 30, 1, 7], ["rain", 28, 3, 4],
  ["rail", 13, 1, 11], ["rail", 8, 5, 12],
  ["food", 26, 5, 3], ["food", 22, 7, 8], ["food", 17, 3, 6],
  ["ipl", 14, 1, 4], ["ipl", 35, 5, 1], ["ipl", 18, 2, 9],
  ["movies", 2, 6, 11], ["movies", 4, 6, 4],
  ["air", 37, 4, 2], ["air", 1, 4, 1],
  ["crop", 3, 3, 5], ["crop", 24, 9, 2], ["crop", 12, 1, 10],
  ["spend", 39, 7, 3], ["spend", 34, 9, 7],
  ["roads", 21, 10, 11], ["roads", 31, 3, 6], ["roads", 5, 4, 1],
  ["power", 25, 2, 8], ["power", 38, 9, 4],
  ["bus", 20, 6, 7], ["bus", 29, 5, 5], ["bus", 9, 1, 11],
  ["books", 36, 7, 9], ["books", 6, 8, 12],
];
// Small-scale farmer + crop prices is the handbook's published example, so it
// is left out of the pool on purpose.

// Twists that would contradict the user (by user name).
const CLASH = {
  "Visually impaired student": ["No screens allowed", "User is colour blind", "User has low literacy"],
  "Tourist who doesn't speak Tamil": ["Multilingual"],
  "Wheelchair user": ["Explain it to a 10-year-old"],
};

const usedUsers = new Set();
const combos = T.map(([d, u, m, c]) => {
  if (usedUsers.has(u)) throw new Error(`user ${u} used twice`);
  usedUsers.add(u);
  if (!D[d]) throw new Error(`unknown dataset ${d}`);
  if (CLASH[U[u - 1][0]]?.includes(C[c - 1][0])) throw new Error(`twist "${C[c - 1][0]}" clashes with user "${U[u - 1][0]}"`);
  return {
    dataset: D[d][0], dataset_desc: D[d][1], dataset_url: null,
    target_user: U[u - 1][0], user_desc: U[u - 1][1],
    mission: M[m - 1][0], mission_desc: M[m - 1][1],
    curveball: C[c - 1][0], curveball_desc: C[c - 1][1],
  };
});
const perDataset = {};
for (const [d] of T) perDataset[d] = (perDataset[d] ?? 0) + 1;
for (const d of Object.keys(D)) if ((perDataset[d] ?? 0) < 2) throw new Error(`dataset ${d} has fewer than 2 briefs`);
fs.writeFileSync(new URL("../db/combos.json", import.meta.url), JSON.stringify(combos, null, 2) + "\n");
console.log(`wrote ${combos.length} combos across ${Object.keys(D).length} datasets`);
