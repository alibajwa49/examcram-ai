-- ExamCram AI — delete burner sessions after one hour
-- Leaving the page deletes a burner session straight away. This is the safety
-- net for when that request never arrives (crash, lost connection, closed lid).
-- Practice questions, shared links and redlines go too, through ON DELETE CASCADE.

CREATE EXTENSION IF NOT EXISTS pg_cron;

CREATE INDEX IF NOT EXISTS idx_sessions_burner_created
  ON sessions(created_at) WHERE burner_mode;

-- Reusing the job name replaces the job, so this is safe to run again.
SELECT cron.schedule(
  'delete-expired-burner-sessions',
  '*/5 * * * *',
  $$DELETE FROM public.sessions
    WHERE burner_mode AND created_at < NOW() - INTERVAL '1 hour'$$
);
