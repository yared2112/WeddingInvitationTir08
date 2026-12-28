# Wedding Invitation

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/?guest=65bb4e14111fc3d750689b0200907214`. The local mock roster includes all three sample invite codes. RSVP and check-in changes are kept in browser state for local testing and reset when the page reloads.

Generate the share page with:

```bash
node scripts/generate-invites.mjs
```

Regenerate the mirrored seamless invitation tile with:

```bash
npm run generate:tile
```

By default, its invitation links use `http://localhost:3000`. Open `scripts/output/share-links.html` locally to inspect the generated Telegram and WhatsApp messages. A phone or a social app crawler cannot reach your computer's `localhost`, so previews and cross-device links need a public URL or tunnel.

## Guest list

Edit `scripts/guests.csv`, then run the generator. It writes:

- `scripts/output/supabase-import.csv` for the initial guest import
- `scripts/output/share-links.html` with personalized share links

The generator retains invite codes in `scripts/invite-codes.json`, accepts an optional `invite_code` column, and creates random 128-bit codes for new guests. Keep `invite_code` unique in Supabase. The import CSV contains roster fields only, so an upsert keyed by `invite_code` will leave live RSVP and check-in state alone. If the sample guests are already in Supabase, review and run `scripts/reconcile-supabase-guests.sql` to merge duplicate rows, preserve RSVP/check-in state and blessing links, and align codes, headcounts, and tables with the source CSV.

## Supabase and production

The app uses the server-side service role key for guest lookups, RSVP updates, blessing reads, and check-in. Add these environment variables locally or in the deployment environment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never prefix it with `NEXT_PUBLIC_`)
- `ADMIN_PIN` (a strong private value; local development defaults to `2019`)
- `INVITE_BASE_URL` (the deployed site URL, such as `https://example.com`)

Run `scripts/supabase-schema.sql` in the Supabase SQL editor to create the tables and enable row-level security. The generated import CSV supplies guest names, codes, party limits, tables, and initial RSVP values. Browser requests do not use the service role key.

Set `INVITE_BASE_URL` before generating links for distribution. Rebuild and deploy after updating it so both invitation URLs and Open Graph image URLs use the deployed host.

## Checks

```bash
npm run lint
npm run build
```
