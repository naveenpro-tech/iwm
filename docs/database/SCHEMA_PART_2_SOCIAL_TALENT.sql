-- ============================================================================
-- SIDDU PLATFORM - DATABASE SCHEMA PART 2
-- Social (Pulse) and Talent Hub Domains
-- ============================================================================
-- Created: January 8, 2025
-- Database: PostgreSQL 15+ (Supabase)
-- ============================================================================

-- ============================================================================
-- 3. SOCIAL DOMAIN (PULSE)
-- ============================================================================

-- 3.1 Pulses (Social Posts)
CREATE TABLE public.pulses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  media_urls TEXT[], -- Array of image/video URLs
  pulse_type VARCHAR(50) DEFAULT 'general', -- 'general', 'review', 'recommendation', 'question'
  related_movie_id UUID REFERENCES public.movies(id) ON DELETE SET NULL,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT FALSE,
  status VARCHAR(20) DEFAULT 'published', -- 'draft', 'published', 'flagged', 'removed'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pulses_user_id ON public.pulses(user_id);
CREATE INDEX idx_pulses_created_at ON public.pulses(created_at DESC);
CREATE INDEX idx_pulses_related_movie_id ON public.pulses(related_movie_id);

-- 3.2 Pulse Likes
CREATE TABLE public.pulse_likes (
  pulse_id UUID NOT NULL REFERENCES public.pulses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (pulse_id, user_id)
);

CREATE INDEX idx_pulse_likes_pulse_id ON public.pulse_likes(pulse_id);
CREATE INDEX idx_pulse_likes_user_id ON public.pulse_likes(user_id);

-- 3.3 Pulse Comments
CREATE TABLE public.pulse_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pulse_id UUID NOT NULL REFERENCES public.pulses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES public.pulse_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pulse_comments_pulse_id ON public.pulse_comments(pulse_id);
CREATE INDEX idx_pulse_comments_user_id ON public.pulse_comments(user_id);
CREATE INDEX idx_pulse_comments_parent_id ON public.pulse_comments(parent_comment_id);

-- 3.4 Comment Likes
CREATE TABLE public.comment_likes (
  comment_id UUID NOT NULL REFERENCES public.pulse_comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (comment_id, user_id)
);

-- 3.5 User Follows
CREATE TABLE public.user_follows (
  follower_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE INDEX idx_user_follows_follower_id ON public.user_follows(follower_id);
CREATE INDEX idx_user_follows_following_id ON public.user_follows(following_id);

-- 3.6 Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.users(id) ON DELETE CASCADE, -- Who triggered the notification
  notification_type VARCHAR(50) NOT NULL, -- 'like', 'comment', 'follow', 'mention', etc.
  entity_type VARCHAR(50), -- 'pulse', 'review', 'comment', etc.
  entity_id UUID,
  content TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- ============================================================================
-- 4. TALENT HUB DOMAIN
-- ============================================================================

-- 4.1 Skills
CREATE TABLE public.skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(50), -- 'acting', 'technical', 'creative', etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4.2 Talent Profiles
CREATE TABLE public.talent_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  stage_name VARCHAR(255),
  headline VARCHAR(255),
  bio TEXT,
  experience_level VARCHAR(50), -- 'beginner', 'intermediate', 'professional', 'expert'
  height INTEGER, -- in cm
  weight INTEGER, -- in kg
  eye_color VARCHAR(50),
  hair_color VARCHAR(50),
  languages TEXT[], -- Array of languages
  location VARCHAR(255),
  willing_to_relocate BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
  portfolio_url TEXT,
  reel_url TEXT,
  imdb_url TEXT,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX idx_talent_profiles_user_id ON public.talent_profiles(user_id);
CREATE INDEX idx_talent_profiles_is_verified ON public.talent_profiles(is_verified);

-- 4.3 Talent Skills (Many-to-Many)
CREATE TABLE public.talent_skills (
  talent_profile_id UUID NOT NULL REFERENCES public.talent_profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  proficiency_level VARCHAR(50) DEFAULT 'intermediate', -- 'beginner', 'intermediate', 'advanced', 'expert'
  years_of_experience INTEGER,
  PRIMARY KEY (talent_profile_id, skill_id)
);

-- 4.4 Portfolio Items
CREATE TABLE public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  talent_profile_id UUID NOT NULL REFERENCES public.talent_profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  item_type VARCHAR(50), -- 'image', 'video', 'audio', 'document'
  media_url TEXT NOT NULL,
  thumbnail_url TEXT,
  position INTEGER,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_portfolio_items_talent_profile_id ON public.portfolio_items(talent_profile_id);

-- 4.5 Casting Calls
CREATE TABLE public.casting_calls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  project_name VARCHAR(255),
  project_type VARCHAR(50), -- 'film', 'tv', 'commercial', 'theater', 'web_series'
  role_type VARCHAR(50), -- 'lead', 'supporting', 'extra', 'voice'
  compensation_type VARCHAR(50), -- 'paid', 'unpaid', 'deferred', 'tbd'
  compensation_amount VARCHAR(100),
  location VARCHAR(255),
  is_remote BOOLEAN DEFAULT FALSE,
  shooting_start_date DATE,
  shooting_end_date DATE,
  application_deadline DATE,
  required_skills TEXT[], -- Array of skill names
  age_range_min INTEGER,
  age_range_max INTEGER,
  gender_requirement VARCHAR(50), -- 'any', 'male', 'female', 'non-binary'
  status VARCHAR(50) DEFAULT 'open', -- 'draft', 'open', 'closed', 'filled'
  views_count INTEGER DEFAULT 0,
  applications_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_casting_calls_created_by ON public.casting_calls(created_by_user_id);
CREATE INDEX idx_casting_calls_status ON public.casting_calls(status);
CREATE INDEX idx_casting_calls_created_at ON public.casting_calls(created_at DESC);

-- 4.6 Applications
CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  casting_call_id UUID NOT NULL REFERENCES public.casting_calls(id) ON DELETE CASCADE,
  talent_profile_id UUID NOT NULL REFERENCES public.talent_profiles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  cover_letter TEXT,
  resume_url TEXT,
  reel_url TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'
  notes TEXT, -- Internal notes from casting director
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(casting_call_id, talent_profile_id)
);

