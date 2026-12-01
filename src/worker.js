/**
 * videos.jeffventures.org — Cloudflare Worker
 *
 * Serves the Jeff Ventures video gallery (static files from ./public via
 * the ASSETS binding) and a /api/health endpoint. That's it — the gallery
 * is a single static page; all video data (playlists, titles, video IDs)
 * is embedded in public/index.html, thumbnails come from i.ytimg.com,
 * and every video links out to youtube.com. No API keys, no backend,
 * no tracking, no auth.
 *
 * Video list: the channel's 9 public playlists, as they stood on
 * Dec 1, 2026 (verified live against the playlist pages that day; the
 * 11 videos whose IDs weren't in the playlist plan were resolved from
 * the live pages and their titles confirmed via oEmbed). Two videos
 * from the Archival Footage playlist are deliberately NOT listed, per
 * Jeff's standing rule (Nov 30, 2026): never feature Tiananmen videos
 * on jeffventures.org. To add a video, edit the JSON in index.html and
 * redeploy.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return new Response(JSON.stringify({ ok: true, time: new Date().toISOString() }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Everything else: static files from ./public (index.html).
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Static assets binding (ASSETS) is not configured.', { status: 500 });
  },
};
