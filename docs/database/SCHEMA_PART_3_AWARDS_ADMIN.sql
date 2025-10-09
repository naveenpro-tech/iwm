-- ============================================================================
-- SIDDU PLATFORM - DATABASE SCHEMA PART 3
-- Awards and Admin/System Domains
-- ============================================================================
-- Created: January 8, 2025
-- Database: PostgreSQL 15+ (Supabase)
-- ============================================================================

-- ============================================================================
-- 5. AWARDS DOMAIN
-- ============================================================================

-- 5.1 Awards (Award Ceremonies)
CREATE TABLE public.awards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  year INTEGER NOT NULL,
  ceremony_date DATE,
  location VARCHAR(255),
  logo_url TEXT,
  banner_url TEXT,
  status VARCHAR(50) DEFAULT 'upcoming', -- 'upcoming', 'ongoing', 'completed'
  is_major BOOLEAN DEFAULT FALSE, -- Oscars, Golden Globes, etc.
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_awards_year ON public.awards(year DESC);
CREATE INDEX idx_awards_status ON public.awards(status);

-- 5.2 Award Categories
CREATE TABLE public.award_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  award_id UUID NOT NULL REFERENCES public.awards(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_type VARCHAR(50), -- 'acting', 'directing', 'technical', 'writing', etc.
  display_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_award_categories_award_id ON public.award_categories(award_id);

-- 5.3 Nominations
CREATE TABLE public.nominations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  award_category_id UUID NOT NULL REFERENCES public.award_categories(id) ON DELETE CASCADE,
  movie_id UUID REFERENCES public.movies(id) ON DELETE SET NULL,
  person_id UUID REFERENCES public.people(id) ON DELETE SET NULL,
  nomination_text TEXT, -- For specific achievements
  is_winner BOOLEAN DEFAULT FALSE,
  announced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_nominations_award_category_id ON public.nominations(award_category_id);
CREATE INDEX idx_nominations_movie_id ON public.nominations(movie_id);
CREATE INDEX idx_nominations_person_id ON public.nominations(person_id);

-- 5.4 User Predictions
CREATE TABLE public.predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  award_category_id UUID NOT NULL REFERENCES public.award_categories(id) ON DELETE CASCADE,
  nomination_id UUID NOT NULL REFERENCES public.nominations(id) ON DELETE CASCADE,
  confidence_level VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, award_category_id)
);

CREATE INDEX idx_predictions_user_id ON public.predictions(user_id);
CREATE INDEX idx_predictions_award_category_id ON public.predictions(award_category_id);

-- 5.5 Prediction Leaderboard
CREATE TABLE public.prediction_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  award_id UUID NOT NULL REFERENCES public.awards(id) ON DELETE CASCADE,
  correct_predictions INTEGER DEFAULT 0,
  total_predictions INTEGER DEFAULT 0,
  score INTEGER DEFAULT 0,
  rank INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, award_id)
);

CREATE INDEX idx_prediction_scores_award_id ON public.prediction_scores(award_id);
CREATE INDEX idx_prediction_scores_score ON public.prediction_scores(score DESC);

-- ============================================================================
-- 6. ADMIN & SYSTEM DOMAIN
-- ============================================================================

-- 6.1 Admin Logs
CREATE TABLE public.admin_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action VARCHAR(100) NOT NULL, -- 'create', 'update', 'delete', 'approve', 'reject', etc.
  entity_type VARCHAR(50) NOT NULL, -- 'user', 'movie', 'pulse', 'casting_call', etc.
  entity_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_admin_user_id ON public.admin_logs(admin_user_id);
CREATE INDEX idx_admin_logs_created_at ON public.admin_logs(created_at DESC);
CREATE INDEX idx_admin_logs_entity_type ON public.admin_logs(entity_type);

-- 6.2 Moderation Queue
CREATE TABLE public.moderation_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type VARCHAR(50) NOT NULL, -- 'pulse', 'review', 'comment', 'profile', etc.
  entity_id UUID NOT NULL,
  reported_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reason VARCHAR(100), -- 'spam', 'inappropriate', 'harassment', etc.
  description TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'reviewing', 'approved', 'rejected', 'removed'
  reviewed_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  moderator_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_moderation_queue_status ON public.moderation_queue(status);
CREATE INDEX idx_moderation_queue_created_at ON public.moderation_queue(created_at DESC);

