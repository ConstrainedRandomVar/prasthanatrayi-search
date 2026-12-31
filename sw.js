// Service worker of the search site (prasthanatrayi-search). GENERATED into that repo by devanagari-rescue's
// searchtool/sync_search.js from searchtool/sw.js — edit the template there, never the published copy (2026-12-06; before
// that the published file was hand-kept and sync_search only rewrote two lines of it).
// Two caches (2026-10-10, Harsha: a page-only deploy re-downloaded the whole ~12 MB-gzipped index):
//  • DATA_CACHE (persistent, never renamed) — CONTENT-HASHED files (index_manifest.<hash>.js, svadhyaya-refidx.<hash>.js, and
//    the per-text index shards shards/<id>.<hash>.json — a deploy re-fetches only the shards whose text changed).
//    A hashed name can never be stale (new content ⇒ new name), so they are cache-first and SURVIVE deploys; on
//    activate only names no longer in HASHED_KEEP are pruned. A deploy that doesn't change the index costs ~40 KB.
//  • CACHE_NAME (bumped on every deploy by sync_search.js) — the small shell (index.html, viewer, lib, store, font) + scan-PDF
//    shards, cache-first; `activate` deletes the old one and index.html's controllerchange handler reloads the page once, so a
//    deploy still lands automatically.
// Offline (2026-12-06): install precaches everything index.html needs to open (ASSETS + BOOT_HASHED, file by file, so one
// missing file can't void the rest). The reading sites register this worker when a reader saves a text with «Search within
// this text» (app/vv-offline.js), so the page opens offline even if the reader never visited it online; shards a reading site
// saved sit in ITS cache on this same origin, which caches.match() finds. Offline, a navigation (?q=…) gets the cached page.
// This origin also hosts the reading sites (academy, public, sister): activate deletes ONLY caches named sanskrit-search-*
// (before 2026-12-06 it deleted every other cache on the origin — the reading sites' saved texts included).
const CACHE_NAME = 'sanskrit-search-v184';
const DATA_CACHE = 'sanskrit-search-data';
const HASHED_KEEP = ["index_manifest.a7e7849499.js","svadhyaya-refidx.329ff1239f.js","abhinava-chandogya.0b9b113712.json","advaita-bodha-dipika.8c29ed67b8.json","advaita-makaranda.c4e8601102.json","aitareya-bhashya.6fc53005a4.json","anandagiri-aitareya.2031d7bbad.json","anandagiri-brihad.8a72cb73a9.json","anandagiri-chandogya.065df016f0.json","anandagiri-gita.16a08ec2b8.json","anandagiri-isha.66caebeea2.json","anandagiri-katha.8d2e1fd323.json","anandagiri-kena-pada.9cfc1c1f0e.json","anandagiri-kena-vakya.251936a9b6.json","anandagiri-mandukya.d1800fd1bf.json","anandagiri-mundaka.633be33aa8.json","anandagiri-prashna.997b9c7189.json","anandagiri-taittiriya.eb4c407253.json","anubhutiprakasha.fce7d5ed25.json","arunachala-pancharatna.00903c3d23.json","atma-sakshatkara.a58c280a11.json","atmabodha.ec72e285c0.json","bg-bhashya.48a78dbb93.json","brahmasutra-bhashya.66b4e7db25.json","brahmatattvaprakashika.53e23800ad.json","brihad-bhashya.722c17726c.json","brihad-vartika-tika.b33a5ee2d4.json","brihad-vartika.9223dccfb4.json","brihadaranyaka-vartika-sara.b29f3caea4.json","chandogya-bhashya.d66c09b22d.json","dakshinamurti-stotra.824c9cfe52.json","devikalottara.ce47494ba2.json","dhanapati-gita.9bf8b18f96.json","dipika-kaivalya.5190a8ed66.json","drigdrishyaviveka.0456992a99.json","hastamalakiya-bhashya.d1222948c7.json","isha-bhashya.df50f3133a.json","kaivalya.efda98705c.json","katha-bhashya.418a626806.json","kena-pada-bhashya.e16ff8d4a9.json","kena-vakya-bhashya.f1930976fb.json","madhusudani-gita.ea24b43fcc.json","mahanarayana-bhashya.90671674a5.json","mandukya-bhashya.bc47c5b236.json","maniprabha-aitareya.97abe10397.json","maniprabha-isha.3aa636a7f2.json","maniprabha-katha.b366232f54.json","maniprabha-kena.711e48d73e.json","maniprabha-mandukya.021129da1e.json","maniprabha-mundaka.35bfaf15f0.json","maniprabha-prashna.2b5e6d5010.json","maniprabha-taittiriya.82a13df052.json","mitakshara-brihad.77dffc37c5.json","mitakshara-chandogya.daf478152b.json","mundaka-bhashya.92019b92a3.json","naishkarmyasiddhi.800c1fa2ad.json","nilakanthi-gita.e0565359ef.json","nyayanirnaya.44f252fc6e.json","panchadashi-modak-tika.5c0b7bf5d6.json","panchadashi-ramkrishna.78421e87da.json","prashna-bhashya.92760261af.json","purnanandi.36127ff2dd.json","ramana-hridayam.506eb3ec5b.json","ramana-paravidya.6374967a8d.json","ramanagita.f6946328a6.json","ratnaprabha.8f6e51af75.json","saddarshanam.43d927d7f4.json","sarvavedantasiddhantasarasangraha.1fc34d7eeb.json","shankaranandi-gita.e4991a3943.json","shatashloki.a2e3b06c0e.json","shvetashvatara-bhashya.7c11f88642.json","siddhantabindu.bd0ae943bd.json","sridhari-gita.1b808c7bd3.json","taittiriya-bhashya.d3301d708e.json","taittiriya-vartika.1656e2705b.json","upadesha-saram.331aef24bd.json","upadeshasahasri.3e1fcae6f2.json","vaiyasika-nyayamala.52bc82760b.json","vanamala-taittiriya.f77c781801.json","vedantasara.eca9731f34.json","vicharasagara.7acd1db5fd.json","vivekacudamani.b979d51940.json","vrk-gita-upanishads.da4f10923c.json"];
const BOOT_HASHED = ["index_manifest.a7e7849499.js","svadhyaya-refidx.329ff1239f.js"];
const ASSETS = ['./', './index.html', './viewer.html', './lib/sanskrit-search.js', './lib/sv-links.js', './vv-store.js', './fonts/NotoSerifDevanagari-Regular.woff2'];
const HASHED = /\.[0-9a-f]{10}\.(js|json)$/;   // index_manifest/refidx .js + the per-text index shards (shards/*.json, 2026-10-12)
const OWN = k => k.indexOf('sanskrit-search-') === 0;

