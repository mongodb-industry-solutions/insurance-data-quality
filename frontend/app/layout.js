import { Inter, PT_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

// Headlines: bold serif. Body, buttons and labels: neutral grotesque sans.
// Both are wired into the Via font tokens in globals.css.
const ptSerif = PT_Serif({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pt-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Migration Data Quality",
  description:
    "Insurance demo: find, explain and fix bad records from a legacy policy migration, with MongoDB.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${ptSerif.variable} ${inter.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
