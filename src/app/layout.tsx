import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["500", "600", "700", "800", "900"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const description = "Spin a random brief, build an AI-powered product for it, and adapt to a Snowball twist. By The Fable Club, VIT Chennai.";

export const metadata: Metadata = {
  metadataBase: new URL("https://blindbuild.thefableclub.com"),
  title: "Blind Build · The Fable Club",
  description,
  openGraph: { title: "Blind Build · The Fable Club", description, url: "/", siteName: "The Fable Club", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", title: "Blind Build · The Fable Club", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} antialiased`}>
      <body className="min-h-dvh">
        {children}
        {!process.env.DATABASE_URL && <DemoRibbon />}
      </body>
    </html>
  );
}

/** Shown while no real database is connected (local dev and the preview deploy). */
function DemoRibbon() {
  return (
    <div className="fixed right-3 bottom-3 z-[60] max-w-[16rem] rounded-2xl bg-ink/90 px-4 py-2.5 text-[11px] leading-snug text-cream shadow-xl backdrop-blur">
      <b className="text-peach">Demo mode</b>: no real database yet, data may reset. Admin <b>admin / admin</b>, teams <b>BB-01..03 / snow</b>.
    </div>
  );
}
