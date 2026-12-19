-- Two-round submissions: Round 1 locks at 12:30 PM IST, Round 2 stays open until 3:30 PM IST.
alter table blindbuild.state
  add column if not exists round1_deadline timestamptz not null default '2026-12-20 12:30:00+05:30';

alter table blindbuild.submissions
  alter column demo_url set default '',
  alter column note set default '',
  add column if not exists project_title text not null default '',
  add column if not exists r1_concept text not null default '',
  add column if not exists r1_novelty text not null default '',
  add column if not exists r1_challenge text not null default '',
  add column if not exists r1_submitted_at timestamptz,
  add column if not exists r1_updated_at timestamptz,
  add column if not exists r2_twist text not null default '',
  add column if not exists r2_data_format text not null default '',
  add column if not exists r2_tech text not null default '',
  add column if not exists r2_limits text not null default '',
  add column if not exists r2_submitted_at timestamptz,
  add column if not exists r2_updated_at timestamptz;
