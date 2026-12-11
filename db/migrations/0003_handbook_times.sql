-- Match the participant guide: submissions close at 3:30 PM IST.
alter table blindbuild.state alter column submit_deadline set default '2026-12-16 15:30:00+05:30';
update blindbuild.state set submit_deadline = '2026-12-16 15:30:00+05:30'
 where submit_deadline = '2026-12-16 15:15:00+05:30';
