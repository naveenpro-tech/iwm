"use client"

import { useState } from "react"
import { ProfileHeader } from "@/components/profile/profile-header"
import { ProfileNavigation } from "@/components/profile/profile-navigation"
import { ProfileOverview } from "@/components/profile/sections/profile-overview"
import { ProfileReviews } from "@/components/profile/sections/profile-reviews"
import { ProfileWatchlist } from "@/components/profile/sections/profile-watchlist"
import { ProfileFavorites } from "@/components/profile/sections/profile-favorites"
import { ProfileHistory } from "@/components/profile/sections/profile-history"
import { ProfileSettings } from "@/components/profile/sections/profile-settings"
import { useAuth } from "@/lib/contexts/AuthContext"
import { useProfile } from "@/lib/hooks/useProfile"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

type ProfileSection = "overview" | "reviews" | "watchlist" | "favorites" | "history" | "settings"

export default function ProfilePage() {
  const [activeSection, setActiveSection] = useState<ProfileSection>("overview")
  const { user, loading: authLoading } = useAuth()
  const { profile, stats, loading: profileLoading, updateProfile, uploadAvatar, refetch } = useProfile(user?.id || null)
  const router = useRouter()

  const loading = authLoading || profileLoading

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-siddu-bg-dark">
        <Loader2 className="h-8 w-8 animate-spin text-siddu-accent" />
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!user) {
    router.push('/auth/login')
    return null
  }

  // Transform profile data to match component expectations
  const userData = {
    id: user.id,
    username: profile?.username || "User",
    displayName: profile?.full_name || profile?.username || "User",
    bio: profile?.bio || "No bio yet",
    avatarUrl: profile?.avatar_url || "/placeholder.svg",
    coverUrl: "/profile-cover-cinematic.png", // Default cover
    location: profile?.location || "Not specified",
    memberSince: new Date(profile?.created_at || user.created_at).getFullYear().toString(),
    isVerified: profile?.is_verified || false,
    stats,
  }

  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return <ProfileOverview userData={userData} />
      case "reviews":
        return <ProfileReviews userId={userData.id} />
      case "watchlist":
        return <ProfileWatchlist userId={userData.id} />
      case "favorites":
        return <ProfileFavorites userId={userData.id} />
      case "history":
        return <ProfileHistory userId={userData.id} />
      case "settings":
        return <ProfileSettings userData={userData} />
      default:
        return <ProfileOverview userData={userData} />
    }
  }

  return (
    <div className="min-h-screen bg-[#1A1A1A] pt-14 md:pt-16">
      <ProfileHeader
        userData={userData}
        profile={profile || undefined}
        onSave={updateProfile}
        onUploadAvatar={uploadAvatar}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
        <ProfileNavigation activeSection={activeSection} onSectionChange={setActiveSection} stats={userData.stats} />

        <div className="mt-6">{renderSection()}</div>
      </div>
    </div>
  )
}
