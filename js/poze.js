// BeeManager Pro — poze.js
// ═══════════════════════════════════════════════════════════════════
// 🖼️ THE PICTURE DATABASE — the only place that knows about the app's pictures.
// ───────────────────────────────────────────────────────────────────
//  1. POZE      – the catalog: every picture the app has, ONE file each, all in img/ico/ (id → what it shows).
//                 File = POZE_DIR + id + ".webp". Nothing else in the app names a picture file.
//  2. POZE_LOC  – the places where a picture is shown (place → [group, label, default picture]).
//                 The same picture can serve many places; there are never copies of a file.
//  Only the developer changes pictures, here in this file — the user of the app has no control over them
//  (no setting, no upload): what is in POZE and POZE_LOC is what everybody sees.
//
//  To add a picture: put <id>.webp in img/ico/, add one line to POZE and its path to service-worker.js (FILES).
//  To use it somewhere / move a place to another picture: change the third value of that place in POZE_LOC.
//  Pages with no data: icoGol(place, message) shows a big gol_* picture above the message.
//  Check before a release: /home/claude/poze/verifica.py (folder ⇄ POZE ⇄ service worker ⇄ POZE_LOC).
//
//  API (BM.poze, read-only): catalog() · locuri() · pt(place) · src(id) · are(place) · folosita(id)
//  Rendering: ico(place, fallbackHTML, cssClass) → <img> or the fallback (no picture for that place).
//  POZE_ON=false turns every picture off: the app looks as before them (emoji + Font Awesome icons).
// ═══════════════════════════════════════════════════════════════════
var POZE_ON=true;
var POZE_DIR="img/ico/";
var POZE={
  "meniu_stupi":"Stup cu acoperiș în două ape",
  "meniu_scan":"Cod QR în cadru de scanare",
  "meniu_cules":"Borcan cu miere",
  "meniu_hranire":"Hrănitor cu picătură",
  "meniu_tratamente":"Bandă de tratament între rame",
  "meniu_sugestii":"Carte deschisă cu albină",
  "meniu_curs":"Tocă de absolvent",
  "meniu_pastorare":"Camion cu stupi",
  "meniu_calendar":"Calendar cu floare",
  "meniu_genealogie":"Trei hexagoane cu coroane",
  "meniu_setari":"Trei cursoare",
  "meniu_roiuri":"Ladă de nucleu",
  "btn_inspectie":"Lupă pe fagure",
  "btn_voce":"Microfon cu albină",
  "btn_varroa":"Acarian varroa",
  "btn_plan_anual":"Inel cu lunile anului",
  "btn_matca":"Matcă cu coroană",
  "btn_fisa":"Fișă cu stup",
  "sugestii_boala":"Fagure cu cruce",
  "sugestii_furtisag":"Două albine care se bat",
  "sugestii_botci":"Botcă pe fagure",
  "sugestii_faramatca":"Coroană tăiată pe fagure",
  "sugestii_matcanoua":"Colivie cu coroană",
  "sugestii_plantrat":"Calendar cu bandă de tratament",
  "sugestii_hranire":"Borcan răsturnat pe stup",
  "sugestii_roire":"Ciorchine de albine pe creangă",
  "sugestii_slab":"Stup cu săgeată în jos",
  "sugestii_spatiu":"Coșniță plină de albine",
  "sugestii_matcaveche":"Matcă cu clepsidră",
  "sugestii_roi":"Stup mic cu albină care intră",
  "sugestii_cules":"Stup înalt cu picătură de miere",
  "sugestii_dupacules":"Fagure cu cuțit de descăpăcit",
  "sugestii_pastoral":"Remorcă cu stupi și floarea-soarelui",
  "sugestii_vreme":"Soare, nor și stup",
  "sugestii_iernare":"Stup cu zăpadă și fulg",
  "sugestii_totul_bine":"Stup cu bifă",
  "curs_bio":"Albină lucrătoare",
  "curs_stu":"Afumător și daltă",
  "curs_teh":"Mâini care scot o ramă",
  "curs_hra":"Sac de zahăr și picătură",
  "curs_iar":"Ghem de albine cu fulg",
  "curs_roi":"Albine care ies din stup",
  "curs_mat":"Matcă din față, cu coroană",
  "curs_flo":"Floare de tei cu albină și camion",
  "curs_pro":"Borcan, fagure și ceară",
  "curs_bol":"Varroa sub lupă",
  "curs_leg":"Pergament cu sigiliu",
  "hrana_sirop_1_1":"Borcan cu sirop deschis",
  "hrana_sirop_2_1":"Borcan cu sirop închis",
  "hrana_candy":"Turtă albă de zahăr",
  "hrana_apifonda":"Turtă în ambalaj",
  "hrana_inlocuitor":"Turtă cu polen",
  "hrana_miere":"Fagure care curge",
  "hrana_altul":"Cutie cu semnul întrebării",
  "stupi_dadant10":"Stup cu un corp",
  "stupi_dadant12":"Stup cu un corp lat",
  "stupi_langstroth":"Stup cu trei corpuri",
  "stupi_alt_model":"Stup orizontal pe picioare",
  "stupi_polistiren":"Stup cu două corpuri rotunjite",
  "stupi_plastic":"Stup cu două corpuri striate",
  "stupi_nucleu":"Nucleu cu urdiniș rotund",
  "stupi_niciun_stup":"Suport gol cu plus",
  "stupi_cu_magazii":"Stup cu trei caturi",
  "stare_puternic":"Braț puternic",
  "stare_mediu":"Fulger în hexagon",
  "stare_slab":"Albină mică",
  "stare_sanatos":"Inimă cu albină",
  "stare_bolnav":"Inimă cu cruce",
  "stare_iernare":"Fulg în hexagon",
  "stare_sub_hranire":"Cub de zahăr cu picătură",
  "stare_tratament":"Flacon de medicament",
  "stare_offline":"Nor tăiat",
  "gen_nod":"Hexagon cu coroană",
  "gol_stupi":"Pajiște cu un suport de stup și o albină care zboară spre el",
  "gol_cules":"Borcan de miere gol cu lingură de miere",
  "gol_hranire":"Hrănitor gol cu sac de zahăr",
  "gol_tratamente":"Planșă de varroa curată sub lupă",
  "gol_pastorare":"Remorcă goală pe drum spre un câmp înflorit",
  "gol_calendar":"Creangă cu prima floare și o albină",
  "gol_genealogie":"Matcă sub un arbore genealogic gol",
  "gol_roiuri":"Ladă de nucleu goală cu capacul alături",
  "gol_sugestii":"Carte închisă cu albină pe copertă",
  "gol_curs":"Teanc de cartonașe cu albină",
  "gol_scan":"Telefon îndreptat spre un stup",
  "gol_bun_venit":"Albină care salută lângă stup, cu soare",
  "flori_rapita":"Rapiță în floare",
  "flori_salcam":"Ciorchine de flori de salcâm",
  "flori_tei":"Flori de tei cu bractee",
  "flori_floarea":"Floarea-soarelui",
  "flori_cais":"Ramură de cais înflorită",
  "flori_piersic":"Ramură de piersic, flori roz",
  "flori_prun":"Ramură de prun, flori albe",
  "flori_cires":"Ramură de cireș, flori pe codițe lungi",
  "flori_visin":"Ramură de vișin înflorită",
  "flori_par":"Ramură de păr, flori cu stamine roșii",
  "flori_mar":"Ramură de măr, flori albe-roz",
  "flori_gutui":"Floare mare de gutui",
  "flori_trifoi":"Trifoi alb",
  "flori_trifoih":"Trifoi hibrid",
  "flori_facelia":"Facelia",
  "flori_lavanda":"Lavandă"
};
var POZE_LOC={
  "meniu_stupi":["Meniu și titluri de pagini","Stupi","meniu_stupi"],
  "meniu_scan":["Meniu și titluri de pagini","Scanează QR","meniu_scan"],
  "meniu_cules":["Meniu și titluri de pagini","Cules","meniu_cules"],
  "meniu_hranire":["Meniu și titluri de pagini","Hrănire","meniu_hranire"],
  "meniu_tratamente":["Meniu și titluri de pagini","Tratamente","meniu_tratamente"],
  "meniu_sugestii":["Meniu și titluri de pagini","Sugestii","meniu_sugestii"],
  "meniu_curs":["Meniu și titluri de pagini","Curs","meniu_curs"],
  "meniu_pastorare":["Meniu și titluri de pagini","Pastorare","meniu_pastorare"],
  "meniu_calendar":["Meniu și titluri de pagini","Calendar","meniu_calendar"],
  "meniu_genealogie":["Meniu și titluri de pagini","Genealogie","meniu_genealogie"],
  "meniu_setari":["Meniu și titluri de pagini","Setări","meniu_setari"],
  "meniu_roiuri":["Meniu și titluri de pagini","Tabul „Roiuri”","meniu_roiuri"],
  "stupi_dadant10":["Cardul stupului","Model Dadant 10 rame","stupi_dadant10"],
  "stupi_dadant12":["Cardul stupului","Model Dadant 12 rame","stupi_dadant12"],
  "stupi_langstroth":["Cardul stupului","Model Langstroth","stupi_langstroth"],
  "stupi_alt_model":["Cardul stupului","Alt model","stupi_alt_model"],
  "stupi_polistiren":["Cardul stupului","Material polistiren","stupi_polistiren"],
  "stupi_plastic":["Cardul stupului","Material plastic","stupi_plastic"],
  "card_cu_magazii":["Cardul stupului","Stup care are magazii","stupi_cu_magazii"],
  "card_iernare":["Cardul stupului","Stup în iernare","sugestii_iernare"],
  "stupi_nucleu":["Cardul stupului","Roi / nucleu","stupi_nucleu"],
  "stupi_niciun_stup":["Cardul stupului","Pagina goală „Niciun stup”","stupi_niciun_stup"],
  "btn_matca":["Cardul stupului","Rândul mătcii","btn_matca"],
  "btn_inspectie":["Cardul stupului","Butonul „Inspecție nouă”","btn_inspectie"],
  "btn_voce":["Cardul stupului","Butonul de voce","btn_voce"],
  "stare_puternic":["Stări","Puternic","stare_puternic"],
  "stare_mediu":["Stări","Mediu","stare_mediu"],
  "stare_slab":["Stări","Slab","stare_slab"],
  "stare_sub_hranire":["Stări","Sub hrănire","stare_sub_hranire"],
  "stare_iernare":["Stări","În iernare","stare_iernare"],
  "btn_plan_anual":["Tratamente","Tabul „Plan anual”","btn_plan_anual"],
  "sugestii_boala":["Sugestii","Semne de boală","sugestii_boala"],
  "sugestii_furtisag":["Sugestii","Furtișag","sugestii_furtisag"],
  "sugestii_botci":["Sugestii","Botci în stup","sugestii_botci"],
  "sugestii_faramatca":["Sugestii","Fără matcă și fără ouă","sugestii_faramatca"],
  "sugestii_matcanoua":["Sugestii","Matcă nouă în așteptare","sugestii_matcanoua"],
  "sugestii_plantrat":["Sugestii","Tratament recomandat","sugestii_plantrat"],
  "sugestii_hranire":["Sugestii","Hrănire","sugestii_hranire"],
  "sugestii_roire":["Sugestii","Risc de roire","sugestii_roire"],
  "sugestii_slab":["Sugestii","Familie slabă","sugestii_slab"],
  "sugestii_spatiu":["Sugestii","Stup plin","sugestii_spatiu"],
  "sugestii_matcaveche":["Sugestii","Matcă de 2 ani sau mai mult","sugestii_matcaveche"],
  "sugestii_roi":["Sugestii","Roiuri în stupină","sugestii_roi"],
  "sugestii_cules":["Sugestii","Cules în curs","sugestii_cules"],
  "sugestii_dupacules":["Sugestii","Imediat după cules","sugestii_dupacules"],
  "sugestii_pastoral":["Sugestii","Pastorală","sugestii_pastoral"],
  "sugestii_vreme":["Sugestii","Vremea săptămânii","sugestii_vreme"],
  "sugestii_iernare":["Sugestii","Stupi în iernare","sugestii_iernare"],
  "curs_bio":["Curs","Biologia albinei","curs_bio"],
  "curs_stu":["Curs","Stupi și unelte","curs_stu"],
  "curs_teh":["Curs","Lucrări în stupină","curs_teh"],
  "curs_hra":["Curs","Hrănire","curs_hra"],
  "curs_iar":["Curs","Iernare","curs_iar"],
  "curs_roi":["Curs","Roire și înmulțire","curs_roi"],
  "curs_mat":["Curs","Mătci","curs_mat"],
  "curs_flo":["Curs","Plante melifere și pastoral","curs_flo"],
  "curs_pro":["Curs","Produsele stupului","curs_pro"],
  "curs_bol":["Curs","Boli și dăunători","curs_bol"],
  "curs_leg":["Curs","Legislație și igienă","curs_leg"],
  "hrana_sirop_1_1":["Hrănire","Sirop 1:1","hrana_sirop_1_1"],
  "hrana_sirop_2_1":["Hrănire","Sirop 2:1","hrana_sirop_2_1"],
  "hrana_candy":["Hrănire","Candy / turte de zahăr","hrana_candy"],
  "hrana_apifonda":["Hrănire","Apifonda / fondant","hrana_apifonda"],
  "hrana_inlocuitor":["Hrănire","Înlocuitor de polen","hrana_inlocuitor"],
  "hrana_miere":["Hrănire","Miere","hrana_miere"],
  "hrana_altul":["Hrănire","Alt tip","hrana_altul"],
  "gol_stupi":["Pagini goale","Stupi — niciun stup (după ce ai avut)","gol_stupi"],
  "gol_cules":["Pagini goale","Cules — nicio extracție","gol_cules"],
  "gol_hranire":["Pagini goale","Hrănire — niciun stup","gol_hranire"],
  "gol_tratamente":["Pagini goale","Tratamente — niciun tratament","gol_tratamente"],
  "gol_pastorare":["Pagini goale","Pastorare — nicio pastorare","gol_pastorare"],
  "gol_calendar":["Pagini goale","Calendar — flora mea: nicio plantă găsită","gol_calendar"],
  "gol_genealogie":["Pagini goale","Genealogie — nicio matcă","gol_genealogie"],
  "gol_roiuri":["Pagini goale","Roiuri — niciun roi în formare","gol_roiuri"],
  "gol_sugestii":["Pagini goale","Sugestii — nicio situație deosebită","gol_sugestii"],
  "gol_curs":["Pagini goale","Curs — gata pe azi","gol_curs"],
  "gol_scan":["Pagini goale","Scanare — fără acces la cameră","gol_scan"],
  "gol_bun_venit":["Pagini goale","Bun venit — prima deschidere, fără stupi","gol_bun_venit"],
  "flori_rapita":["Plantele din Calendar","Rapiță","flori_rapita"],
  "flori_salcam":["Plantele din Calendar","Salcâm","flori_salcam"],
  "flori_tei":["Plantele din Calendar","Tei","flori_tei"],
  "flori_floarea":["Plantele din Calendar","Floarea-soarelui","flori_floarea"],
  "flori_cais":["Plantele din Calendar","Cais","flori_cais"],
  "flori_piersic":["Plantele din Calendar","Piersic","flori_piersic"],
  "flori_prun":["Plantele din Calendar","Prun","flori_prun"],
  "flori_cires":["Plantele din Calendar","Cireș","flori_cires"],
  "flori_visin":["Plantele din Calendar","Vișin","flori_visin"],
  "flori_par":["Plantele din Calendar","Păr","flori_par"],
  "flori_mar":["Plantele din Calendar","Măr (pomi fructiferi)","flori_mar"],
  "flori_gutui":["Plantele din Calendar","Gutui","flori_gutui"],
  "flori_trifoi":["Plantele din Calendar","Trifoi alb","flori_trifoi"],
  "flori_trifoih":["Plantele din Calendar","Trifoi hibrid","flori_trifoih"],
  "flori_facelia":["Plantele din Calendar","Facelia","flori_facelia"],
  "flori_lavanda":["Plantele din Calendar","Lavandă (levănțică)","flori_lavanda"],
  "gen_nod":["Genealogie","Căsuța unei mătci în arbore","gen_nod"],
  "emoji:🏠":["În locul emoji-urilor, în toată aplicația","🏠  stup","meniu_stupi"],
  "emoji:🐝":["În locul emoji-urilor, în toată aplicația","🐝  albină","curs_bio"],
  "emoji:🍯":["În locul emoji-urilor, în toată aplicația","🍯  miere","meniu_cules"],
  "emoji:📅":["În locul emoji-urilor, în toată aplicația","📅  calendar","meniu_calendar"],
  "emoji:🗓":["În locul emoji-urilor, în toată aplicația","🗓  calendar (plan)","meniu_calendar"],
  "emoji:👑":["În locul emoji-urilor, în toată aplicația","👑  matcă","btn_matca"],
  "emoji:📦":["În locul emoji-urilor, în toată aplicația","📦  magazie / cutie","stupi_cu_magazii"],
  "emoji:🕷":["În locul emoji-urilor, în toată aplicația","🕷  varroa","btn_varroa"],
  "emoji:❄":["În locul emoji-urilor, în toată aplicația","❄  iarnă","stare_iernare"],
  "emoji:💊":["În locul emoji-urilor, în toată aplicația","💊  tratament","stare_tratament"],
  "emoji:🍬":["În locul emoji-urilor, în toată aplicația","🍬  hrănire","stare_sub_hranire"],
  "emoji:🚚":["În locul emoji-urilor, în toată aplicația","🚚  pastoral","meniu_pastorare"],
  "emoji:🎙":["În locul emoji-urilor, în toată aplicația","🎙  voce","btn_voce"],
  "emoji:🎤":["În locul emoji-urilor, în toată aplicația","🎤  microfon","btn_voce"],
  "emoji:🩺":["În locul emoji-urilor, în toată aplicația","🩺  boală","stare_bolnav"],
  "emoji:📋":["În locul emoji-urilor, în toată aplicația","📋  fișă / listă","btn_fisa"],
  "emoji:🔍":["În locul emoji-urilor, în toată aplicația","🔍  inspecție","btn_inspectie"],
  "emoji:🔎":["În locul emoji-urilor, în toată aplicația","🔎  căutare","btn_inspectie"],
  "emoji:📖":["În locul emoji-urilor, în toată aplicația","📖  carte","meniu_sugestii"],
  "emoji:📚":["În locul emoji-urilor, în toată aplicația","📚  cărți","meniu_sugestii"],
  "emoji:🎓":["În locul emoji-urilor, în toată aplicația","🎓  curs","meniu_curs"],
  "emoji:⚡":["În locul emoji-urilor, în toată aplicația","⚡  mediu","stare_mediu"],
  "emoji:💪":["În locul emoji-urilor, în toată aplicația","💪  puternic","stare_puternic"],
  "emoji:📴":["În locul emoji-urilor, în toată aplicația","📴  fără semnal","stare_offline"],
  "emoji:🧬":["În locul emoji-urilor, în toată aplicația","🧬  linie genetică","meniu_genealogie"],
  "emoji:⚔":["În locul emoji-urilor, în toată aplicația","⚔  furtișag","sugestii_furtisag"],
  "emoji:🐣":["În locul emoji-urilor, în toată aplicația","🐣  roi","sugestii_roi"],
  "emoji:🔬":["În locul emoji-urilor, în toată aplicația","🔬  analiză","curs_bol"],
  "emoji:📜":["În locul emoji-urilor, în toată aplicația","📜  istoric / document","curs_leg"],
  "emoji:🌀":["În locul emoji-urilor, în toată aplicația","🌀  roire","curs_roi"],
  "emoji:🛠":["În locul emoji-urilor, în toată aplicația","🛠  lucrări","curs_teh"],
  "emoji:🫙":["În locul emoji-urilor, în toată aplicația","🫙  produse","curs_pro"],
  "emoji:🧺":["În locul emoji-urilor, în toată aplicația","🧺  după cules","sugestii_dupacules"],
  "emoji:📉":["În locul emoji-urilor, în toată aplicația","📉  scădere","sugestii_slab"],
  "emoji:👵":["În locul emoji-urilor, în toată aplicația","👵  matcă veche","sugestii_matcaveche"],
  "emoji:🦠":["În locul emoji-urilor, în toată aplicația","🦠  microb","curs_bol"]
};

