# بوابة الحضور — مدرسة علي سليمان الثانوية بنين

Source code for the school attendance portal (live at
https://noorapp50-sudo.github.io/). This is the editable project, not a built
bundle.

Repo: https://github.com/noorapp50-sudo/noorapp50-sudo.github.io (public).
`main` holds this source; `gh-pages` holds the built site that GitHub Pages
serves. Nothing is built on GitHub's side: you build locally and push the
result.

## Stack

- React 18 + TypeScript, built with Vite 5.
- Styling: `src/styles.css` is the complete compiled stylesheet (Tailwind output,
  custom classes, Arabic fonts). It is used as-is, so every class name in the
  components maps straight to it. Do not regenerate it; edit the class names in
  the components or add rules at the end of the file.
- Icons: `lucide-react`. Motion: `framer-motion`.
- Data: Supabase project `qmleiahzxkjedbnyaxmi`. The browser never touches tables
  directly; every call is an RPC function (`api_login`, `api_admin_home`,
  `api_admin_class_day`, `api_admin_save_marks`, `api_admin_reports`,
  `api_admin_report_range`, `api_admin_list_students`, `api_admin_export`, ...).
  The publishable key in `src/lib/api.ts` is public by design; the secret
  `service_role` key lives only in the vault and must never be committed here.
- Hosting: GitHub Pages from the `gh-pages` branch of the repo above (the repo
  is named `<account>.github.io`, so the site sits at the domain root and every
  absolute path works unchanged). PDFs are generated on the device with the two
  vendor scripts in `public/vendor/`.

## Layout

```
index.html            meta, CSP, manifest, bg.js loader
public/               logos, icons, fonts (/assets), page backgrounds (/bg),
                      vendor jsPDF + dom-to-image, timetable image, sw.js
src/main.tsx          mounts the app, registers the service worker
src/App.tsx           shell: header, desktop + mobile tabs, footer, session boot
src/lib/api.ts        Supabase RPC layer, session (4-day token), cache
src/lib/date.ts       Arabic dates/numbers, periods, statuses, mark logic
src/lib/theme.ts      light/dark/auto theme + five display sizes
src/components/       MarkButton, ClassPicker, DateSel, AccountBits, RevealCard
src/pages/            Login, Dashboard, Classes, Students, Reports, PdfReports,
                      Account, StudentPage (student/parent: home, days, times, account)
src/styles.css        the full compiled stylesheet (do not regenerate)
```

## Editing

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # type-check + build into dist/
```

Then publish the built folder to the `gh-pages` branch, which is what GitHub
Pages serves:

```bash
# 1. commit your source change on main
git add -A && git commit -m "describe the change" && git push origin main

# 2. push the fresh build to gh-pages, on top of the previous one
npm run build
rm -rf /tmp/ghp && git clone --branch gh-pages --depth 1 \
  https://github.com/noorapp50-sudo/noorapp50-sudo.github.io.git /tmp/ghp
rsync -a dist/ /tmp/ghp/          # no --delete on purpose, see below
cd /tmp/ghp && touch .nojekyll \
  && git add -A && git commit -m "build" && git push origin gh-pages
```

Do not wipe the branch on each deploy: `rsync` without `--delete` leaves the
previous build's hashed files in place. GitHub Pages serves `index.html` with a
10-minute cache, so someone can still hold yesterday's HTML while the new build
is live; keeping the old hashed assets means their page still loads instead of
going blank. `public/recover.js` covers the remaining case: if the bundle 404s,
it reloads once with a cache-busting query rather than showing a white screen.

GitHub Pages redeploys within about a minute. `.nojekyll` must stay in the built
output so Pages serves the files as-is instead of running Jekyll.

Keep the site at the domain root: `index.html`, `styles.css` and `bg/bg.js`
reference files with absolute paths (`/assets/...`, `/bg/...`). If the site is
ever moved under a subpath, those paths (plus `base` in `vite.config.ts`) have to
be changed first.

The Cloudflare Pages project `school-attendance` was the previous host and is no
longer the target.

## Rules the app must keep

- Class names are `grade/section` (1/1 … 5/1), Arabic digits with the number
  before the slash.
- 7 periods a day; Friday and Saturday are the weekend (no entry).
- Statuses: حاضر (p), غائب (a), إذن (e), تزويغ (s), لم يُسجَّل (x). A permission
  covers the remaining periods of the day and is applied on Save.
- Login only (no sign-up): per-person code + password checked by the RPC; the
  session lasts 4 days and works on several phones.
- Admin screens stay simple and uncluttered (school staff use them), every page
  keeps its own background image, and the five display sizes must keep working.
