export const dynamic = "force-dynamic";

/**
 * Embeddable tracking script for craftwebstudios.in.
 *
 * Usage — add this to the <head> of every page on the website:
 *   <script src="https://YOUR-ADMIN-DOMAIN/track.js" defer></script>
 *
 * It reports the current pageview to /api/track on the same origin the
 * script is served from, so no configuration is needed.
 */
export async function GET() {
  const js = `(function () {
  try {
    var script = document.currentScript;
    var base = script && script.src ? script.src.replace(/\\/track\\.js(\\?.*)?$/, "") : "";
    if (!base) return;
    var payload = JSON.stringify({
      path: location.pathname + location.search,
      title: document.title || "",
      referrer: document.referrer || null
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(base + "/api/track", new Blob([payload], { type: "application/json" }));
    } else {
      fetch(base + "/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true
      });
    }
  } catch (e) { /* silent */ }
})();
`;
  return new Response(js, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}