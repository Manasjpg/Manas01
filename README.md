# Ommera Astro Taarot

Static frontend (HTML, CSS, JS) + one Vercel serverless function (`/api/bookings`) + Supabase (Postgres).
No build step and no npm dependencies.

```
ommera-site/
├── index.html, css/, js/, assets/   frontend
├── api/bookings.js                  POST /api/bookings: validates and saves a booking
├── supabase/schema.sql              database table (run once)
├── .env.example                     environment variables you need
├── package.json, vercel.json, .gitignore
```

## 1. Supabase (free plan)
1. Create a project at supabase.com.
2. Open SQL Editor > New query, paste `supabase/schema.sql`, and click Run.
3. Open Project Settings > API (or API Keys). Copy the **Project URL** and the **service_role** key
   (or the **secret** key, which starts with `sb_secret_`).
   Keep this key private: never put it in frontend code or commit it.

## 2. Vercel
1. Push this folder to GitHub and import it in Vercel (Framework Preset: Other, no build command).
2. In Project Settings > Environment Variables, add:
   - `SUPABASE_URL` = your Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = your service_role / secret key
3. Deploy (or redeploy after adding the variables).

## 3. See your bookings
Supabase dashboard > Table Editor > `bookings`. Change the `status` column
(new, contacted, scheduled, completed, cancelled) as you work through requests.

## Run locally
`npm i -g vercel`, copy `.env.example` to `.env.local` and fill it in, then run `vercel dev`.

## How it is protected
- The table has row level security on with no public policies, so the public key cannot read or write it.
- The server validates every field, limits each email to 3 requests per hour, and ignores bots that fill the hidden `website` field.

## WhatsApp button
1. Run `supabase/whatsapp.sql` once in the Supabase SQL Editor.
2. Open Table Editor > `settings`, and set the `value` of the `whatsapp_number` row to your number with the
   country code, digits only (example: `919876543210`). The button appears on the site within about a minute.
   Leave it empty to hide the button.
