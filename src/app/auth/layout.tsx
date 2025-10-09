import type { Metadata } from "next"

export const metadata: Metadata = {
  title: {
    template: "%s - Siddu Platform",
    default: "Authentication - Siddu Platform",
  },
  description: "Sign in or create an account to access Siddu Platform",
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}

