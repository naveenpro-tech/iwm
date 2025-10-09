import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, DM_Sans } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import InstallPrompt from "@/components/pwa/install-prompt"
import OfflineBanner from "@/components/pwa/offline-banner"
import UpdateNotification from "@/components/pwa/update-notification"
import { NavigationContainer } from "@/components/navigation/navigation-container"
import { AuthProvider } from "@/lib/contexts/AuthContext"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  title: "Siddu Platform - Entertainment Discovery & Social Platform",
  description: "Discover movies, connect with talent, engage with the entertainment community. Your ultimate destination for cinema, awards, and industry insights.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Siddu",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "Siddu Platform - Entertainment Discovery",
    description: "Discover movies, connect with talent, engage with the entertainment community.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Siddu Platform - Entertainment Discovery",
    description: "Discover movies, connect with talent, engage with the entertainment community.",
  },
  generator: 'v0.app'
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#1A1A1A',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${dmSans.variable} font-sans antialiased bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <NavigationContainer />
            <main className="pt-16 sm:pt-20 pb-24 sm:pb-0">{children}</main>
            <OfflineBanner />
            <UpdateNotification />
            <InstallPrompt />
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
