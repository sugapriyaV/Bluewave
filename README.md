# Blue Waves Villas – villa booking website (Next.js 14, TypeScript, Tailwind, Framer Motion)
npm install && npm run dev  → http://localhost:3000
- Data: lib/data.ts (villas, hero slides, WhatsApp number 7200039766)
- Pages: / , /villas , /villas/[slug] , /about ; all enquiries open WhatsApp
- Next phase: Supabase + /admin (villas, hero banners, videos, logos, enquiries)

## Admin (/admin)
1. Create a Supabase project. Run supabase/migration.sql in the SQL editor (additive only; review first).
2. Copy .env.example to .env.local and fill URL + anon key.
3. In Supabase Auth, create your admin user (email + password) yourself. No default credentials exist.
4. Open /admin, sign in, Villas → "Import sample villas", then edit. Media manages hero banners and the videos under the search bar; Settings manages the logo.
Without env keys the public site runs on sample data in lib/data.ts.