var POZEDB=(function(){
  function pt(loc){var d=POZE_LOC[loc];return d&&POZE[d[2]]?d[2]:(POZE[loc]?loc:"");}
  function src(id){return POZE[id]?POZE_DIR+id+".webp":"";}
  return{
    catalog:function(){return Object.keys(POZE).map(function(id){return{id:id,n:POZE[id]};});},
    locuri:function(){return Object.keys(POZE_LOC).map(function(k){var x=POZE_LOC[k];return{loc:k,grup:x[0],nume:x[1],poza:x[2]};});},
    pt:pt,src:src,are:function(loc){return !!pt(loc);},nume:function(id){return POZE[id]||id;},
    folosita:function(id){return Object.keys(POZE_LOC).filter(function(k){return pt(k)===id;});}
  };
})();
if(typeof BM==="object")BM.poze=POZEDB;

// ── rendering ──
function icoOn(){return POZE_ON;}
// fallbacks are kept here (index in data-fb) so a picture that can't be loaded turns back into its emoji / icon
var ICO_FB=[""],_icoFbIx={},_icoBad={};   // _icoBad: picture URLs that could not be loaded in this session
function ico(loc,fallback,cls){
  if(!icoOn())return fallback||"";
  var id=POZEDB.pt(loc);if(!id||_icoBad[POZEDB.src(id)])return fallback||"";
  var fb=fallback||"",n=_icoFbIx[fb];if(n===undefined){n=ICO_FB.length;ICO_FB.push(fb);_icoFbIx[fb]=n;}
  return'<img class="ic'+(cls?" "+cls:"")+'" src="'+POZEDB.src(id)+'" data-fb="'+n+'" alt="" draggable="false">';
}
// ── A picture that failed to load ──
// On a phone the first open after an update still runs under the OLD service worker (it gives up after 3 s),
// and a slow network can drop a picture at any time. So every failed picture is asked for again — after
// 1.5 s, 4 s, 9 s and 20 s — and once more when a new service worker takes over. If it still isn't there,
// the place goes back to what it showed before the pictures (the emoji / the old icon), never a broken image.
var ICO_RETRY=[1500,4000,9000,20000];
function icoFail(im){
  var n=+(im.getAttribute("data-try")||0),base=(im.getAttribute("data-src0")||im.getAttribute("src")||"").split("?")[0];
  if(!base)return;
  im.setAttribute("data-src0",base);
  if(n>=ICO_RETRY.length){   // give up: back to the emoji / old icon
    _icoBad[base]=1;
    var p=im.parentNode;if(!p)return;
    if(im.classList.contains("ic-e")){_icoBusy=true;try{p.replaceChild(document.createTextNode(im.alt),im);}finally{_icoBusy=false;}return;}
    var fb=ICO_FB[+im.getAttribute("data-fb")||0]||"";
    if(fb){var t=document.createElement("template");t.innerHTML=fb;_icoBusy=true;try{p.replaceChild(t.content,im);}finally{_icoBusy=false;}}
    else im.style.visibility="hidden";
    return;
  }
  im.setAttribute("data-try",n+1);im.style.visibility="hidden";
  setTimeout(function(){if(im.isConnected)im.src=base+"?r="+(n+1);},ICO_RETRY[n]);
}
if(typeof document!=="undefined"){
  document.addEventListener("error",function(e){var im=e.target;if(im&&im.tagName==="IMG"&&im.classList&&im.classList.contains("ic"))icoFail(im);},true);
  document.addEventListener("load",function(e){var im=e.target;if(im&&im.tagName==="IMG"&&im.classList&&im.classList.contains("ic")&&im.style.visibility==="hidden"&&im.naturalWidth)im.style.visibility="";},true);
  // a new service worker has taken control → ask again for whatever is still missing
  if(typeof navigator!=="undefined"&&navigator.serviceWorker)navigator.serviceWorker.addEventListener("controllerchange",function(){
    _icoBad={};[].slice.call(document.querySelectorAll("img.ic[data-try]")).forEach(function(im){im.setAttribute("data-try","0");im.src=(im.getAttribute("data-src0")||im.src).split("?")[0]+"?c="+Date.now();});
  });
}
// ── Empty pages ──
// A page with no data yet shows a big picture above its message (place "gol_*" in POZE_LOC).
// No picture (POZE_ON=false, missing file) → the message as before, in its old box (cls), with its old emoji (emo).
function icoGol(loc,msg,cls,emo){
  var im=ico(loc,"");
  return im?'<div class="ic-empty">'+im+'<div>'+msg+'</div></div>':'<div class="'+(cls||"al ali")+'">'+(emo?emo+" ":"")+msg+'</div>';
}
// ── Honey plants (Calendar, Flora mea, Cules, plan) ──
// Each plant of js/plants.js can have its own picture: place "flori_<plant id>". Until it has one, its emoji (p.ic) stays.
function icoPl(p,cls){return p?ico("flori_"+p.id,p.ic||"🌼",cls||"ic-in"):"";}
// page id (nav.js) → menu place
var ICO_PG={hives:"stupi",treatments:"tratamente",settings:"setari"};
function icoPg(id,fa,cls){return ico("meniu_"+(ICO_PG[id]||id),'<i class="fas '+fa+'"'+(cls==="ic-h2"?' style="color:var(--gold)"':'')+'></i>',cls||"ic-nav");}
// hive model + material → place
function icoStup(h){var m=String(h&&h.mat||"").toLowerCase(),d=String(h&&h.mod||"").toLowerCase();
  return "stupi_"+(m.indexOf("polistiren")>=0||m.indexOf("polystyrene")>=0?"polistiren":m.indexOf("plastic")>=0?"plastic":d.indexOf("12")>=0&&d.indexOf("dadant")>=0?"dadant12":d.indexOf("dadant")>=0?"dadant10":d.indexOf("langstroth")>=0?"langstroth":"alt_model");}

