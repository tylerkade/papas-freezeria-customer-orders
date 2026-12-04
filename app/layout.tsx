import type { Metadata } from "next";
import "./globals.css";
import Footer from "./ui/Footer";
import Header from "./ui/Header";

const title = "Papa's Freezeria Customer Orders";
const description =
  "Find any Papa's Freezeria customer's order for Customer Cravings Returns. Filter by what they look like, or search by name.";

export const metadata: Metadata = {
  metadataBase: new URL("https://papas-freezeria-customer-orders.vercel.app"),
  title,
  description,
  // The preview image comes from app/opengraph-image.png.
  openGraph: {
    title,
    description,
    type: "website",
    siteName: title,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
