// BeeManager Pro — service worker (offline support)
//
// Strategy:
//  - Install: the app's code files are cached together (all or nothing). The pictures (img/ico) are NOT
//    part of that: they are fetched afterwards, one by one, and a missing or slow picture never blocks
//    an update (v91 — before, one picture that failed kept the phone on the old version for good).
//  - App files (html/js/css): try the network first (so you always get the latest version pushed to
//    GitHub); if the network hasn't answered in 3 seconds AND there is a cached copy, use the copy.
//    With no cached copy the answer is awaited — a slow network must not turn into "file missing".
//  - Libraries (lib/), icons and pictures (img/): straight from cache; when not there yet, from the
//    network with no time limit. Only good answers (HTTP 200) are ever stored.
//  - Requests to other sites (Open-Meteo weather) are not touched.
//
// When you add a new file to the project, add it to the list below too.
// When you change the list, bump the number in CACHE.

var CACHE = "beemanager-v102";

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
  "js/nativ.js","js/demo.js",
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
  "img/ico/gen_nod.webp","img/ico/flori_menta.webp","img/ico/flori_salvie.webp","img/ico/flori_cimbru.webp","img/ico/flori_coriandru.webp","img/ico/flori_melisa.webp","img/ico/flori_isop.webp","img/ico/flori_busuioc.webp","img/ico/flori_cornul.webp","img/ico/flori_salcie.webp","img/ico/flori_paltinc.webp","img/ico/flori_papadie.webp","img/ico/flori_jugastru.webp","img/ico/flori_artart.webp","img/ico/flori_castans.webp","img/ico/flori_paducel.webp","img/ico/flori_mustar.webp","img/ico/flori_spar.webp","img/ico/flori_amorfa.webp","img/ico/flori_gladita.webp","img/ico/flori_otetar.webp","img/ico/flori_sulfina.webp","img/ico/flori_ghizdei.webp","img/ico/flori_lucerna.webp","img/ico/flori_echium.webp","img/ico/flori_mur.webp","img/ico/flori_zmeur.webp","img/ico/flori_castanc.webp","img/ico/flori_ciulin.webp","img/ico/flori_dovleac.webp","img/ico/flori_pepeni.webp","img/ico/flori_hrisca.webp","img/ico/flori_sophora.webp","img/ico/flori_zburat.webp","img/ico/flori_solidago.webp","img/ico/flori_mustart.webp","img/ico/flori_iedera.webp","img/ico/flori_alun.webp","img/ico/flori_arin.webp","img/ico/flori_podbal.webp","img/ico/flori_plop.webp","img/ico/flori_ulm.webp","img/ico/flori_artaram.webp","img/ico/flori_brebenei.webp","img/ico/flori_urzicam.webp","img/ico/flori_silnic.webp","img/ico/flori_corcodus.webp","img/ico/flori_porumbar.webp","img/ico/flori_salciea.webp","img/ico/flori_coacaz.webp","img/ico/flori_mustars.webp","img/ico/flori_paltinm.webp","img/ico/flori_afin.webp","img/ico/flori_mojdrean.webp","img/ico/flori_sanger.webp","img/ico/flori_soc.webp","img/ico/flori_maces.webp","img/ico/flori_salcioara.webp","img/ico/flori_lemnc.webp","img/ico/flori_mazariche.webp","img/ico/flori_mac.webp","img/ico/flori_jales.webp","img/ico/flori_tataneasa.webp","img/ico/flori_fanete.webp","img/ico/flori_crusin.webp","img/ico/flori_albastrea.webp","img/ico/flori_limbam.webp","img/ico/flori_talpag.webp","img/ico/flori_nalba.webp","img/ico/flori_manas.webp","img/ico/flori_mana.webp","img/ico/flori_sovarf.webp","img/ico/flori_matac.webp","img/ico/flori_evodia.webp","img/ico/flori_porumb.webp","img/ico/flori_busuiocm.webp","img/ico/flori_cicoare.webp","img/ico/flori_rachitan.webp","img/ico/flori_scaiv.webp","img/ico/flori_izmab.webp","img/ico/flori_trifoir.webp","img/ico/flori_iarban.webp","img/ico/flori_topinambur.webp","img/ico/albina_logo.webp","img/ico/albina_zbor.webp","img/ico/albina_mica.webp","img/ico/albina_floare.webp","img/ico/val_nectar_plin.webp","img/ico/val_nectar_gol.webp","img/ico/val_polen_plin.webp","img/ico/val_polen_gol.webp","img/ico/faza_inceput.webp","img/ico/faza_maxim.webp","img/ico/faza_final.webp","img/ico/faza_urmeaza.webp","img/ico/stea_plina.webp","img/ico/stea_goala.webp","img/ico/vreme_senin.webp","img/ico/vreme_putini_nori.webp","img/ico/vreme_partial.webp","img/ico/vreme_noros.webp","img/ico/vreme_ceata.webp","img/ico/vreme_ploaie.webp","img/ico/vreme_zapada.webp","img/ico/vreme_averse.webp","img/ico/vreme_furtuna.webp","img/ico/bland_1.webp","img/ico/bland_2.webp","img/ico/bland_3.webp","img/ico/bland_4.webp","img/ico/bland_5.webp","img/ico/vreme_temperatura.webp","img/ico/vreme_kg.webp","img/ico/gen_casuta_activa.webp","img/ico/gen_casuta_veche.webp","img/ico/gen_casuta_roi.webp","img/ico/gen_casuta_radacina.webp","img/ico/gen_matca_activa.webp","img/ico/gen_matca_veche.webp","img/ico/gen_unit.webp","img/ico/gen_esuat.webp","img/ico/gen_oprita.webp","img/ico/gen_nota.webp","img/ico/gen_mai_buna.webp","img/ico/gen_mai_slaba.webp","img/ico/gen_origine_cumparata.webp","img/ico/gen_origine_naturala.webp","img/ico/gen_origine_roi.webp","img/ico/gen_ramura.webp","img/ico/rama_puiet.webp","img/ico/rama_miere.webp","img/ico/rama_pastura.webp","img/ico/rama_mixta.webp","img/ico/rama_goala.webp","img/ico/rama_fundatie.webp","img/ico/rama_plastic.webp","img/ico/rama_albine.webp","img/ico/celula_ou.webp","img/ico/celula_larva.webp","img/ico/celula_capacit.webp","img/ico/matca_alb.webp","img/ico/matca_galben.webp","img/ico/matca_rosu.webp","img/ico/matca_verde.webp","img/ico/matca_albastru.webp","img/ico/flori_rapita.webp","img/ico/flori_salcam.webp","img/ico/flori_tei.webp","img/ico/flori_floarea.webp","img/ico/flori_cais.webp","img/ico/flori_piersic.webp","img/ico/flori_prun.webp","img/ico/flori_cires.webp","img/ico/flori_visin.webp","img/ico/flori_par.webp","img/ico/flori_mar.webp","img/ico/flori_gutui.webp","img/ico/flori_trifoi.webp","img/ico/flori_trifoih.webp","img/ico/flori_facelia.webp","img/ico/flori_lavanda.webp","img/ico/gol_stupi.webp","img/ico/gol_cules.webp","img/ico/gol_hranire.webp","img/ico/gol_tratamente.webp","img/ico/gol_pastorare.webp","img/ico/gol_calendar.webp","img/ico/gol_genealogie.webp","img/ico/gol_roiuri.webp","img/ico/gol_sugestii.webp","img/ico/gol_curs.webp","img/ico/gol_scan.webp","img/ico/gol_bun_venit.webp",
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

