# Blue Waves Villas

Next.js 14 + Supabase. All bookings are enquiries that go to the owner on WhatsApp. There is no online payment.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. In Supabase > SQL Editor run `supabase/setup.sql` (safe to run again after every update).
4. `npm run dev`  (for real speed test use `npm run build` then `npm start`)

## Deploy (Netlify or Vercel)
- Add the SAME two variables in the host's Environment variables, then redeploy. They are read when the site is built, so a redeploy is needed after any change.
  Without them the admin login shows "Supabase is not configured".
- Optional: `NEXT_PUBLIC_SITE_URL=https://your-domain.com` so canonical links, sitemap and llms.txt use your real domain.
- The project must contain only ONE home page file: `app/(site)/page.tsx`. A stray `app/page.tsx` or `pages/` folder causes "duplicate routes" and runtime errors.

## How booking works
- Guest picks dates on a villa or room page and presses **Enquire on WhatsApp**. The details open in WhatsApp and are saved in Admin > Enquiries.
- Booked dates show red in the calendar and cannot be picked. After you confirm a stay on WhatsApp, open Admin > Enquiries and press the calendar button on that row (**Block dates**). Press it again to open the dates.
- Booking a whole villa blocks all its rooms; booking one room blocks the whole villa for those dates.
- Rooms are added in Admin > Rooms (24 hrs price, optional weekend price and 12 hrs price, photos).
- Timings and policies (check-in 2:00 PM, check-out 12:00 PM, cancellation, rules) are in `lib/data.ts`. FAQ text is in `lib/faq.ts`.

## SEO, GEO and AEO
- Page titles, descriptions, canonical links, Open Graph and Twitter cards on every page; local (geo) tags for Muttukadu, ECR.
- Structured data: LodgingBusiness + WebSite (all pages), VacationRental / HotelRoom with price and amenities, BreadcrumbList, FAQPage.
- AEO: visible FAQ on the home page, every villa/room page and `/faq`, written as direct answers.
- GEO: `/llms.txt` (live summary for ChatGPT, Claude, Perplexity, Gemini), `robots.txt` welcoming AI search crawlers, `sitemap.xml`.
- Admin is blocked from indexing.
- After deploying: add the site in Google Search Console and Bing Webmaster Tools, submit `/sitemap.xml`, and keep the Google Business Profile address and phone identical to the site.

## New look (v23)
- White pages, black text, blue accent, Plus Jakarta Sans font. Sticky grey header with a compact Villas / When / Who search pill that appears after you scroll.
- The old menu links are gone. Pages are reached from the search tabs (Villas, Explore, Rooms), the breadcrumb bar and the footer.
- Footer has Contact Us, Company, Support (Terms, Privacy, Refund, Cancellation, House Rules) and Social. The legal pages are in `app/(site)/{terms,privacy,refund,cancellation,house-rules}` and are a starting draft: read them and edit the wording to match your real policies.
- Admin > Media has a new **“Every Stay Has a Story” videos** section (cover image + MP4 + tag). It is separate from the round videos under the search bar.
- Villas and rooms have an optional **Star rating** field. The star shows on the card only when a rating is filled in.
- After updating, run `supabase/setup.sql` once more (new story_videos table and rating columns).

## Stay map (v34)
- Villa and room pages show an interactive map with a **price pin** (for example ₹40,000) instead of the Google embed. No address or place name is written by the site. The map shows the satellite view with a Labels checkbox. Guests can go full screen, zoom and tap a pin to see the stay card.
- The pin position comes from the **map location** you enter in the admin (full Google Maps link, embed code, or coordinates like `12.646432, 80.203842`). Short `maps.app.goo.gl` links cannot be read.
- Each villa or room page shows only its own pin, never other villas.
- This adds the `leaflet` package. Run `npm install` once and commit the updated `package-lock.json`.
- Map pictures come from CARTO Voyager / OpenStreetMap (Map), OpenTopoMap (Terrain) and Esri (Satellite, Labels). Keep the small credit line shown at the bottom of the map.
- Short Google links (`maps.app.goo.gl/...`) are now accepted. The server follows the link to Google to read the exact spot (and remembers it for a day). If Google ever blocks that lookup, paste the full link or the coordinates instead.
