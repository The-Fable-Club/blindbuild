-- The 6-hour build clock. Organisers start it from /admin; starting it also
-- sets the submission deadline to start + 6 hours.
alter table blindbuild.state add column if not exists build_started_at timestamptz;
-- Online tracking was dropped (not worth the writes on every poll).
alter table blindbuild.teams drop column if exists last_seen_at;
