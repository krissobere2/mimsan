# Mimsan Tecnology and Innovation — User Management + Fibonacci

## Tech stack & why

- Nodejs + Express, rendering EJS on the server. No frontend
  build step, no SPA. Whole point was to keep setup down to basically "npm
  install and go" for whoever is testing this.
  (note: my actual day to day stack is Laravel APIS + Nuxt, not Node.
  looked at that first, but it needs PHP + Composer + a Vite build on top,
  more stuff that could go wrong on someone else's machine. picked Node
  mainly because its easier to hand off, not because its what I normally use)
- `node:sqlite` (built into Node itself) instead of `better-sqlite3`. started
  with better-sqlite3 first actually, but it compiles a native binding and
  that blew up on my own machine because of a broken python install - exactly
  the kind of thing i was trying to avoid making someone else deal with.
  `node:sqlite` ships with node, nothing to compile, same sync api pretty
  much. it's still marked "experimental" in node's docs (stable-ish since
  22.5) but fine for a 3 hour app, see limitations below.
- `bcryptjs` instead of `bcrypt` - same reasoning, bcrypt also needs to
  compile native code. bcryptjs is pure js, a bit slower but that doesn't
  matter for 10 users.
- SQLite for storage - one file, no db server to install, plenty for 10
  staff. brief says storage choice doesnt matter as long as you can explain
  it, so - this is the explanation.
- `express-session`, default in-memory store. fine for one process / one
  instance. not fine for more than that, see limitations.

## Setup

### Option A - Run it on your own computer

You'll need something called "Node.js" installed first - it's just a free
program that lets your computer run apps like this one. If you're not sure
whether you already have it, don't worry, the steps below will make it
obvious.

1. Go to https://nodejs.org, click the button that downloads the "LTS"
   version (that's just the recommended, stable one), and install it like
   any normal program - open the file, click next/continue/agree a few
   times, done. It comes with everything needed, nothing else to download
   separately for this step.

2. Open a terminal. This is just a plain text window where you type
   commands instead of clicking on things.
   - Windows: click the Start menu, type "Command Prompt", open it.
   - Mac: press Cmd+Space, type "Terminal", open it.

3. In that window, navigate into the project folder. If you downloaded/
   unzipped it into your Downloads folder for example, you'd type:
   `cd Downloads/mimsan` and press Enter.

4. Now type each line below one at a time, pressing Enter after each and
   waiting for it to finish before typing the next:

   npm install
   (windows) copy .env.example .env
   (mac/linux) cp .env.example .env
   npm run seed
   npm start


5. Once you see a line that says "Server running at http://localhost:3000",
   open your normal web browser (Chrome, Edge, whatever) and go to that
   address: http://localhost:3000

That's it, you should land on the login page.

### Option B - Docker
(if you are using docker it will be much easier)
just run:

docker compose up --build

then http://localhost:3000 on browser

### test login

Email: admin@example.com
Password: password123

(seed script also drops in 15 more users so the list page actually has
something to paginate/search through. one of them is set to inactive on
purpose - so you can confirm an inactive account gets blocked at login even
with the right password)

## Assumptions

- password needs to be 8+ characters, checked server-side on add and edit
- email is the login id, has to be unique
- status is just `active` / `inactive` as a string. inactive = can't log in,
  checked explicitly after the password already matches - not just "email +
  password correct." this is basically the actual point of the case study:
  right now anyone with the spreadsheet link can edit it, so a disabled
  account here should actually be disabled, not just "disabled on paper"
- delete is a hard delete, no soft-delete / history. the case study mentions
  "no record of who changed what" and a hard delete doesn't really fix that -
  proper audit logging (who did what, when) would be the real next step, just
  wasn't happening in the time i had
- pagination is 10 per page
- search matches name or email, case-insensitive
- for first login i just seeded an admin account instead of building a
  register page - brief says that's fine
- fibonacci rows/cols capped at 50 each (2500 cells) - just a sanity limit so
  nobody requests a massive table, not a math limit
- used BigInt for the fibonacci values instead of regular numbers, because a
  normal JS number stops being exact around F(79), and 50x50 goes way past
  that. wanted the numbers to actually be correct at the edges of the allowed
  range, not just "close enough"
- pretty sure the example table printed in the brief itself is just garbled
  from a pdf export - the numbers don't line up right if you compare it to
  the sequence written a few lines above it in the same doc (0, 1, 1, 2, 3,
  5, 8, 13, 21...). double checked my output against the actual formula
  (F(n) = F(n-1) + F(n-2)) instead of trying to match that broken table
  exactly.

## Known limitations

- no CSRF protection
- no rate limiting on login attempts
- sessions are in-memory, so restarting the server logs everyone out. fine
  for 10 people on one server, not fine past that
- node:sqlite 
- no automated tests - tested everything by hand instead (list below), ran
  out of time budget for a real test suite

## what i actually tested

- login: correct password, wrong password, and an inactive account - all
  three show the exact same error message so you can't tell which one it was
  from the outside
- /users bounces you to /login if you're not logged in, and back after
- search by name, search by email
- pagination across all 16 seeded users (showing 1-10, then 11-16)
- add user - tried a duplicate email and a too-short password first (both
  get rejected properly), then a normal one that works
- edit user - left password blank (kept the old one, still logs in), then
  edited again with a new password (old one stops working after)
- delete with the confirm popup, user actually disappears from the list
- fibonacci - empty page with nothing filled in, the 4x5 example from the
  brief, and a couple invalid inputs (0, and something over 50)

## project structure

db/                  connection.js (opens the sqlite file + runs schema.sql),
                      schema.sql, seed.js
lib/                  fibonacci.js, pagination.js - plain functions, no
                      framework stuff
middleware/           requireAuth.js
routes/               auth.js, users.js, fibonacci.js
views/                ejs templates
public/               style.css
server.js             wires it all together
Dockerfile /
docker-compose.yml    optional, see Option B above.