var PICS = FILES.filter(function (f) { return f.indexOf("img/") === 0; });
var CORE = FILES.filter(function (f) { return f.indexOf("img/") !== 0; });

// one picture → cache (kept only when the server answers 200); never rejects
function cachePic(c, f) {
  return c.match(f).then(function (hit) {
    if (hit) return true;
    return fetch(new Request(f, { cache: "reload" })).then(function (res) {
      if (res && res.ok) return c.put(f, res).then(function () { return true; });
      return false;
    });
  }).catch(function () { return false; });
}
// all pictures, 6 at a time (a phone on mobile data chokes on 70 parallel requests)
function cachePics() {
  return caches.open(CACHE).then(function (c) {
    var i = 0;
    function next() { if (i >= PICS.length) return Promise.resolve(); var f = PICS[i++]; return cachePic(c, f).then(next); }
    var runs = []; for (var k = 0; k < 6; k++) runs.push(next());
    return Promise.all(runs);
  }).catch(function () {});
}

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // cache: "reload" = fetch files from the server, not the browser cache
      return c.addAll(CORE.map(function (f) { return new Request(f, { cache: "reload" }); }));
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
      .then(function () { return cachePics(); })
  );
});

// the page can ask for the pictures again (Setări → Starea aplicației)
self.addEventListener("message", function (e) {
  if (e.data === "pics") e.waitUntil(cachePics());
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
    var net = fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    });
    // slow network: after 3 s use the cached copy — but only if there is one
    var timer = setTimeout(function () {
      if (done) return;
      caches.match(req, { ignoreSearch: true }).then(function (r) {
        if (r && !done) { done = true; resolve(r); }
      });
    }, 3000);
    net.then(function (res) {
      if (done) return;
      done = true; clearTimeout(timer); resolve(res.ok ? res : fromCache(req).then(function (r) { return r && r.type !== "error" ? r : res; }));
    }).catch(function () {
      if (done) return;
      done = true; clearTimeout(timer); resolve(fromCache(req));
    });
  });
}

// lib / icons / pictures: cache first; else the network, however long it takes; only HTTP 200 is stored
function cacheFirst(req) {
  return caches.match(req, { ignoreSearch: true }).then(function (r) {
    if (r) return r;
    return fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone(), key = req.url.split("?")[0];
        caches.open(CACHE).then(function (c) { c.put(key, copy); });
      }
      return res;
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // weather etc. → straight to the network

  if (url.pathname.indexOf("/lib/") >= 0 || url.pathname.indexOf("/icons/") >= 0 || url.pathname.indexOf("/img/") >= 0) {
    e.respondWith(cacheFirst(req));
    return;
  }
  e.respondWith(networkFirst(req));
});
