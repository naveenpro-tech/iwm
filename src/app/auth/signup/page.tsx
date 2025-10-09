import type { Metadata } from "next"
import SignupForm from "./signup-form"

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create a new account on Siddu Platform",
}

export default function SignupPage() {
  return <SignupForm />
}

