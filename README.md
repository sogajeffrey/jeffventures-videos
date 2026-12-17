# Jeff Ventures Videos — videos.jeffventures.org

A single-page curated gallery for Jeff's YouTube channel
[@jeffventures25](https://www.youtube.com/@jeffventures25) — ski and powder
days, Disney parks, Universal / Epic Universe / Six Flags, travel and city
adventures, concerts and live shows, Backstreet Boys at the Sphere, water
sports, animals and nature, and archival footage.

- **Filter chips** — All, or one of the 9 playlists (with counts).
- **Search box** — filters by video title as you type.
- **Cards** — YouTube thumbnail, the channel's own title, and a link that
  opens the video on youtube.com in a new tab. Nothing plays inline, nothing
  is tracked, no login, no backend.

Hosted entirely on the **Cloudflare Workers free tier** — no server, no keys,
no paid services. The page is static; all video data is embedded in
`public/index.html`.

## What's on the page (Dec 3, 2026)

| Playlist | Videos |
|---|---|
| Ski & Powder Days | 37 |
| Disney Parks | 31 |
| Universal, Epic Universe & Six Flags | 13 |
| Travel & City Adventures | 83 |
| Concerts & Live Shows | 33 |
| Backstreet Boys at the Sphere | 11 |
| Water Sports | 18 |
| Animals & Nature | 15 |
| Archival Footage | 3 |
| **Total** | **244** |

## How the video list was built

The list was verified live against the channel's public playlist pages on
Dec 1, 2026 — every video ID on the page comes from the playlist itself, and
every title is the channel's own title (from the retitle work in
`~/workspace/youtube/`, spot-checked against YouTube's oEmbed endpoint). The
28 Hawai'i videos (Old Lahaina Lu'au, Dec 2, 2026) were added Dec 3, 2026,
verified live against the "Hawaii 2026" playlist the same day; they sit in
Travel & City Adventures per Jeff's pick, even though they live in the
"Hawaii 2026" playlist on YouTube, not the Travel playlist.

Things worth knowing when updating it:

- **Archival Footage shows 3 of its 5 videos.** Two videos are deliberately
  NOT listed, per Jeff's standing rule (Nov 30, 2026): never feature
  Tiananmen videos on jeffventures.org. The two omitted videos are
  "The Koppel Report: Tiananmen — The Untold Story 1989" (`QYnZfFvwdUs`)
  and "Tiananmen 1989: Chinese TV News Coverage" (`9HMRZi9ukj0`). Only add
  them back if Jeff says so.
- **Travel & City Adventures differs slightly from the playlist plan.**
  The plan listed "Vernal Fall in Yosemite 2023" (`6gZTIhmwnn4`), but that
  video is not in the live playlist, so it is not on the page. The live
  playlist also contains "Whale Watching on an Alaska Cruise"
  (`QeIjDGGSORQ`), which is also in Animals & Nature — it appears under
  both groups, as it does on YouTube.
- **11 videos had no ID in the playlist plan** (recorded as NOID). All 11
  were resolved from the live playlist pages and their titles confirmed
  via oEmbed — they match the plan's titles exactly.
- **12 channel videos are not on the page** because they are in no playlist
  yet: 8 batch-5 videos Jeff hasn't decided on (Backstreet Boys Sphere
  Screen Performance, 3 wakeboarding/wakesurfing clips, Bears Fighting at
  the Zoo, Bears Playing in Sequoia Park, Lions at Disney's Animal Kingdom,
  Llama in Chile) and 4 unassigned ones (Beat Saber VR, two San Jose Sharks
  games, Ping Pong Robot at CES 2026). Once Jeff adds them to a playlist,
  add them to the JSON in `index.html`.
- **Shorts are not on the page** — v1 is the 9 long-form playlists only.

## Files

| File | What it is |
|---|---|
| `public/index.html` | The whole gallery (HTML + CSS + JS + embedded video data, no framework) |
| `src/worker.js` | Worker: serves the page + `/api/health` |
| `wrangler.toml` | Worker name, entrypoint, static-assets config |
| `README.md` | This guide |

## Deploy (Jeff — on your Cloudflare account)

### 1. Prerequisites

- A Cloudflare account with the **jeffventures.org** zone active on
  Cloudflare (DNS managed there).
- Node.js 18+ and npm on your Mac (`node -v` to check; install from
  https://nodejs.org if needed).

### 2. Deploy the Worker

```bash
cd ~/videos-site            # wherever you put these files
npx wrangler login         # opens Cloudflare in your browser — approve it
npx wrangler deploy        # uploads the Worker + the page
```

First deploy gives you a `*.workers.dev` URL, e.g.
`https://jeffventures-videos.<your-subdomain>.workers.dev`. Open it and check
that the page loads and `/api/health` returns JSON
(`https://<that-url>/api/health`).

### 3. Attach videos.jeffventures.org

In the Cloudflare dashboard:

1. **Workers & Pages** → click **jeffventures-videos** → **Settings** →
   **Domains** → **Add custom domain** → enter `videos.jeffventures.org` →
   **Add domain**. Cloudflare creates the DNS record for you.
2. (Alternative: add a `CNAME` in **DNS → Records**: name `videos`, target
   `jeffventures-videos.<your-subdomain>.workers.dev`, proxied/on.)

Wait a minute for DNS, then open https://videos.jeffventures.org. The lock
icon should show a valid certificate — Cloudflare issues it automatically.

### 4. Verify

- Page loads and shows "244 videos" in the header pill.
- All 9 playlist chips are present with counts; clicking one filters the grid.
- Typing in the search box filters by title.
- A thumbnail loads and its link opens the right video on YouTube.
- `/api/health` returns `{"ok": true, ...}`.

### 5. Updating later

To add or remove a video, edit the JSON in the
`<script id="video-data" type="application/json">` block in
`public/index.html` (one entry per video: `{"id": "<YouTube video ID>",
"title": "<title>"}` inside the right playlist group), then run
`npx wrangler deploy` again. That's it — no server to restart.

To verify a video ID or title, open its public playlist page on YouTube or
check `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json`.

## Free-tier limits to know about

- **100,000 requests/day** on the Workers free tier. Each page load is
  ~1 request (the page itself; thumbnails come from YouTube, not the
  Worker), so this site would need ~100k visitors/day to come close. No
  risk of a bill — Cloudflare doesn't charge overages on the free tier;
  requests past the limit just get an error page until the next day.
- **No secrets/keys** — every thumbnail and link is a public YouTube URL.

## Troubleshooting

- **Page loads but thumbnails are broken**: a video may have been deleted,
  made private, or had its ID changed. Check the video on YouTube and fix
  or remove its entry in `index.html`.
- **Custom domain shows a Cloudflare error**: DNS can take a few minutes.
  Check **DNS → Records** for the `videos` record and that the Worker has
  the custom domain attached under **Settings → Domains**.
- **`wrangler deploy` fails on the assets binding**: make sure your wrangler
  is recent (`npx wrangler --version`, want 3.x+). `npm i -g wrangler` to
  upgrade.

## Support

[☕ Buy me a coffee](https://buymeacoffee.com/jeffventures)