// ── Emoji → picture, everywhere ──
// The pages are HTML strings full of emoji. The emoji that have a place "emoji:<x>" in POZE_LOC are swapped in the
// page itself: icoSwap() walks the TEXT nodes (never attributes, <option>, <textarea>, inputs, SVG) and puts an
// <img class="ic ic-e" alt="emoji"> in their place; a MutationObserver does the same for everything rendered later.
// POZE_ON=false → nothing is swapped.
var ICO_EMO=(function(){var o={};Object.keys(POZE_LOC).forEach(function(k){if(k.indexOf("emoji:")===0)o[k.slice(6)]=k;});return o;})();
var ICO_RX=new RegExp("("+Object.keys(ICO_EMO).join("|")+")\\uFE0F?","g"),ICO_SKIP={OPTION:1,SELECT:1,TEXTAREA:1,SCRIPT:1,STYLE:1,TITLE:1,INPUT:1,CANVAS:1},_icoObs=null,_icoBusy=false;
function icoSwapText(n){
  var p=n.parentNode;if(!p||ICO_SKIP[p.nodeName]||(p.namespaceURI&&p.namespaceURI.indexOf("svg")>=0)||(p.closest&&p.closest("[data-noico]")))return;
  var tx=n.nodeValue;ICO_RX.lastIndex=0;if(!ICO_RX.test(tx))return;ICO_RX.lastIndex=0;
  var okSrc=function(e){var u=POZEDB.src(POZEDB.pt(ICO_EMO[e]));return u&&!_icoBad[u]?u:"";};
  var fr=document.createDocumentFragment(),last=0,m;
  while((m=ICO_RX.exec(tx))){
    var u=okSrc(m[1]);if(!u)continue;   // picture known to be missing → the emoji stays
    if(m.index>last)fr.appendChild(document.createTextNode(tx.slice(last,m.index)));
    var im=document.createElement("img");im.className="ic ic-e";im.alt=m[0];im.draggable=false;im.src=u;fr.appendChild(im);
    last=m.index+m[0].length;
  }
  if(!last)return;
  if(last<tx.length)fr.appendChild(document.createTextNode(tx.slice(last)));
  p.replaceChild(fr,n);
}
function icoSwap(root){
  if(!root||!icoOn())return;
  if(root.nodeType===3){icoSwapText(root);return;}
  if(root.nodeType!==1||ICO_SKIP[root.nodeName])return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[],x;
  while((x=w.nextNode()))if(x.nodeValue&&x.nodeValue.length>1)a.push(x);
  _icoBusy=true;try{a.forEach(icoSwapText);}finally{_icoBusy=false;}
}
function icoRestore(){[].slice.call(document.querySelectorAll("img.ic-e")).forEach(function(im){im.parentNode.replaceChild(document.createTextNode(im.alt),im);});}
// called once the page is built (nav.js: buildNav)
function icoStart(){
  if(D&&D.settings&&(D.settings.poze||D.settings.icoPack!==undefined)){delete D.settings.poze;delete D.settings.icoPack;save(false);}   // settings of the trial versions v86–v89
  if(!_icoObs&&typeof MutationObserver!=="undefined"){
    _icoObs=new MutationObserver(function(ms){
      if(_icoBusy||!icoOn())return;
      for(var i=0;i<ms.length;i++){var ad=ms[i].addedNodes;for(var j=0;j<ad.length;j++)icoSwap(ad[j]);if(ms[i].type==="characterData")icoSwap(ms[i].target);}
    });
    _icoObs.observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(icoOn())icoSwap(document.body);else icoRestore();
}

// ═══════════════════════════════════════════
// Setări → Starea aplicației: which version runs on this phone and whether every picture got here
// (read-only; the only button asks the phone to download the pictures again)
// ═══════════════════════════════════════════
function pzStareHTML(){
  setTimeout(pzStare,0);
  return'<div class="c" style="margin-bottom:14px;"><div class="ct" data-noico>Starea aplicației</div>'
    +'<p class="bk-p">Aici vezi ce versiune rulează pe acest telefon și dacă au ajuns toate pozele. E de folos după ce pui o versiune nouă pe GitHub.</p>'
    +'<div id="pzStare" class="pz-st" data-noico>Verific…</div>'
    +'<div class="br" style="margin-top:12px;"><button class="btn" onclick="pzReia()">Descarcă din nou pozele</button><button class="btn gh" onclick="pzStare(true)">Verifică pe server</button></div></div>';
}
window.pzStare=function(server){
  var el=document.getElementById("pzStare");if(!el)return;
  var files=Object.keys(POZE).map(function(id){return POZE_DIR+id+".webp";}),row=function(a,b,cls){return'<div class="pz-sr"><span>'+a+'</span><b'+(cls?' class="'+cls+'"':'')+'>'+b+'</b></div>';};
  if(!window.caches||!navigator.serviceWorker){el.innerHTML=row("Lucru fără internet","indisponibil în acest browser","bad");return;}
  caches.keys().then(function(ks){
    ks=ks.filter(function(k){return k.indexOf("beemanager-")===0;}).sort();
    return Promise.all(files.map(function(f){return caches.match(f,{ignoreSearch:true}).then(function(r){return r&&r.ok?null:f;});})).then(function(miss){
      miss=miss.filter(Boolean);
      var ctl=navigator.serviceWorker.controller,h=row("Versiune pe telefon",ks.length?ks.map(function(k){return k.replace("beemanager-","");}).join(" + "):"neinstalată",ks.length===1?"":"bad")
        +(ks.length>1?'<div class="hv-ts">Sunt două versiuni: cea nouă nu a preluat încă. Închide aplicația de tot și deschide-o din nou.</div>':'')
        +row("Lucru fără internet",ctl?"pornit":"nepornit încă",ctl?"":"bad")
        +row("Poze în memoria telefonului",(files.length-miss.length)+" din "+files.length,miss.length?"bad":"ok");
      if(miss.length)h+='<div class="hv-ts" style="margin-top:6px;">Lipsesc din memorie: '+miss.map(function(f){return esc(f.replace(POZE_DIR,""));}).join(", ")+'</div>';
      el.innerHTML=h;
      if(!server||!miss.length){if(server)el.innerHTML+='<div class="hv-ts" style="margin-top:6px;">Toate pozele sunt pe telefon; nu e nimic de verificat pe server.</div>';return;}
      el.innerHTML+='<div class="hv-ts" id="pzSrv" style="margin-top:6px;">Verific pe server…</div>';
      Promise.all(miss.map(function(f){return fetch(f+"?v="+Date.now(),{cache:"no-store"}).then(function(r){return[f,r.status];},function(){return[f,0];});})).then(function(rs){
        var nf=rs.filter(function(x){return x[1]===404;}),er=rs.filter(function(x){return x[1]!==404&&x[1]!==200;}),s=document.getElementById("pzSrv");if(!s)return;
        s.innerHTML=(nf.length?'<b class="bad">Nu sunt pe server ('+nf.length+'):</b> '+nf.map(function(x){return esc(x[0]);}).join(", ")+'. Trebuie urcate pe GitHub, în folderul img/ico.':'')
          +(er.length?(nf.length?'<br>':'')+'Nu am putut verifica '+er.length+' (rețea).':'')
          +(!nf.length&&!er.length?'Toate sunt pe server. Apasă „Descarcă din nou pozele”.':'');
      });
    });
  }).catch(function(){el.innerHTML=row("Stare","nu am putut citi memoria","bad");});
};
window.pzReia=function(){
  _icoBad={};
  var c=navigator.serviceWorker&&navigator.serviceWorker.controller;
  if(!c){toast("Lucrul fără internet nu e pornit încă. Închide și redeschide aplicația","⚠️");return;}
  c.postMessage("pics");toast("Descarc pozele…","⏳");
  setTimeout(function(){pzStare();},6000);setTimeout(function(){pzStare();buildNav();},15000);
};
