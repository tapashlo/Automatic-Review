-- ZIPPY - Google Review Auto-Response System
-- Supabase Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE review_status AS ENUM ('pending', 'approved', 'rejected', 'auto_approved');
CREATE TYPE user_role AS ENUM ('admin', 'business_owner', 'staff');
CREATE TYPE response_tone AS ENUM ('professional', 'friendly', 'apologetic', 'enthusiastic', 'brief');

-- ============================================
-- 1. PROFILES TABLE (extends Supabase auth.users)
-- ============================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role user_role DEFAULT 'business_owner',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ============================================
-- 2. BUSINESSES TABLE
-- ============================================
CREATE TABLE businesses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  business_type TEXT DEFAULT 'laundromat',
  google_place_id TEXT UNIQUE NOT NULL,
  google_api_key TEXT, -- Encrypted in app layer
  brand_voice TEXT, -- Custom instructions for AI responses

  -- Tone Settings (Grammarly-style)
  tone_formality INTEGER DEFAULT 5, -- 1-10 scale (1=casual, 10=formal)
  tone_enthusiasm INTEGER DEFAULT 5, -- 1-10 scale (1=reserved, 10=enthusiastic)
  tone_empathy INTEGER DEFAULT 7, -- 1-10 scale (1=direct, 10=empathetic)
  tone_length INTEGER DEFAULT 5, -- 1-10 scale (1=brief, 10=detailed)

  auto_approve_5_star BOOLEAN DEFAULT false,
  auto_approve_4_star BOOLEAN DEFAULT false,
  polling_interval_minutes INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for businesses
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own businesses"
  ON businesses FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert own businesses"
  ON businesses FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own businesses"
  ON businesses FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete own businesses"
  ON businesses FOR DELETE
  USING (auth.uid() = owner_id);

-- ============================================
-- 3. REVIEWS TABLE
-- ============================================
CREATE TABLE reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  google_review_id TEXT UNIQUE NOT NULL,
  reviewer_name TEXT NOT NULL,
  reviewer_photo_url TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  review_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status review_status DEFAULT 'pending',
  selected_response_id UUID, -- Links to review_responses
  response_posted BOOLEAN DEFAULT false,
  response_posted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_reviews_business_id ON reviews(business_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- RLS Policies for reviews
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view reviews for their businesses"
  ON reviews FOR SELECT
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update reviews for their businesses"
  ON reviews FOR UPDATE
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- ============================================
-- 4. REVIEW_RESPONSES TABLE
-- ============================================
CREATE TABLE review_responses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  generated_response TEXT NOT NULL,
  tone response_tone NOT NULL,
  is_selected BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_review_responses_review_id ON review_responses(review_id);

-- RLS Policies
ALTER TABLE review_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view responses for their business reviews"
  ON review_responses FOR SELECT
  USING (
    review_id IN (
      SELECT r.id FROM reviews r
      JOIN businesses b ON r.business_id = b.id
      WHERE b.owner_id = auth.uid()
    )
  );

-- ============================================
-- 5. API_LOGS TABLE (for monitoring and debugging)
-- ============================================
CREATE TABLE api_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  api_type TEXT NOT NULL, -- 'google_places', 'openai', 'google_post_response'
  status TEXT NOT NULL, -- 'success', 'error'
  request_data JSONB,
  response_data JSONB,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for recent logs
CREATE INDEX idx_api_logs_created_at ON api_logs(created_at DESC);
CREATE INDEX idx_api_logs_business_id ON api_logs(business_id);

-- ============================================
-- 6. NOTIFICATIONS TABLE (for user alerts)
-- ============================================
CREATE TABLE notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'new_review', 'auto_approved', 'response_posted'
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Note: This will only work after you create a user via Supabase Auth
-- Replace 'your-user-id' with an actual user ID from auth.users

/*
-- Insert sample business
INSERT INTO businesses (owner_id, name, business_type, google_place_id, tone_formality, tone_enthusiasm, tone_empathy, tone_length)
VALUES (
  'your-user-id',
  'Sparkle Laundromat',
  'laundromat',
  'ChIJSamplePlaceID123',
  5, 7, 8, 5
);

-- Insert sample review
INSERT INTO reviews (business_id, google_review_id, reviewer_name, rating, review_text, review_date)
VALUES (
  (SELECT id FROM businesses LIMIT 1),
  'sample_review_001',
  'John Doe',
  5,
  'Amazing service! Super clean machines and friendly staff!',
  NOW()
);
*/

-- ============================================
-- SCHEMA COMPLETE
-- ============================================
-- To use this schema:
-- 1. Copy this entire file
-- 2. Go to your Supabase project
-- 3. Navigate to SQL Editor
-- 4. Paste and execute this script
-- 5. Verify all tables are created under "Table Editor"
