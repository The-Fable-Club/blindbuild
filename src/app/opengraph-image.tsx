import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Share preview for WhatsApp, Slack, email etc.: the night hero in one card.
export const alt = "Blind Build: a 6-hour AI build competition by The Fable Club";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const C = { forest: "#2c3a31", forest2: "#233029", pine: "#5b6b5c", cream: "#f6efe7", reel: "#efe5d9", clay: "#c4643b", peach: "#f6dccb", gold: "#e2b46b", ink: "#1e2621" };

export default async function OpenGraphImage() {
  const font = (f: string) => readFile(path.join(process.cwd(), "assets/fonts", f));
  const [bold, medium] = await Promise.all([font("Poppins-ExtraBold.ttf"), font("Poppins-Medium.ttf")]);
  const reel = (label: string) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 132, height: 160, borderRadius: 22, background: C.reel, color: C.ink, fontSize: 18, fontWeight: 800, letterSpacing: 3 }}>
      {label}
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: C.forest, color: C.cream, padding: "64px 72px", fontFamily: "Poppins" }}>
        {/* stars and moon */}
        {[
          [120, 60, 4],
          [420, 40, 3],
          [700, 90, 4],
          [980, 300, 3],
          [560, 560, 3],
          [1120, 520, 4],
          [300, 500, 3],
        ].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: 99, background: i % 3 ? C.cream : C.gold, opacity: 0.8 }} />
        ))}
        <div style={{ position: "absolute", right: 70, top: 48, width: 110, height: 110, borderRadius: 99, background: C.peach }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 560 }}>
          <div style={{ fontSize: 22, letterSpacing: 6, color: C.peach, fontWeight: 800 }}>THE FABLE CLUB PRESENTS</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 18, fontSize: 132, lineHeight: 0.9, fontWeight: 800, letterSpacing: -4 }}>
            <span>BLIND</span>
            <span style={{ display: "flex" }}>
              BUILD<span style={{ color: C.clay }}>.</span>
            </span>
          </div>
          <div style={{ marginTop: 28, fontSize: 28, fontWeight: 500, color: C.cream, opacity: 0.85, lineHeight: 1.35 }}>A 6-hour AI build competition. Spin a dataset, a user and a format, then adapt to a Snowball twist.</div>
          <div style={{ marginTop: 22, fontSize: 22, fontWeight: 500, color: C.peach }}>VIT Chennai · 16 December 2026</div>
        </div>

        {/* the slot machine */}
        <div style={{ position: "absolute", right: 96, top: 210, display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 14, padding: 18, borderRadius: 34, background: C.pine, borderBottom: `12px solid #46554a` }}>
            {reel("DATASET")}
            {reel("USER")}
            {reel("FORMAT")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginLeft: 14 }}>
            <div style={{ width: 40, height: 40, borderRadius: 99, background: C.clay }} />
            <div style={{ width: 10, height: 90, borderRadius: 6, background: C.pine }} />
          </div>
        </div>

        {/* snowy ground */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, background: C.cream, borderTopLeftRadius: "50% 30px", borderTopRightRadius: "50% 30px" }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Poppins", data: bold, weight: 800, style: "normal" },
        { name: "Poppins", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
