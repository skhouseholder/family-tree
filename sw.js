// Saves the site on the device so it opens without a connection. Scans stay encrypted in the saved copy.
// publish.ps1 fills in VERSION and ASSETS. A new VERSION makes the browser fetch a fresh copy.
const VERSION = "eea270b2c8f7", ASSETS = ["./","icon-192.png","icon-512.png","apple-touch-icon.png","manifest.webmanifest","scans/3160e71251e76b5dc396.bin","scans/98dcdae08c1989589b8c.bin","scans/b23cf2c0834111a8fa9e.bin","scans/71f6b636e5ffba29188f.bin","scans/2f4d0f1a4a0d3cdeebc4.bin","scans/183781805931ff806a90.bin","scans/dfcb830805b54c23ec16.bin","scans/cadd81f75db4dd4c3643.bin","scans/97f8ca4e18388e37b58f.bin","scans/2c6b7940b148df0d5733.bin","scans/7154d77725067508f9dc.bin","scans/8bbd6104a338d57303d0.bin","scans/a3d78fbeba27375b4af9.bin","scans/eedba711276592d84a4e.bin","scans/3b7b872afb49b53ff740.bin","scans/a4718d4e27d3a3802986.bin","scans/9cd5d918765af8b7a37c.bin","scans/3dad9bbf83da4548d228.bin","scans/6871eefd5de4d4ddcf58.bin","scans/09cfc8eb53852bf74762.bin","scans/0481a6e6f09303fd2f65.bin","scans/63557d2d0b7da264ec6f.bin","scans/c18865542d858ff4f748.bin","scans/7a4facc7e59065af1acc.bin","scans/c5aab5b964f1d59c9718.bin","scans/2114228ae95387cc6ab3.bin","scans/e514248a3ea192d2f062.bin","scans/d73b365e32cffe4cc77e.bin","scans/00e236d1efd688882036.bin","scans/be02ba1a9fea488582b1.bin","scans/dbbb77e5f0edc5f2e7c0.bin","scans/b1f14b5767ce9263d3e8.bin","scans/ea96449693922056c7cd.bin","scans/0b279fc68e9e71ff9768.bin","scans/f6bb0a474ead449dbb73.bin","scans/f0ca80b4987ece98fe15.bin","scans/9bbc4e0890f55cf7132d.bin","scans/3739a4307b90fdd1b38b.bin","scans/7483d02b418a9e18dd7b.bin","scans/675df6ed8c610ba67141.bin","scans/35a653bcdb19da1e36d0.bin","scans/6b703d754c17d776919a.bin","scans/5af369aa583d7a0ca869.bin","scans/22a1d5de2a7ab1f5d05b.bin","scans/04736a2511b347990578.bin","scans/7f2f6837ae98887c546a.bin","scans/e409e768c843239a6559.bin","scans/8002fdb57cfa6651d80c.bin","scans/109e0a216a6fda126f67.bin","scans/b63468fe65553d12a59a.bin","scans/4aecf1686f747b5daa40.bin","scans/d14c4dcefd61ea28dccf.bin","scans/ec682edff796dd9088c5.bin","scans/ba89cd4faaf908a49ed2.bin","scans/ee92bc0185dac305466c.bin","scans/15dedbb06ff7a9514417.bin","scans/efb7b3163b83ed56944b.bin","scans/9179759f0a46aab3e18d.bin"];
const PREFIX = "familytree-", CACHE = PREFIX + VERSION; // the prefix must differ from other sites on this address

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), mine = (await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE);
  for (const url of ASSETS) {
    // scans are named by content, so an unchanged one can come from the previous copy
    let old; if (url.startsWith("scans/")) for (const k of mine) old ??= await (await caches.open(k)).match(url);
    const r = old || await fetch(url, { cache: "no-cache" }); if (!r.ok) throw new Error("couldn't save " + url);
    await c.put(url, r);
  }
  self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
  for (const cl of await self.clients.matchAll()) cl.postMessage({ type: "saved", version: VERSION });
})()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url); if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("/version.json")) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
