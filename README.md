# ScamShield

A web application that teaches people to recognize online scams, lets them check
a suspicious message, and lets them warn others by reporting it.

Topic: **Social responsibility** (education and community support)

## Description

Online scams reach everyone with a phone, and they often succeed with people who
have the least experience online. ScamShield educates users about online scams
and cybersecurity threats. Users can report suspicious messages, explore common
internet scams and learn how to protect their personal information online.

We extended the original description with these parts:

- **Message checker.** Paste a message and see its red flags highlighted, with a
  short reason for each one. The check runs in the browser, so the message stays private.
- **"I received this too".** A report shows how many people got the same message.
- **Scam or safe? quiz.** Eight messages, some of them safe, with explanations.
- **Help after a scam.** Five steps for a person who already paid or shared a code.
- **Personal safety list.** Six tasks, saved only in the user's browser.
- **Accounts without personal data.** Reporting needs a login, but only a username
  and a password. We ask for no name, email or phone number.
- **Notifications.** Users learn when someone else received the same scam, or when
  an admin changed their report.
- **Admin.** An admin can remove false reports and block users who misuse the site.
- **Easy to use for older people.** Short sentences, a clear font, light and dark
  mode, and an optional larger text size.

## Run it

You need Node.js LTS. Open two terminals.

```
cd backend
npm install
npm run dev
```

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

The database `backend/database.db` is included, with no users yet. To start again
with fresh data, stop the backend, delete the file and start the backend again. It
creates a new one.

### Create an admin

Nobody can become an admin on the website. Run this once, in the `backend` folder,
with your own username and password:

```
node src/createAdmin.js yourname "your password"
```

Then log in on the website like everyone else. The menu now has an **Admin** link.
The same command also sets a new password if an admin forgets it.

Type check: `npm run typecheck` in `frontend`.

## Structure

```
backend/src/
  server.js       creates the app, registers middleware, mounts routes
  routes.js       endpoints
  adminRoutes.js  endpoints for managing users
  createAdmin.js  command that creates an admin
  middleware.js   logging, login and permission checks, validation, errors
  database.js     tables and all SQL
  passwords.js    password hashing and login tokens
  constants.js    allowed values for reports and accounts
  seed.js         starting content
frontend/src/
  main.tsx        connects React to index.html
  App.tsx         routes, header, footer, contexts
  types.ts        shared types
  pages/          one component per URL
  components/     reusable parts with their CSS modules
  hooks/          useSession, useNotifications, useSettings, useFetch,
                  useToggle, usePageTitle
  contexts/       UserContext, NotificationsContext, SettingsContext
  data/           options and the checker's rules
  fonts/          DM Sans and its free license
  utils/          API calls, saved login, message checker, date
```

## API

| Method | Path | Who | Action |
| --- | --- | --- | --- |
| GET | /api/scams | everyone | All scams |
| GET | /api/scams/:id | everyone | One scam with warning signs and advice |
| GET | /api/questions | everyone | Quiz questions |
| POST | /api/users | everyone | Create an account and log in |
| GET | /api/users/me | logged in | The current user |
| POST | /api/sessions | everyone | Log in, returns a token |
| DELETE | /api/sessions | logged in | Log out |
| GET | /api/reports | everyone | All reports |
| GET | /api/reports/:id | everyone | One report |
| POST | /api/reports | logged in | Create a report |
| PUT | /api/reports/:id | author, admin | Update a report |
| PATCH | /api/reports/:id/received | logged in | "I received this too" |
| DELETE | /api/reports/:id | author, admin | Delete a report |
| GET | /api/notifications | logged in | My notifications |
| PATCH | /api/notifications | logged in | Mark all as read |
| GET | /api/admin/users | admin | All users |
| PUT | /api/admin/users/:id | admin | Change the name, block, set a new password |
| DELETE | /api/admin/users/:id | admin | Delete a user and their reports |

Status codes: 200, 201, 400 (input is not valid), 401 (not logged in),
403 (not your report, or a blocked account), 404, 500.

Example (macOS, Linux or Git Bash):

```
curl -X POST http://localhost:3001/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"username": "ana", "password": "her password"}'
```

## Database

| Table | Content |
| --- | --- |
| scams | The scam library |
| scam_tips | Warning signs and advice. One scam has many tips (`scam_id`) |
| questions | Quiz |
| users | Username, salt, password hash, `role` (user or admin), `is_blocked` |
| notifications | Messages for one user (`user_id`), read or not |
| sessions | One row for every logged-in browser, with an end date |
| reports | Community reports. `user_id` is the author, `scam_id` is empty for "Not sure" |
| received | Which user pressed "I received this too" on which report |

