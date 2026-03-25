import type { Metadata } from "next";
import { Oxanium, Electrolize, JetBrains_Mono, DM_Mono, Azeret_Mono, Figtree, Raleway, Sora, Work_Sans } from "next/font/google";
import "./globals.css";

const oxanium = Oxanium({
  subsets: ["latin"],
  variable: "--font-oxanium",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const electrolize = Electrolize({
  subsets: ["latin"],
  variable: "--font-electrolize",
  weight: "400",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["300", "400", "500"],
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  variable: "--font-dm-mono",
  weight: ["300", "400", "500"],
});

const azeretMono = Azeret_Mono({
  subsets: ["latin"],
  variable: "--font-azeret",
  weight: ["300", "400", "500", "600", "700"],
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  weight: ["300", "400", "500", "600", "700"],
});

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["300", "400", "500", "600", "700"],
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Haven Home Data Portal",
  description: "Haven Home — Homeware Analytics & Insights",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${oxanium.variable} ${electrolize.variable} ${jetbrainsMono.variable} ${dmMono.variable} ${azeretMono.variable} ${figtree.variable} ${raleway.variable} ${sora.variable} ${workSans.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