-- 6.3 System Settings
CREATE TABLE public.system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  updated_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.4 Feature Flags
CREATE TABLE public.feature_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  flag_name VARCHAR(100) UNIQUE NOT NULL,
  is_enabled BOOLEAN DEFAULT FALSE,
  description TEXT,
  rollout_percentage INTEGER DEFAULT 0 CHECK (rollout_percentage >= 0 AND rollout_percentage <= 100),
  target_user_ids UUID[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.5 Analytics Events
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  event_name VARCHAR(100) NOT NULL,
  event_category VARCHAR(50),
  event_data JSONB,
  session_id UUID,
  ip_address INET,
  user_agent TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX idx_analytics_events_event_name ON public.analytics_events(event_name);
CREATE INDEX idx_analytics_events_created_at ON public.analytics_events(created_at DESC);

-- 6.6 API Keys (for external integrations)
CREATE TABLE public.api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  key_name VARCHAR(100) NOT NULL,
  api_key VARCHAR(255) UNIQUE NOT NULL,
  permissions TEXT[], -- Array of allowed permissions
  is_active BOOLEAN DEFAULT TRUE,
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_api_keys_user_id ON public.api_keys(user_id);
CREATE INDEX idx_api_keys_api_key ON public.api_keys(api_key);

-- 6.7 Scheduled Tasks
CREATE TABLE public.scheduled_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_name VARCHAR(100) NOT NULL,
  task_type VARCHAR(50) NOT NULL, -- 'import', 'export', 'cleanup', 'notification', etc.
  schedule_cron VARCHAR(100), -- Cron expression
  next_run_at TIMESTAMPTZ,
  last_run_at TIMESTAMPTZ,
  last_run_status VARCHAR(50), -- 'success', 'failed', 'running'
  last_run_error TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  config JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_scheduled_tasks_next_run_at ON public.scheduled_tasks(next_run_at);

-- 6.8 Import Jobs (for bulk movie imports)
CREATE TABLE public.import_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  job_type VARCHAR(50) NOT NULL, -- 'tmdb_movie', 'tmdb_person', 'csv_import', etc.
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  total_items INTEGER DEFAULT 0,
  processed_items INTEGER DEFAULT 0,
  failed_items INTEGER DEFAULT 0,
  error_log TEXT,
  config JSONB,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_import_jobs_created_by ON public.import_jobs(created_by_user_id);
CREATE INDEX idx_import_jobs_status ON public.import_jobs(status);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT (Part 3)
-- ============================================================================

CREATE TRIGGER update_awards_updated_at BEFORE UPDATE ON public.awards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_predictions_updated_at BEFORE UPDATE ON public.predictions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prediction_scores_updated_at BEFORE UPDATE ON public.prediction_scores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON public.system_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feature_flags_updated_at BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_keys_updated_at BEFORE UPDATE ON public.api_keys
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scheduled_tasks_updated_at BEFORE UPDATE ON public.scheduled_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- UTILITY FUNCTIONS
-- ============================================================================

-- Function to get user's prediction accuracy
CREATE OR REPLACE FUNCTION get_user_prediction_accuracy(p_user_id UUID, p_award_id UUID)
RETURNS TABLE (
  total_predictions BIGINT,
  correct_predictions BIGINT,
  accuracy NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::BIGINT as total_predictions,
    COUNT(*) FILTER (WHERE n.is_winner = TRUE)::BIGINT as correct_predictions,
    CASE 
      WHEN COUNT(*) > 0 THEN 
        ROUND((COUNT(*) FILTER (WHERE n.is_winner = TRUE)::NUMERIC / COUNT(*)::NUMERIC) * 100, 2)
      ELSE 0
    END as accuracy
  FROM public.predictions p
  JOIN public.nominations n ON p.nomination_id = n.id
  JOIN public.award_categories ac ON p.award_category_id = ac.id
  WHERE p.user_id = p_user_id 
    AND ac.award_id = p_award_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get trending movies (based on recent activity)
CREATE OR REPLACE FUNCTION get_trending_movies(days_back INTEGER DEFAULT 7, limit_count INTEGER DEFAULT 10)
RETURNS TABLE (
  movie_id UUID,
  title VARCHAR,
  activity_score BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.id as movie_id,
    m.title,
    COUNT(*)::BIGINT as activity_score
  FROM public.movies m
  JOIN public.user_activity ua ON ua.entity_id = m.id
  WHERE ua.entity_type = 'movie'
    AND ua.created_at >= NOW() - (days_back || ' days')::INTERVAL
  GROUP BY m.id, m.title
  ORDER BY activity_score DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SEED DATA FOR GENRES
-- ============================================================================

INSERT INTO public.genres (name, slug, tmdb_id) VALUES
  ('Action', 'action', 28),
  ('Adventure', 'adventure', 12),
  ('Animation', 'animation', 16),
  ('Comedy', 'comedy', 35),
  ('Crime', 'crime', 80),
  ('Documentary', 'documentary', 99),
  ('Drama', 'drama', 18),
  ('Family', 'family', 10751),
  ('Fantasy', 'fantasy', 14),
  ('History', 'history', 36),
  ('Horror', 'horror', 27),
  ('Music', 'music', 10402),
  ('Mystery', 'mystery', 9648),
  ('Romance', 'romance', 10749),
  ('Science Fiction', 'science-fiction', 878),
  ('TV Movie', 'tv-movie', 10770),
  ('Thriller', 'thriller', 53),
  ('War', 'war', 10752),
  ('Western', 'western', 37)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- SEED DATA FOR SKILLS
-- ============================================================================

INSERT INTO public.skills (name, category) VALUES
  ('Acting', 'acting'),
  ('Voice Acting', 'acting'),
  ('Method Acting', 'acting'),
  ('Improvisation', 'acting'),
  ('Stage Combat', 'acting'),
  ('Dancing', 'performance'),
  ('Singing', 'performance'),
  ('Musical Instruments', 'performance'),
  ('Stunt Work', 'technical'),
  ('Martial Arts', 'technical'),
  ('Horse Riding', 'technical'),
  ('Swimming', 'technical'),
  ('Driving', 'technical'),
  ('Accents', 'language'),
  ('Multiple Languages', 'language'),
  ('Screenwriting', 'creative'),
  ('Directing', 'creative'),
  ('Cinematography', 'technical'),
  ('Editing', 'technical'),
  ('Sound Design', 'technical')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- END OF PART 3 - SCHEMA COMPLETE
-- ============================================================================
-- Next: Run RLS_POLICIES.sql for Row Level Security
-- ============================================================================

