-- ============================================================================
-- SIDDU PLATFORM - ROW LEVEL SECURITY (RLS) POLICIES PART 2
-- Talent Hub, Awards, and Admin Policies
-- ============================================================================
-- Created: January 8, 2025
-- Database: PostgreSQL 15+ (Supabase)
-- ============================================================================

-- ============================================================================
-- 4. TALENT HUB DOMAIN POLICIES
-- ============================================================================

-- Skills: Public read, admin write
CREATE POLICY "Skills are viewable by everyone"
  ON public.skills FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage skills"
  ON public.skills FOR ALL
  USING (is_admin());

-- Talent Profiles: Public read verified, users manage own
CREATE POLICY "Verified talent profiles are viewable by everyone"
  ON public.talent_profiles FOR SELECT
  USING (is_verified = true OR auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own talent profile"
  ON public.talent_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own talent profile"
  ON public.talent_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own talent profile"
  ON public.talent_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- Talent Skills: Inherit from talent profile
CREATE POLICY "Talent skills viewable if profile is viewable"
  ON public.talent_skills FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.talent_profiles
      WHERE id = talent_profile_id
        AND (is_verified = true OR user_id = auth.uid() OR is_admin())
    )
  );

CREATE POLICY "Users can manage own talent skills"
  ON public.talent_skills FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.talent_profiles
      WHERE id = talent_profile_id AND user_id = auth.uid()
    )
  );

-- Portfolio Items: Inherit from talent profile
CREATE POLICY "Portfolio items viewable if profile is viewable"
  ON public.portfolio_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.talent_profiles
      WHERE id = talent_profile_id
        AND (is_verified = true OR user_id = auth.uid() OR is_admin())
    )
  );

CREATE POLICY "Users can manage own portfolio items"
  ON public.portfolio_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.talent_profiles
      WHERE id = talent_profile_id AND user_id = auth.uid()
    )
  );

-- Casting Calls: Public read open calls, users manage own
CREATE POLICY "Open casting calls are viewable by everyone"
  ON public.casting_calls FOR SELECT
  USING (status IN ('open', 'closed', 'filled') OR auth.uid() = created_by_user_id OR is_admin());

CREATE POLICY "Users can insert own casting calls"
  ON public.casting_calls FOR INSERT
  WITH CHECK (auth.uid() = created_by_user_id);

CREATE POLICY "Users can update own casting calls"
  ON public.casting_calls FOR UPDATE
  USING (auth.uid() = created_by_user_id);

CREATE POLICY "Users can delete own casting calls"
  ON public.casting_calls FOR DELETE
  USING (auth.uid() = created_by_user_id OR is_admin());

-- Applications: Casting director and applicant can view
CREATE POLICY "Applications viewable by casting director and applicant"
  ON public.applications FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.casting_calls
      WHERE id = casting_call_id AND created_by_user_id = auth.uid()
    ) OR
    is_admin()
  );

CREATE POLICY "Users can insert own applications"
  ON public.applications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications"
  ON public.applications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Casting directors can update applications for their calls"
  ON public.applications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.casting_calls
      WHERE id = casting_call_id AND created_by_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own applications"
  ON public.applications FOR DELETE
  USING (auth.uid() = user_id);

-- Talent Reviews: Public read verified, reviewers manage own
CREATE POLICY "Verified talent reviews are viewable by everyone"
  ON public.talent_reviews FOR SELECT
  USING (is_verified = true OR auth.uid() = reviewer_user_id OR is_admin());

CREATE POLICY "Users can insert own talent reviews"
  ON public.talent_reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_user_id);

CREATE POLICY "Users can update own talent reviews"
  ON public.talent_reviews FOR UPDATE
  USING (auth.uid() = reviewer_user_id);

CREATE POLICY "Users can delete own talent reviews"
  ON public.talent_reviews FOR DELETE
  USING (auth.uid() = reviewer_user_id OR is_admin());

-- ============================================================================
-- 5. AWARDS DOMAIN POLICIES
-- ============================================================================

-- Awards: Public read, admin write
CREATE POLICY "Awards are viewable by everyone"
  ON public.awards FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage awards"
  ON public.awards FOR ALL
  USING (is_admin());

-- Award Categories: Public read, admin write
CREATE POLICY "Award categories are viewable by everyone"
  ON public.award_categories FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage award categories"
  ON public.award_categories FOR ALL
  USING (is_admin());

-- Nominations: Public read, admin write
CREATE POLICY "Nominations are viewable by everyone"
  ON public.nominations FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage nominations"
  ON public.nominations FOR ALL
  USING (is_admin());

-- Predictions: Users can manage their own
CREATE POLICY "Predictions are viewable by everyone"
  ON public.predictions FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own predictions"
  ON public.predictions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own predictions"
  ON public.predictions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own predictions"
  ON public.predictions FOR DELETE
  USING (auth.uid() = user_id);

