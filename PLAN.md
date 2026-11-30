# Project plan

Work on one step at a time, in order. New ideas go in [Later](#later).

**Current step: data cache with React Query**

- The code is merged into `main`, and Supabase's migration history lists all five migrations.
- Neither file in `supabase/tests/` has been run.

## Status on 2026-11-29

Checked in the code and the database; the app wasn't run.

| Area | Status |
|---|---|
| Design system and shared components | Done |
| Screens 02–05, 09, 11, 14–18 | UI built, mostly on sample data |
| Screens 01, 06–08, 10, 19–25 | Not started |
| Tickets tab and admin Events tab | Placeholders |
| Supabase | Sign up, sign in, sign out |
| Database | One table, `profiles` |
| Admin access | Open to any signed-in user through a temporary button on Profile |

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

### [ ] 2. Roles and admin access (14, 18)

- [x] Decide: who is the first admin, and who can grant admin rights
  - The first admin is the student branch's Vice Chair Technical Activities
  - They then grant admin access to each subunit's Vice Chair Technical Activities
  - Assumed, to confirm: one admin per subunit, one role per person, only the branch admin gives or removes access, and a subunit admin manages only their subunit
- [x] Store roles per subunit, enforced by row level security
- [ ] Run `supabase/tests/admin_roles.sql` (not run yet)
- [ ] Try giving and removing access with a second account
- [x] Make one account the first admin
- [x] Guard the admin routes; "Open admin side" now shows only to admins
- [x] Connect Team and admin access (the branch admin sees the admin list)

**Done when:** a normal member can't open or change anything in admin.

### [ ] 3. Events (04, 05, 15, admin Events tab)

- [x] Migration written: events and access rules
- [x] Apply the migration
- [x] Record it in the migration history
- [ ] Run `supabase/tests/events_and_open_calls.sql`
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

### [ ] Next: data cache with React Query (before step 5)

On branch `feature/react-query`.

- [x] Home live updates: code merged and migration applied
- [x] Ended events leave Home, and the database refuses registration for them
- [x] Check that a new event appears on another simulator's Home without a relaunch
- [x] Add TanStack Query with one shared cache, cleared on sign out
- [x] Replace `useAsyncData`, `useAction` and the other custom loading hooks
- [x] Load one event or call by its id instead of fetching all of them
- [x] Live updates mark cached data as out of date
- [x] Refetch when the app returns to the foreground
- [ ] Check in the Simulator: open calls and applications, publishing, and switching accounts
- [ ] Decide with step 5: save data on the phone so tickets show offline

**Done when:** moving between screens shows data at once, and changes still appear without restarting the app.

### [ ] 5. Attendance (19, 20)

Needs a physical phone to test the camera.

- [ ] Ticket scanner with check-in and check-out
- [ ] Live attendance list

**Done when:** scanning a ticket on a real phone records attendance.

### [ ] 6. Points (09, 16, 17)

Rules are in `DESIGN.md`, section 10.

- [ ] Points from attendance scans
- [ ] Manual contribution points
- [ ] Audit log and activity history

**Done when:** every point shows where it came from.

### [ ] 7. TSYP ranking (10)

- [ ] Ranking with tie-breakers
- [ ] Setting to show or hide your name

**Done when:** the order matches the rules in `DESIGN.md`.

### [ ] 8. Open calls (21–25)

- [x] Admins publish a call with positions (tried); closing is untried
- [x] Members apply to several positions (tried); withdrawing is untried
- [x] Admins accept or decline (tried); shortlisting and the seat limit are untried

**Done when:** one application goes from submitted to accepted.

### [ ] 9. Notifications and welcome (01, 08)

- [ ] Welcome screen
- [ ] Notifications list

**Done when:** both work, with real notifications.

### [ ] 10. Release

- [ ] Complete "Before submitting the app for review" in `CLAUDE.md`
- [ ] Test on Android
- [ ] Build and submit to both stores

**Done when:** both submissions are sent.

## Needed from you

- Step 2: try giving and removing access, and confirm the assumed rules.
- Any new screen: the design canvas link.
- Step 5: a physical phone.

## Later

- Home still greets a sample name and shows a sample notification count.
- Profile: "+ Edit", "Notification preferences" and "Download my attendance data" do nothing, and "Show my name in rankings" isn't saved.
