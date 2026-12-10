// BeeManager Pro — service worker (offline support)
//
// Strategy:
//  - On first open, caches all app files on the phone.
//  - App files (html/js/css): try the network first (so you always get
//    the latest version pushed to GitHub); if no signal within 3 seconds,
//    use the cached copy.
//  - Libraries (lib/) and icons: straight from cache (they don't change).
//  - Requests to other sites (Open-Meteo weather) are not touched.
//
// When you add a new file to the project, add it to the list below too.
// When you change the list, bump the number in CACHE.

var CACHE = "beemanager-v90";

var FILES = [
  "./",
  "index.html",
  "manifest.json",
  "css/style.css",
  "css/theme-trk.css",
  "js/i18n.js",
  "js/core.js",
  "js/db.js",
  "js/store.js","js/api.js","js/poze.js",
  "js/plants.js","js/flora.js",
  "js/config.js",
  "js/weather.js",
  "js/nav.js",
  "js/hives.js",
  "js/inspections.js",
  "js/frames.js",
  "js/treatments.js",
  "js/pastorage.js",
  "js/floraui.js",
  "js/calendar.js",
  "js/report.js",
  "js/advisor.js","js/kb.js","js/carti.js","js/plantrat.js","js/curs_q.js","js/curs.js",
  "js/settings.js",
  "js/devcalc.js",
  "js/genea.js",
  "js/nucs.js",
  "js/feeding.js",
  "js/cules.js",
  "js/varroa.js",
  "js/treatvarroa.js",
  "js/export.js",
  "js/fisa.js",
  "js/demo.js",
  "js/voice.js",
  "js/vctrain.js",
  "js/inspui.js",
  "js/boxes.js",
  "js/app.js",
  "js/pwa.js",
  "lib/chart.umd.min.js",
  "lib/qrcode.js",
  "lib/jsQR.js",
  "lib/fonts/caveat-latin-600-normal.woff2",
  "lib/fonts/caveat-latin-ext-600-normal.woff2",
  "lib/fontawesome/css/all.min.css",
  "lib/fontawesome/webfonts/fa-solid-900.woff2",
  "lib/fontawesome/webfonts/fa-regular-400.woff2",
  "lib/fontawesome/webfonts/fa-brands-400.woff2",
  "lib/fontawesome/webfonts/fa-v4compatibility.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-192.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  // drawn icon pack (72 pictures)
  "img/ico/gen_nod.webp",
  "img/ico/meniu_stupi.webp",
  "img/ico/meniu_scan.webp",
  "img/ico/meniu_cules.webp",
  "img/ico/meniu_hranire.webp",
  "img/ico/meniu_tratamente.webp",
  "img/ico/meniu_sugestii.webp",
  "img/ico/meniu_curs.webp",
  "img/ico/meniu_pastorare.webp",
  "img/ico/meniu_calendar.webp",
  "img/ico/meniu_genealogie.webp",
  "img/ico/meniu_setari.webp",
  "img/ico/meniu_roiuri.webp",
  "img/ico/btn_inspectie.webp",
  "img/ico/btn_voce.webp",
  "img/ico/btn_varroa.webp",
  "img/ico/btn_plan_anual.webp",
  "img/ico/btn_matca.webp",
  "img/ico/btn_fisa.webp",
  "img/ico/sugestii_boala.webp",
  "img/ico/sugestii_furtisag.webp",
  "img/ico/sugestii_botci.webp",
  "img/ico/sugestii_faramatca.webp",
  "img/ico/sugestii_matcanoua.webp",
  "img/ico/sugestii_plantrat.webp",
  "img/ico/sugestii_hranire.webp",
  "img/ico/sugestii_roire.webp",
  "img/ico/sugestii_slab.webp",
  "img/ico/sugestii_spatiu.webp",
  "img/ico/sugestii_matcaveche.webp",
  "img/ico/sugestii_roi.webp",
  "img/ico/sugestii_cules.webp",
  "img/ico/sugestii_dupacules.webp",
  "img/ico/sugestii_pastoral.webp",
  "img/ico/sugestii_vreme.webp",
  "img/ico/sugestii_iernare.webp",
  "img/ico/sugestii_totul_bine.webp",
  "img/ico/curs_bio.webp",
  "img/ico/curs_stu.webp",
  "img/ico/curs_teh.webp",
  "img/ico/curs_hra.webp",
  "img/ico/curs_iar.webp",
  "img/ico/curs_roi.webp",
  "img/ico/curs_mat.webp",
  "img/ico/curs_flo.webp",
  "img/ico/curs_pro.webp",
  "img/ico/curs_bol.webp",
  "img/ico/curs_leg.webp",
  "img/ico/hrana_sirop_1_1.webp",
  "img/ico/hrana_sirop_2_1.webp",
  "img/ico/hrana_candy.webp",
  "img/ico/hrana_apifonda.webp",
  "img/ico/hrana_inlocuitor.webp",
  "img/ico/hrana_miere.webp",
  "img/ico/hrana_altul.webp",
  "img/ico/stupi_dadant10.webp",
  "img/ico/stupi_dadant12.webp",
  "img/ico/stupi_langstroth.webp",
  "img/ico/stupi_alt_model.webp",
  "img/ico/stupi_polistiren.webp",
  "img/ico/stupi_plastic.webp",
  "img/ico/stupi_nucleu.webp",
  "img/ico/stupi_niciun_stup.webp",
  "img/ico/stupi_cu_magazii.webp",
  "img/ico/stare_puternic.webp",
  "img/ico/stare_mediu.webp",
  "img/ico/stare_slab.webp",
  "img/ico/stare_sanatos.webp",
  "img/ico/stare_bolnav.webp",
  "img/ico/stare_iernare.webp",
  "img/ico/stare_sub_hranire.webp",
  "img/ico/stare_tratament.webp",
  "img/ico/stare_offline.webp"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // cache: "reload" = fetch files from the server, not the browser cache
      return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf("beemanager-") === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function fromCache(req) {
  return caches.match(req, { ignoreSearch: true }).then(function (r) {
    if (r) return r;
    // offline navigation to any app URL → index.html
    if (req.mode === "navigate") return caches.match("index.html");
    return Response.error();
  });
}

function networkFirst(req) {
  return new Promise(function (resolve) {
    var done = false;
    var timer = setTimeout(function () {
      if (!done) { done = true; resolve(fromCache(req)); }
    }, 3000);
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      if (!done) { done = true; clearTimeout(timer); resolve(res.ok ? res : fromCache(req)); }
    }).catch(function () {
      if (!done) { done = true; clearTimeout(timer); resolve(fromCache(req)); }
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // weather etc. → straight to the network

  if (url.pathname.indexOf("/lib/") >= 0 || url.pathname.indexOf("/icons/") >= 0 || url.pathname.indexOf("/img/") >= 0) {
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      });
    }));
    return;
  }
  e.respondWith(networkFirst(req));
});
