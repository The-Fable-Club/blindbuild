-- Sponsor prizes (CodeCrafters VIP) go to every member of a winning team by
-- GitHub username, so the submission form collects them.
alter table blindbuild.submissions add column if not exists github_usernames text not null default '';
