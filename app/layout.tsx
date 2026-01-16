import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/Providers";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://winwin.ge";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#E93A41",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "WinWin Shop - ონლაინ მაღაზია",
    template: "%s | WinWin Shop",
  },
  description: "ხარისხიანი პროდუქცია საუკეთესო ფასებში. ონლაინ შოპინგი საქართველოში - უფასო მიწოდება თბილისში.",
  keywords: ["ონლაინ მაღაზია", "შოპინგი", "საქართველო", "WinWin", "ფასდაკლება"],
  authors: [{ name: "WinWin Shop" }],
  creator: "WinWin Shop",
  publisher: "WinWin Shop",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "ka_GE",
    url: siteUrl,
    siteName: "WinWin Shop",
    title: "WinWin Shop - ონლაინ მაღაზია",
    description: "ხარისხიანი პროდუქცია საუკეთესო ფასებში",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "WinWin Shop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WinWin Shop - ონლაინ მაღაზია",
    description: "ხარისხიანი პროდუქცია საუკეთესო ფასებში",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ka">
      <body className="min-h-screen bg-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
