import type { Metadata } from "next";
import { Courier_Prime, Newsreader } from "next/font/google";
import "./globals.css";

// The site's type: "Archive". A typewriter for names, headlines and details, as if everything
// were filed in a personal archive, and a book serif for anything you sit and read.
const type = Courier_Prime({
  variable: "--font-type",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
});
const reading = Newsreader({
  variable: "--font-reading",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
});


export const metadata: Metadata = {
  title: "Haris",
  description: "Haris — builder, cinephile, thinker. Sofia, BG.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${type.variable} ${reading.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