-- Prediction Scores: Public read, system write
CREATE POLICY "Prediction scores are viewable by everyone"
  ON public.prediction_scores FOR SELECT
  USING (true);

CREATE POLICY "System can manage prediction scores"
  ON public.prediction_scores FOR ALL
  USING (is_admin());

-- ============================================================================
-- 6. ADMIN & SYSTEM DOMAIN POLICIES
-- ============================================================================

-- Admin Logs: Admin only
CREATE POLICY "Admins can view admin logs"
  ON public.admin_logs FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert admin logs"
  ON public.admin_logs FOR INSERT
  WITH CHECK (is_admin());

-- Moderation Queue: Admin only
CREATE POLICY "Admins can view moderation queue"
  ON public.moderation_queue FOR SELECT
  USING (is_admin());

CREATE POLICY "Users can report content"
  ON public.moderation_queue FOR INSERT
  WITH CHECK (auth.uid() = reported_by_user_id);

CREATE POLICY "Admins can manage moderation queue"
  ON public.moderation_queue FOR UPDATE
  USING (is_admin());

CREATE POLICY "Admins can delete from moderation queue"
  ON public.moderation_queue FOR DELETE
  USING (is_admin());

-- System Settings: Public read if public, admin write
CREATE POLICY "Public system settings are viewable by everyone"
  ON public.system_settings FOR SELECT
  USING (is_public = true OR is_admin());

CREATE POLICY "Admins can manage system settings"
  ON public.system_settings FOR ALL
  USING (is_admin());

-- Feature Flags: Public read, admin write
CREATE POLICY "Feature flags are viewable by everyone"
  ON public.feature_flags FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage feature flags"
  ON public.feature_flags FOR ALL
  USING (is_admin());

-- Analytics Events: Users can insert their own, admins can view all
CREATE POLICY "Users can insert own analytics events"
  ON public.analytics_events FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view analytics events"
  ON public.analytics_events FOR SELECT
  USING (is_admin());

-- API Keys: Users can manage their own
CREATE POLICY "Users can view own API keys"
  ON public.api_keys FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can insert own API keys"
  ON public.api_keys FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own API keys"
  ON public.api_keys FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own API keys"
  ON public.api_keys FOR DELETE
  USING (auth.uid() = user_id);

-- Scheduled Tasks: Admin only
CREATE POLICY "Admins can view scheduled tasks"
  ON public.scheduled_tasks FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can manage scheduled tasks"
  ON public.scheduled_tasks FOR ALL
  USING (is_admin());

-- Import Jobs: Users can view own, admins can view all
CREATE POLICY "Users can view own import jobs"
  ON public.import_jobs FOR SELECT
  USING (auth.uid() = created_by_user_id OR is_admin());

CREATE POLICY "Users can insert own import jobs"
  ON public.import_jobs FOR INSERT
  WITH CHECK (auth.uid() = created_by_user_id);

CREATE POLICY "Admins can manage import jobs"
  ON public.import_jobs FOR ALL
  USING (is_admin());

-- ============================================================================
-- STORAGE BUCKET POLICIES
-- ============================================================================

-- Note: These are applied in Supabase Dashboard Storage section
-- or via SQL for storage.objects table

-- Avatars bucket
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatars"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update own avatars"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own avatars"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Movie posters bucket
CREATE POLICY "Movie posters are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'movie-posters');

CREATE POLICY "Admins can upload movie posters"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'movie-posters' AND is_admin());

CREATE POLICY "Admins can update movie posters"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'movie-posters' AND is_admin());

CREATE POLICY "Admins can delete movie posters"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'movie-posters' AND is_admin());

-- Movie backdrops bucket
CREATE POLICY "Movie backdrops are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'movie-backdrops');

CREATE POLICY "Admins can upload movie backdrops"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'movie-backdrops' AND is_admin());

CREATE POLICY "Admins can update movie backdrops"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'movie-backdrops' AND is_admin());

CREATE POLICY "Admins can delete movie backdrops"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'movie-backdrops' AND is_admin());

-- Portfolio bucket
CREATE POLICY "Portfolio items are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio');

CREATE POLICY "Authenticated users can upload portfolio items"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update own portfolio items"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own portfolio items"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Pulse media bucket
CREATE POLICY "Pulse media is publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'pulse-media');

CREATE POLICY "Authenticated users can upload pulse media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'pulse-media' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update own pulse media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'pulse-media' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own pulse media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'pulse-media' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================================
-- END OF RLS POLICIES
-- ============================================================================
-- All Row Level Security policies have been applied
-- Database is now secure and ready for use
-- ============================================================================

