-- ExamCram AI — Initial Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users (synced from Clerk webhook)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'student', 'pro')),
  uploads_this_week INTEGER NOT NULL DEFAULT 0,
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_clerk_id ON users(clerk_id);

-- Upload sessions
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  filename TEXT NOT NULL,
  discipline TEXT,
  discipline_category TEXT,
  status TEXT NOT NULL DEFAULT 'uploading' CHECK (status IN ('uploading', 'classifying', 'processing', 'completed', 'failed')),
  content_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_content_hash ON sessions(content_hash);

-- AI results (cached by content_hash + section)
CREATE TABLE ai_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_hash TEXT NOT NULL,
  section TEXT NOT NULL,
  output_json JSONB NOT NULL,
  model_used TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(content_hash, section)
);

CREATE INDEX idx_ai_results_hash ON ai_results(content_hash);

-- Practice questions
CREATE TABLE practice_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  solution TEXT NOT NULL,
  difficulty INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  type TEXT NOT NULL DEFAULT 'general',
  source TEXT NOT NULL DEFAULT 'ai' CHECK (source IN ('ai', 'scraped')),
  source_url TEXT,
  likelihood TEXT NOT NULL DEFAULT 'likely' CHECK (likelihood IN ('very_likely', 'likely', 'possible')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_practice_session ON practice_questions(session_id);

-- Scrape cache
CREATE TABLE scrape_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  topic_hash TEXT UNIQUE NOT NULL,
  discipline TEXT NOT NULL,
  results_json JSONB NOT NULL,
  scraped_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_scrape_topic ON scrape_cache(topic_hash);
CREATE INDEX idx_scrape_expires ON scrape_cache(expires_at);

-- Subjects (grouped sessions)
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  discipline TEXT NOT NULL,
  session_ids UUID[] DEFAULT '{}',
  last_studied TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subjects_user ON subjects(user_id);

-- Function to increment upload count
CREATE OR REPLACE FUNCTION increment_upload_count(user_id_input UUID)
RETURNS INTEGER AS $$
DECLARE
  new_count INTEGER;
BEGIN
  UPDATE users
  SET uploads_this_week = uploads_this_week + 1
  WHERE id = user_id_input
  RETURNING uploads_this_week INTO new_count;
  RETURN new_count;
END;
$$ LANGUAGE plpgsql;

-- RLS Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE scrape_cache ENABLE ROW LEVEL SECURITY;
