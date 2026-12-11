// Names that flash past while the reels spin. Purely for show: the real pool
// never reaches the browser until a team has been dealt its brief.
export const DECOYS = {
  dataset: [
    "Chennai rainfall", "Railway delays", "Nutrition facts", "IPL ball-by-ball", "Movie reviews", "Air quality", "Mandi prices",
    "Personal expenses", "Bus timings", "Library loans", "Fuel prices", "Power usage", "Road safety", "Clinic locations", "Weather logs",
  ],
  user: [
    "Grandparent", "Hosteller", "Food vendor", "Delivery rider", "Teacher", "Farmer", "Traveller", "Nurse", "Shop owner", "Commuter",
    "Coach", "Fisherman", "Journalist", "Cafe owner", "New parent", "Student", "Cab driver", "Volunteer",
  ],
  mission: [
    "Web app", "Mobile web app", "Chatbot", "Voice assistant", "WhatsApp bot", "Browser extension", "Dashboard", "Alerts service",
    "Game or quiz", "Kiosk app",
  ],
  curveball: [
    "No screens", "Offline only", "For a 10-year-old", "One minute", "Regional language", "Zero tech", "One hand", "No notifications",
    "Colour blind", "Low literacy", "Slow internet only", "Multilingual",
  ],
} as const;

export function decoyStrip(kind: keyof typeof DECOYS, n: number, avoid?: string) {
  const pool = DECOYS[kind].filter((d) => d !== avoid);
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(pool[Math.floor(Math.random() * pool.length)]);
  return out;
}
