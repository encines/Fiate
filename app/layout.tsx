import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";
import { Toaster } from "sonner";
import PwaManager from "./components/PwaManager";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL && process.env.NEXT_PUBLIC_APP_URL.startsWith("http")
    ? process.env.NEXT_PUBLIC_APP_URL
    : "https://fiate.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  applicationName: "Fiate",
  title: "Fiate — Tu auto, en orden",
  description:
    "Organiza mantenimiento, kilometraje, combustible y documentos de tu vehículo. Empieza gratis.",
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Fiate",
    title: "Fiate — Tu auto, en orden",
    description:
      "Organiza mantenimiento, kilometraje, combustible y documentos de tu vehículo en una sola app.",
    images: [
      {
        url: "/icons/icon-512.png",
        width: 512,
        height: 512,
        alt: "Fiate",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Fiate — Tu auto, en orden",
    description:
      "Organiza mantenimiento, kilometraje, combustible y documentos de tu vehículo.",
    images: ["/icons/icon-512.png"],
  },
  appleWebApp: {
    capable: true,
    title: "Fiate",
    statusBarStyle: "black-translucent",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#000000" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${outfit.variable} min-h-dvh antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh flex flex-col font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
          <PwaManager />
          <Toaster
            position="top-center"
            richColors
            closeButton
            offset={{ top: "calc(1rem + env(safe-area-inset-top))" }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
