# Project plan

Work on one step at a time, in order. New ideas go in [Later](#later).

**Current step: 10. Release** (step 5 still needs the airplane mode test; attendance points need a real event)

## Status on 2026-11-30

| Area | Status |
|---|---|
| Screens still to build | None |
| Real data | Profile, admin roles, events, registrations, tickets, open calls and applications, cached with React Query |
| Still sample data | None |
| Database | All migrations applied and recorded |
| Access rule tests | All files in `supabase/tests/` have passed |

Screen numbers refer to the table in `DESIGN.md`.

## How each step goes

1. **Decide:** answer the open questions about rules.
2. **Branch:** `feature/<name>`.
3. **Database:** write the migration and access rules; approve before applying.
4. **App:** replace sample data and build missing screens.
5. **Check:** `npm run typecheck`, `npm run lint`, iOS Simulator, then try it yourself.
6. **Ship:** commit, pull request, merge.

## Steps

Steps 1–6 make a usable first version. Steps 7–9 can wait if there is a deadline.

### [x] 1. Real profile (screen 11)

- [x] Compare the live `profiles` table with `supabase/migrations/`: they match
- [x] Record the migration as applied
- [x] Load the signed-in user's profile, with loading and error states
- [x] Replace the sample name and details
- [x] Hide the sections with no data yet: badges, certificates, applications and the verified IEEE label
- [x] Test with both existing accounts

**Done when:** two accounts each see their own name.

### [x] 2. Roles and admin access (14, 18)

- [x] Decide: who is the first admin, and who can grant admin rights
  - The first admin is the student branch's Vice Chair Technical Activities
  - They then grant admin access to each subunit's Vice Chair Technical Activities
  - Confirmed: one admin per subunit and one for the SB board, one role per person, only the branch admin gives or removes access, and a subunit admin manages only their subunit
- [x] Store roles per subunit, enforced by row level security
- [x] Run `supabase/tests/admin_roles.sql`: passed
- [x] Try giving and removing access with a second account
- [x] Make one account the first admin
- [x] Guard the admin routes; "Open admin side" now shows only to admins
- [x] Connect Team and admin access (the branch admin sees the admin list)

**Done when:** a normal member can't open or change anything in admin.

### [ ] 3. Events (04, 05, 15, admin Events tab)

- [x] Migration written: events and access rules
- [x] Apply the migration
- [x] Record it in the migration history
- [x] Run `supabase/tests/events_and_open_calls.sql`: passed
- [x] Admins publish events (tried); drafts, cancelling and deleting are untried
- [x] Home and event details read real events
- [x] Admin dashboard shows real events; the Events tab is untried
- [ ] Not built: editing an event, cover image, audience limits

**Done when:** an event you create appears on another account's Home.

### [ ] 4. Registration and tickets (06, 07, Tickets tab)

- [x] Registration and cancellation (tried); seat limit and waitlist are untried
- [x] Register sheet and Tickets tab with ticket codes
- [ ] Ticket with QR code and barcode (with scanning)

**Done when:** a member registers and gets a ticket.

### [x] Data cache with React Query

- [x] Home live updates: code merged and migration applied
- [x] Ended events leave Home, and the database refuses registration for them
- [x] Check that a new event appears on another simulator's Home without a relaunch
- [x] Add TanStack Query with one shared cache, cleared on sign out
- [x] Replace `useAsyncData`, `useAction` and the other custom loading hooks
- [x] Load one event or call by its id instead of fetching all of them
- [x] Live updates mark cached data as out of date
- [x] Refetch when the app returns to the foreground
- [x] Check in the Simulator: open calls and applications, publishing, and switching accounts

**Done when:** moving between screens shows data at once, and changes still appear without restarting the app.

### [ ] 5. Attendance (19, 20)

Needs a physical phone to test the camera.

- [x] Decide: tickets show without a connection
- [x] Save the member's own tickets on the phone, and remove them on sign out (removal on sign out untried)
- [x] Ticket screen with QR code (07); no barcode toggle
- [ ] Test on a physical phone in airplane mode, including opening the app from closed
- [x] Decide: scanning opens 30 minutes before the start and closes 30 minutes after the end; walk-ins and the waitlist are refused; a missing check-out stays "In room"
- [x] Ticket scanner with check-in and check-out (19): one real check-in and check-out recorded
- [x] Live attendance list (20): untried with real people; no CSV export
- [x] Apply `supabase/migrations/20261130140000_create_attendance.sql` and record it
- [x] Apply `supabase/migrations/20261130150000_limit_scan_window.sql` and record it
- [x] Run `supabase/tests/attendance.sql`: passed
- [x] Scan a real ticket (event "Scan test", 30 Nov): works

**Done when:** scanning a ticket on a real phone records attendance.

### [ ] 6. Points (09, 16, 17)

Rules are in `DESIGN.md`, section 10.

- [x] Decide (attendance): an event counts once its scanning closes; no check-out earns and costs nothing; events over several days are measured start to end; a no-show or a cancellation under 24 hours ahead costs 5; the waitlist is never penalised
- [x] Points from attendance scans and the activity screen (09): code written, untried with real data
- [x] Apply `supabase/migrations/20261130160000_attendance_points.sql`
- [x] Record it in the migration history
- [x] Run `supabase/tests/points.sql`: passed
- [x] Decide: admins add contribution points, never to themselves; once a day without an event; every admin sees the log and revokes only what their role covers
- [x] Manual contribution points (16): tried on 3 Dec (added, seen live by the member, revoked with a reason); no photo proof
- [x] Audit log with revoking (17): tried; no export
- [x] Apply `supabase/migrations/20261130170000_contribution_points.sql`
- [x] Record it in the migration history
- [x] Run `supabase/tests/contributions.sql`: passed
- [x] Decide (positions): semester 1 is August to December, semester 2 January to July; only the SB board admin gives them; one per member, per subunit, per semester
- [x] Position points per semester: tried (Committee member, CS, Aug–Dec 2026)
- [x] Apply `supabase/migrations/20261130180000_position_points.sql`
- [x] Record it in the migration history
- [x] Run `supabase/tests/positions.sql`: passed

**Done when:** every point shows where it came from.

### [ ] 7. TSYP ranking (10)

- [x] Decide: anyone with points above zero is ranked; no quota or freeze date yet; names are always shown, so the setting was removed
- [x] Ranking screen (10) with tie-breakers: tried with two ranked members; tie-breakers untried
- [x] Apply `supabase/migrations/20261130190000_ranking.sql`
- [x] Record it in the migration history
- [x] Run `supabase/tests/ranking.sql` and `supabase/tests/points.sql`: both passed

**Done when:** the order matches the rules in `DESIGN.md`.

### [x] 8. Open calls (21–25)

- [x] Admins publish a call with positions (tried); closing is untried
- [x] Members apply to several positions (tried); withdrawing is untried
- [x] Admins accept or decline (tried); shortlisting and the seat limit are untried

**Done when:** one application goes from submitted to accepted.

### [x] 9. Notifications and welcome (01, 08)

- [x] Welcome screen (01): without the design’s “verified badges” line, since badges don’t exist yet
- [x] Decide: new event (followed subunits, everyone for the SB board), cancellation, seat from the waitlist, application decision, points added or revoked; no push notifications
- [x] Notifications list (08) and bell: tried (points added and revoked arrive live, unread count, mark all read)
- [x] Apply `supabase/migrations/20261201100000_notifications.sql`
- [x] Record it in the migration history
- [x] Run `supabase/tests/notifications.sql`: passed

**Done when:** both work, with real notifications.

### [ ] 10. Release

- [x] Decide (account deletion): admins have their role removed first, so the SB board admin can't delete their account from the app; a seat at an upcoming event goes to the waitlist without a penalty
- [x] Delete account from Profile: code written; a real deletion is untried
- [x] Apply `supabase/migrations/20261203100000_delete_account.sql`
- [x] Record it in the migration history
- [x] Run `supabase/tests/delete_account.sql`: passed
- [ ] Complete "Before submitting the app for review" in `CLAUDE.md`
- [ ] Test on Android
- [ ] Build and submit to both stores

**Done when:** both submissions are sent.

## Needed from you

- Any new screen: the design canvas link.

## Later

- Push notifications, reminders, room changes and achievements.
- Profile: "+ Edit", "Notification preferences" and "Download my attendance data" do nothing.
- TSYP ranking: seat quota, freeze date and "Request a review".
