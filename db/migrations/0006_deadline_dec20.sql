-- Event moved to Sunday, 20 December 2026 (submissions still close at 3:30 PM IST).
-- Only moves the deadline if it is still the old default, so a deadline an
-- organiser already changed is left alone.
alter table blindbuild.state alter column submit_deadline set default '2026-12-20 15:30:00+05:30';
update blindbuild.state
   set submit_deadline = '2026-12-20 15:30:00+05:30', updated_at = now()
 where submit_deadline = '2026-12-16 15:30:00+05:30';
