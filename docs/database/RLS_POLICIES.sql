-- ============================================================================
-- SIDDU PLATFORM - ROW LEVEL SECURITY (RLS) POLICIES
-- Security policies for all tables
-- ============================================================================
-- Created: January 8, 2025
-- Database: PostgreSQL 15+ (Supabase)
-- ============================================================================

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cast_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crew_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulse_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulse_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.casting_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.award_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nominations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prediction_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND is_admin = TRUE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 1. USERS & AUTHENTICATION POLICIES
-- ============================================================================

-- Users: Everyone can read, users can update their own profile
CREATE POLICY "Users are viewable by everyone"
  ON public.users FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- User Preferences: Users can manage their own
CREATE POLICY "Users can view own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- User Activity: Users can view their own, admins can view all
CREATE POLICY "Users can view own activity"
  ON public.user_activity FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own activity"
  ON public.user_activity FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 2. MOVIES DOMAIN POLICIES
-- ============================================================================

-- People: Public read, admin write
CREATE POLICY "People are viewable by everyone"
  ON public.people FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert people"
  ON public.people FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update people"
  ON public.people FOR UPDATE
  USING (is_admin());

-- Genres: Public read, admin write
CREATE POLICY "Genres are viewable by everyone"
  ON public.genres FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage genres"
  ON public.genres FOR ALL
  USING (is_admin());

-- Movies: Public read, admin write
CREATE POLICY "Movies are viewable by everyone"
  ON public.movies FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert movies"
  ON public.movies FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update movies"
  ON public.movies FOR UPDATE
  USING (is_admin());

CREATE POLICY "Admins can delete movies"
  ON public.movies FOR DELETE
  USING (is_admin());

-- Movie Genres: Public read, admin write
CREATE POLICY "Movie genres are viewable by everyone"
  ON public.movie_genres FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage movie genres"
  ON public.movie_genres FOR ALL
  USING (is_admin());

-- Cast/Crew: Public read, admin write
CREATE POLICY "Cast members are viewable by everyone"
  ON public.cast_members FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage cast members"
  ON public.cast_members FOR ALL
  USING (is_admin());

CREATE POLICY "Crew members are viewable by everyone"
  ON public.crew_members FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage crew members"
  ON public.crew_members FOR ALL
  USING (is_admin());

-- Movie Ratings: Users can manage their own
CREATE POLICY "Ratings are viewable by everyone"
  ON public.movie_ratings FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own ratings"
  ON public.movie_ratings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ratings"
  ON public.movie_ratings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own ratings"
  ON public.movie_ratings FOR DELETE
  USING (auth.uid() = user_id);

-- Movie Reviews: Public read published, users manage own
CREATE POLICY "Published reviews are viewable by everyone"
  ON public.movie_reviews FOR SELECT
  USING (status = 'published' OR auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own reviews"
  ON public.movie_reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON public.movie_reviews FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON public.movie_reviews FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- Review Likes: Users can manage their own
CREATE POLICY "Review likes are viewable by everyone"
  ON public.review_likes FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own review likes"
  ON public.review_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own review likes"
  ON public.review_likes FOR DELETE
  USING (auth.uid() = user_id);

-- Watchlist: Users can manage their own
CREATE POLICY "Users can view own watchlist"
  ON public.watchlist FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert to own watchlist"
  ON public.watchlist FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own watchlist"
  ON public.watchlist FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete from own watchlist"
  ON public.watchlist FOR DELETE
  USING (auth.uid() = user_id);

-- Favorites: Users can manage their own
CREATE POLICY "Users can view own favorites"
  ON public.favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert to own favorites"
  ON public.favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from own favorites"
  ON public.favorites FOR DELETE
  USING (auth.uid() = user_id);

-- Collections: Public read if public, users manage own
CREATE POLICY "Public collections are viewable by everyone"
  ON public.collections FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can insert own collections"
  ON public.collections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own collections"
  ON public.collections FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own collections"
  ON public.collections FOR DELETE
  USING (auth.uid() = user_id);

-- Collection Movies: Inherit from collection
CREATE POLICY "Collection movies viewable if collection is viewable"
  ON public.collection_movies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.collections
      WHERE id = collection_id
        AND (is_public = true OR user_id = auth.uid())
    )
  );

CREATE POLICY "Users can manage own collection movies"
  ON public.collection_movies FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.collections
      WHERE id = collection_id AND user_id = auth.uid()
    )
  );

-- ============================================================================
-- 3. SOCIAL DOMAIN (PULSE) POLICIES
-- ============================================================================

-- Pulses: Public read published, users manage own
CREATE POLICY "Published pulses are viewable by everyone"
  ON public.pulses FOR SELECT
  USING (status = 'published' OR auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own pulses"
  ON public.pulses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pulses"
  ON public.pulses FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own pulses"
  ON public.pulses FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- Pulse Likes: Users can manage their own
CREATE POLICY "Pulse likes are viewable by everyone"
  ON public.pulse_likes FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own pulse likes"
  ON public.pulse_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own pulse likes"
  ON public.pulse_likes FOR DELETE
  USING (auth.uid() = user_id);

-- Pulse Comments: Public read, users manage own
CREATE POLICY "Pulse comments are viewable by everyone"
  ON public.pulse_comments FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own comments"
  ON public.pulse_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON public.pulse_comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON public.pulse_comments FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- Comment Likes: Users can manage their own
CREATE POLICY "Comment likes are viewable by everyone"
  ON public.comment_likes FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own comment likes"
  ON public.comment_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comment likes"
  ON public.comment_likes FOR DELETE
  USING (auth.uid() = user_id);

-- User Follows: Users can manage their own
CREATE POLICY "User follows are viewable by everyone"
  ON public.user_follows FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own follows"
  ON public.user_follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can delete own follows"
  ON public.user_follows FOR DELETE
  USING (auth.uid() = follower_id);

-- Notifications: Users can view and manage their own
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notifications"
  ON public.notifications FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- END OF RLS POLICIES PART 1
-- ============================================================================
-- Continue in RLS_POLICIES_PART_2.sql for Talent Hub, Awards, and Admin
-- ============================================================================