self.addEventListener('install', event => {
  const put = (name, urls, skipIfHave) => caches.open(name).then(c => Promise.all(urls.map(u =>
    (skipIfHave ? c.match(u) : Promise.resolve(null)).then(hit => hit || c.add(u)).catch(() => {}))));
  event.waitUntil(Promise.all([put(CACHE_NAME, ASSETS, false), put(DATA_CACHE, BOOT_HASHED, true)]).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => OWN(k) && k !== CACHE_NAME && k !== DATA_CACHE).map(k => caches.delete(k)));
    const data = await caches.open(DATA_CACHE), keep = new Set(HASHED_KEEP);
    for (const req of await data.keys()) if (!keep.has(new URL(req.url).pathname.split('/').pop())) await data.delete(req);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), base = url.pathname.split('/').pop();
  const hashed = HASHED.test(base), store = hashed ? DATA_CACHE : CACHE_NAME, nav = req.mode === 'navigate';
  const key = nav ? url.origin + url.pathname : req;   // one cached copy per page, whatever its ?q=…
  event.respondWith((async () => {
    // our own copy first (this version's shell / the persistent data cache); an immutable hashed file from any cache on the origin is as good
    const own = await (await caches.open(store)).match(key);
    if (own) return own;
    if (hashed) { const any = await caches.match(req); if (any) return any; }
    try {
      const res = await fetch(req);
      if (res.ok) { const copy = res.clone(); caches.open(store).then(c => c.put(key, copy)).catch(() => {}); }
      return res;
    } catch (e) {
      // no network: a copy a reading site saved («Search within this text», same origin), else — for a page — the search page itself
      const any = await caches.match(key);
      if (any) return any;
      if (nav && (url.pathname.endsWith('/') || base === 'index.html')) { const shell = await caches.match(new URL('./', self.registration.scope).href) || await caches.match(new URL('./index.html', self.registration.scope).href); if (shell) return shell; }
      return Response.error();
    }
  })());
});