CREATE INDEX idx_applications_casting_call_id ON public.applications(casting_call_id);
CREATE INDEX idx_applications_talent_profile_id ON public.applications(talent_profile_id);
CREATE INDEX idx_applications_status ON public.applications(status);

-- 4.7 Talent Reviews (Reviews for talent by casting directors)
CREATE TABLE public.talent_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  talent_profile_id UUID NOT NULL REFERENCES public.talent_profiles(id) ON DELETE CASCADE,
  reviewer_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  casting_call_id UUID REFERENCES public.casting_calls(id) ON DELETE SET NULL,
  rating DECIMAL(2, 1) NOT NULL CHECK (rating >= 0 AND rating <= 5),
  review_text TEXT,
  is_verified BOOLEAN DEFAULT FALSE, -- Verified if they actually worked together
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_talent_reviews_talent_profile_id ON public.talent_reviews(talent_profile_id);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT (Part 2)
-- ============================================================================

CREATE TRIGGER update_pulses_updated_at BEFORE UPDATE ON public.pulses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pulse_comments_updated_at BEFORE UPDATE ON public.pulse_comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_talent_profiles_updated_at BEFORE UPDATE ON public.talent_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_portfolio_items_updated_at BEFORE UPDATE ON public.portfolio_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_casting_calls_updated_at BEFORE UPDATE ON public.casting_calls
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_talent_reviews_updated_at BEFORE UPDATE ON public.talent_reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FUNCTIONS FOR COUNTER UPDATES
-- ============================================================================

-- Update pulse likes count
CREATE OR REPLACE FUNCTION update_pulse_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.pulses SET likes_count = likes_count + 1 WHERE id = NEW.pulse_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.pulses SET likes_count = likes_count - 1 WHERE id = OLD.pulse_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pulse_likes_count_trigger
AFTER INSERT OR DELETE ON public.pulse_likes
FOR EACH ROW EXECUTE FUNCTION update_pulse_likes_count();

-- Update pulse comments count
CREATE OR REPLACE FUNCTION update_pulse_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.pulses SET comments_count = comments_count + 1 WHERE id = NEW.pulse_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.pulses SET comments_count = comments_count - 1 WHERE id = OLD.pulse_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pulse_comments_count_trigger
AFTER INSERT OR DELETE ON public.pulse_comments
FOR EACH ROW EXECUTE FUNCTION update_pulse_comments_count();

-- Update casting call applications count
CREATE OR REPLACE FUNCTION update_casting_call_applications_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.casting_calls SET applications_count = applications_count + 1 WHERE id = NEW.casting_call_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.casting_calls SET applications_count = applications_count - 1 WHERE id = OLD.casting_call_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER casting_call_applications_count_trigger
AFTER INSERT OR DELETE ON public.applications
FOR EACH ROW EXECUTE FUNCTION update_casting_call_applications_count();

-- ============================================================================
-- END OF PART 2
-- ============================================================================
-- Next: Run SCHEMA_PART_3_AWARDS_ADMIN.sql
-- ============================================================================