The database is SQLite, one file: `backend/database.db`.

## How login works

1. **Create an account.** The server makes a random salt, hashes the password with
   it and stores only the salt and the hash. A hash cannot be turned back into the
   password.
2. **Log in.** The server hashes the typed password with the same salt and compares
   the hashes. If they match, it creates a random token, saves it in `sessions` for
   7 days and sends it to the browser.
3. **Every next request.** The browser sends the token in the `Authorization`
   header. The `findUser` middleware looks it up and sets `req.user`.
4. **Protected routes.** `authenticateUser` answers 401 without a login.
   `checkPermission` answers 403 when the report belongs to someone else and
   you are not an admin.
5. **Log out.** The server deletes the session, so the token stops working.

## How the admin works

- Everyone uses the same login. The column `role` in the table `users` says who is
  an admin.
- `checkAdmin` runs before every route in `adminRoutes.js`. Other people get 404,
  even if they know the address. The page `/admin` also says that it does not exist.
- Admins cannot see passwords. They can only set a new one.
- Admins cannot block or delete themselves by mistake.

## How notifications work

The server adds a row to `notifications` when something happens. The hook
`useNotifications` asks for new ones every 10 seconds with `setInterval`, and the
menu shows how many are unread.

## Why the server matters

React only hides buttons. The server is the one that protects the data.

## Where each course topic is used

| Course material | Where in the project |
| --- | --- |
| Textbook ch. 1-2: client-server model, HTTP, status codes | `routes.js`, `utils/api.ts` |
| Textbook ch. 3: semantic HTML | `header`, `nav`, `main`, `section`, `article`, `footer`, `mark`, `time` |
| Textbook ch. 4: CSS, box model, @font-face, rem, CSS variables (dark mode) | `index.css` and the CSS modules |
| Textbook ch. 5: tables, forms, validation, accessibility | `ReportTable.tsx`, `ReportForm.tsx`, `validateReport` |
| JavaScript ch. 1-4: functions, objects, decisions, loops, switch | `checkMessage.ts`, `MessageChecker.tsx` |
| JavaScript ch. 5: DOM, XSS | `useSettings.ts` (querySelector, setAttribute), `MessageBubble.tsx` |
| JavaScript ch. 6: events, preventDefault | All forms and buttons |
| JavaScript ch. 9: web storage | `session.ts`, `Help.tsx`, `NewReport.tsx`, `useSettings.ts` |
| JavaScript ch. 10: try, catch, console | `api.ts`, `middleware.js` |
| JavaScript ch. 11: accordion, tabs, slider | `Accordion.tsx`, `Tabs.tsx`, `HabitSlider.tsx` |
| JavaScript ch. 12: filter, search, sort | `ScamLibrary.tsx`, `Reports.tsx`, `ReportTable.tsx` |
| JavaScript ch. 13: form enhancement, show password, required, regular expressions, custom validation, character counter | `AccountForm.tsx`, `ReportForm.tsx`, `validateAccount` |
| TypeScript: unions, generics, Pick, Record, narrowing | `types.ts`, `useFetch.ts`, `api.ts` |
| React Fundamentals: components, props, state | `components/` |
| React Hooks: useState, useEffect, useContext, custom Hooks | `hooks/`, `contexts/`, `HabitSlider.tsx`, `LoginRequired.tsx` |
| React Router, Data and Forms: routes, fetch, controlled forms, multi-select, CSS Modules, proxy | `App.tsx`, `pages/`, `ReportForm.tsx`, `vite.config.ts` |
| Backend: Express, middleware, REST, SQLite | `backend/src/` |

## Known limits

- The checker looks for common English phrases. It can miss a scam and it can
  flag a normal message, so it never says that a message is safe.
- Reports appear at once. An admin can only remove them afterwards.
- We store no email address, so only an admin can set a new password for a user.
- There is no limit on login attempts. A public website would need one, and HTTPS.

## Not from the course slides

- Password hashing and random tokens (`crypto`, built into Node.js) in
  `passwords.js`. The slides name `authenticateUser` but do not show how to store
  a password, and storing it as plain text would be unsafe.
- `process.argv` in `createAdmin.js`, which reads the words typed after the command.
- Status code 403 and the `UNIQUE` rule for usernames.
- `fetch` with a method and `JSON.stringify`, needed to send data.
- `display: inline-block` and a few small CSS properties.
