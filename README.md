# Medbook Queue System

Laravel API + React frontend for managing a service queue, where who's served next is
worked out automatically rather than set by hand.

## How it decides who's next

Each person keeps the priority level they arrived with (Normal, Priority, or Emergency) - 
that never changes. Separately, the app works out a live priority based on how long
they've been waiting: Normal → Priority at 60 minutes, → Emergency at 90; Priority →
Emergency at 45. Emergency stays Emergency. It only ever climbs, never drops. The queue is
then sorted by that live priority, earliest arrival breaking ties, and creation order as
the final fallback if two people arrived at the same moment. Whoever's on top gets served
next -  this is recalculated live, not stored, and there's an automated test that checks it
against the brief's 11:15 AM example line for line.

## Running it

```bash
# Backend
cd medbook-backend && composer install && cp .env.example .env && php artisan key:generate
# set DB_DATABASE=medbook in .env, then:
php artisan migrate && php artisan db:seed --class=ScenarioSeeder && php artisan serve

# Frontend
cd medbook-frontend && npm install && npm run dev

# Tests (needs a separate `medbook_testing` MySQL database -  see phpunit.xml)
cd medbook-backend && php artisan test
```

## Why I built it this way

- **Live priority isn't saved, only calculated on demand** -  the starting priority has to
  stay untouched, so keeping the derived value separate avoids ever risking that.
- **The queue calculation takes "as of what time?" as an input**, instead of always
  assuming right now -  that's what makes exact-minute test cases possible.
- **React, not Angular** -  allowed by the brief, and I know it well enough to spend the
  week on the logic instead of learning a new framework.
- **Status changes are checked in code before they're saved**, not just hidden by which
  buttons show on screen.

## Edge cases I checked for

Exact-minute boundaries (59 vs. 60 minutes matters); someone sent back to Waiting after
being served keeps their original wait time, not a reset one; two people tied on priority
are broken by arrival time, then by creation order; people who aren't waiting don't appear
in the queue at all, and disallowed status changes are rejected with a clear message.

## Testing

Automated tests run against a real MySQL database and cover a timing threshold, a
tie-break, an excluded non-waiting customer, a rejected invalid transition, a rejected
double "being served," and the full scenario matching exactly. I also clicked through the
actual screen by hand -  add, start serving, mark done -  to confirm the UI behaves, not
just the API.

## Known gaps

No login (not required). The service field allows free text via "Other…" so it isn't
locked to a fixed list. Time handling is server-clock only -  no multi-timezone support.

## What I'd change for production

The "one person being served" rule currently relies on a lock inside the code path that
changes status -  correct, but it depends on every future change remembering to use it. I'd
move that guarantee into the database itself (a unique constraint or a dedicated single-row
table) so it can't be bypassed by a future oversight. I'd also want the screen to update on
its own instead of polling, and a proper audit trail of who changed what.

## Mobile experience

[Fill in honestly -  no experience mentioned so far. If none: I haven't built a mobile app
before; I'd start with React Native to reuse this React background, and expect the real
learning curve to be navigation and offline/reconnect behaviour rather than the UI itself.]

## AI use

Claude (Anthropic) -  used throughout for structuring the code, working through the
priority logic, writing and reviewing tests, and fixing a database setup issue early on. I
wrote, ran, and can explain everything submitted here.