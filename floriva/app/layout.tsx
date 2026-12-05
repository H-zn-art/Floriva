import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Floriva – Flowers for Every Feeling",
    template: "%s | Floriva",
  },
  description:
    "Floriva adalah toko bunga dan hadiah online dengan rangkaian indah untuk setiap momen spesial. Temukan koleksi bunga terbaik, pesan mudah melalui WhatsApp.",
  keywords: [
    "toko bunga online",
    "rangkaian bunga",
    "hadiah bunga",
    "florist",
    "bunga wisuda",
    "bunga pernikahan",
    "bunga ulang tahun",
    "floriva",
  ],
  openGraph: {
    title: "Floriva – Flowers for Every Feeling",
    description:
      "Toko bunga dan hadiah online dengan rangkaian indah untuk setiap momen spesial.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
