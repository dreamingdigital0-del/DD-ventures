# Digital Dynasty Ventures — website

React 18 + Vite + TypeScript + Tailwind v4 + Framer Motion + React Router. Built from the Magic Patterns design (same palette, typography, section structure and admin layout), restructured into a real routed app. Backend: Neon Postgres + Vercel Blob through Vercel serverless functions (not connected until configured). Hosting: Vercel.

## Run locally (Windows PowerShell)
```powershell
npm install
npm run dev        # http://localhost:5173  (sample projects are shown in dev only)
npm run build      # typecheck + production build + sitemap
npm run preview
```
`/?intro=1` replays the cinematic intro. Without a database the public site works (empty portfolio, or labelled samples in dev) and `/studio` shows a "not connected" page — nothing is faked.

## Routes
`/` `/work` `/work/:slug` `/journal` `/journal/:slug` `/services` `/about` `/contact` `/privacy` `/terms` · private admin: `/studio` (projects, editor + preview, categories, inquiries, settings) · server: `POST /api/contact`

## Connect the backend (Neon + Vercel Blob)
The browser never talks to the database. Public pages call `GET /api/public`; the admin calls `POST /api/admin` with an HttpOnly session cookie; everything is validated on the server and written with parameterised SQL.

1. **Database:** in the Vercel project → Storage → add **Neon** (this sets `DATABASE_URL`). Open the Neon console → SQL Editor → paste and run `db/0001_init.sql`, then `db/0002_journal.sql` (the Journal).
2. **Secrets:** in Vercel → Settings → Environment Variables add `SESSION_SECRET` and `IP_HASH_SALT` (each a long random string), then redeploy.
3. **Admin account:** in the Neon SQL Editor run (use your own email and a strong password):
   ```sql
   insert into admins (email, password_hash)
   values ('you@example.com', crypt('YOUR-STRONG-PASSWORD', gen_salt('bf', 12)));
   ```
   Sign in at `/studio`, then change the password under Settings (so the SQL-editor history no longer holds it).
4. **Media:** Vercel → Storage → create a **Blob** store and connect it to the project (adds `BLOB_READ_WRITE_TOKEN`), then redeploy.
5. **Email (optional):** add `RESEND_API_KEY` and `RESEND_FROM`; set the receiving address in Studio → Settings.

## Local development
`npm run dev` runs only the front end (sample projects appear, `/studio` shows "not connected"). To run the server functions locally use `vercel dev` with the environment pulled from Vercel.
`npm test` runs the server-function test suite against a local Postgres (`LOCAL_PG_URL=postgres://… SESSION_SECRET=… npm test`).

## Deploy on Vercel
Push to GitHub; Vercel builds on every push. Set your real domain in `SITE_URL` and `VITE_SITE_URL`, and update the `Sitemap:` line in `public/robots.txt` and the `og:image` URL in `index.html`. `/sitemap.xml` is generated live from the database.

## Contact form → your Gmail
Visitors never see an email address. Submissions are saved to `inquiries`, and a notification is emailed to the address set in **Studio → Settings** via Resend. Without Resend the inquiry is still saved and shown in Studio, marked "Email not configured". Use a verified sender domain in `RESEND_FROM`; Resend's test sender only delivers to your own Resend account email.

## Journal (blog)
Studio → Journal → New post. Write in Markdown (headings, lists, links, quotes, images, bold/italic), add a summary, topics and a cover, then Publish. Posts appear at `/journal`, on the home page and in `/sitemap.xml`. Drafts and future-dated posts are never public.
Link previews: `/journal/:slug` and `/work/:slug` are served through `api/page.ts`, which puts the real title, description, preview image and structured data into the HTML, so Google, WhatsApp, LinkedIn and X see them without running JavaScript.

## Screenshots
Run the capture script (folder names = project slugs), then Studio → Screenshots → choose the `screens` folder. Desktop and mobile shots are uploaded and the desktop one becomes the cover.

## Adding projects
Studio → Add project. Upload real screenshots (resized to WebP in the browser), mark each Desktop / Mobile / Detail, list only services and technologies you can confirm, set status (Completed / Ongoing / Draft / Archived), then **Save & publish**. Only published Completed/Ongoing projects are public.

## Brand
`npm run brand` regenerates SVG logos, favicons and the social image source from `tools/make_brand.py` (needs Python, fonttools, uharfbuzz, and the fonts in `_fonts/`). Output in `public/brand/`.

## Known limitations / decisions to review
- Link previews for project and Journal pages are injected by `api/page.ts`; other pages use the site-wide preview.
- The intro waits for ENTER (or Skip/Esc) and auto-enters after 8s of inactivity (`AUTO_ENTER_MS` in `src/components/Intro.tsx`).
- About, Services, Privacy and Terms text in `src/content/site.ts` and `src/pages/Legal.tsx` is **draft**; make it true to the studio and have the legal pages reviewed.
- Budget ranges in the contact form are in USD (`src/content/site.ts`).
- Not built yet: RSS feed for the Journal, media library page, team/roles page (add admins with SQL), analytics.
