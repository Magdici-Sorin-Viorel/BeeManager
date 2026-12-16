// BeeManager Pro — carti.js
// 📚 SUGESTII — a page of its own: what the beekeeping books say about the situation THIS apiary is in today.
// Nothing is random. Every time the page is drawn the engine goes through the same steps:
//   1. the date (month) and the period the colonies are in
//   2. the temperature now and the 7-day forecast
//   3. every hive: wintering or not, the last inspection and the ones before it (brood, queen cells, queen, space,
//      stores, disease signs, robbing), feedings and treatments in progress or planned, varroa counts, trips
//   4. from these it names the SITUATIONS found (e.g. „Hrănire în curs”, „Botci la Stupul 3”, „Zile calde de iarnă”)
//   5. for each situation it takes from the knowledge base (js/kb.js) the rules that belong to it and are valid now
//      (month, weather window, hive conditions) and keeps the best 2–3: the rule tied directly to what was found
//      first, then the ones said by the most books
// The knowledge base: rules taken from the user's 19 books + a few modern public sources (marked 🌐), each with its source.
//
// BM.carti     carti() · carte(id) · reguli({tema, carte, tip, text}) · regula(k) · teme() · numar()
// BM.sugestii  azi()                the analysis of today: {data, luna, perioada, vreme, stupi, situatii[], peStupi[]}
//              pornite()            is the page on (Setări → Sugestii)
//              ascunde(k)           „gata” for today
//              opreste(k) / reporneste()   never show a rule again / show them all again
//              stareStup(h)         what the engine believes about a hive
// Settings: D.settings.kb = {on, ascuns {key: day}, fara {key: 1}}

var KB_TEME={iernare:"❄️ Iernare",primavara:"🌱 Primăvară",hranire:"🍬 Hrănire",roire:"🐝 Roire",inmultire:"➗ Înmulțire",matca:"👑 Matcă",puiet:"🥚 Puiet",spatiu:"📦 Spațiu",cules:"🍯 Cules",
  varroa:"🕷️ Varroa",boli:"🩺 Boli",natural:"🌿 Remedii naturale",furtisag:"⚔️ Furtișag",unire:"🤝 Unire",apa:"💧 Apă",ceara:"🕯️ Faguri și ceară",igiena:"🧽 Igienă",pastoral:"🚚 Pastoral",polenizare:"🌸 Polenizare",general:"📌 Generale"};
var KB_TIP={lucrare:{n:"De făcut",i:"🛠️",u:2},atentie:{n:"Fii atent",i:"⚠️",u:3},natural:{n:"Alternativă naturală",i:"🌿",u:1},info:{n:"Bine de știut",i:"💡",u:1}};
var KB_PER_SIT=3;      // rules shown for a situation (the rest under „mai multe”)
// how many different sources say a rule (a book cited twice, for two pages, counts once)
function kbBooks(r){if(r._nb)return r._nb;var o={};r.src.forEach(function(x){o[x[0]]=1;});return r._nb=Object.keys(o).length;}

var CARTI=(function(){
  var R=typeof KB_REGULI!=="undefined"?KB_REGULI:[],B=typeof KB_CARTI!=="undefined"?KB_CARTI:[];
  var byK={},byB={};R.forEach(function(r){byK[r.k]=r;});B.forEach(function(b){byB[b.id]=b;});
  var cfg=function(){var s=D.settings.kb;if(!s||typeof s!=="object")s=D.settings.kb={};return s;};
  var today=function(){return todayISO();};

  // ── the library ──
  var reguli=function(f){f=f||{};var q=f.text?String(f.text).toLowerCase():"";
    return R.filter(function(r){
      if(f.tema&&r.te!==f.tema)return false;
      if(f.tip&&r.tip!==f.tip)return false;
      if(f.carte&&!r.src.some(function(s){return s[0]===f.carte;}))return false;
      if(q&&(r.t+" "+r.s+" "+(r.d||"")).toLowerCase().indexOf(q)<0)return false;
      return true;});};
  var teme=function(){var n={};R.forEach(function(r){n[r.te]=(n[r.te]||0)+1;});
    return Object.keys(KB_TEME).filter(function(k){return n[k];}).map(function(k){return{id:k,nume:KB_TEME[k],n:n[k]};});};
  // a rule that has only modern public sources (none of the user's books)
  var modern=function(r){return r.src.every(function(s){return byB[s[0]]&&byB[s[0]].m;});};

  // ── what the engine believes about one hive (from the hive's own data; nothing is asked) ──
  var _fl={};     // flora per place, computed once per analysis
  var floraOf=function(hid){
    var cx=flCtxOfHive(hid),id=cx&&cx.id||"home";if(_fl[id])return _fl[id];
    var o={cules:null,dupa:false,urmeaza:null};
    try{flWith(cx,function(){
      var c=FLORA.culesCurent();o.cules=c?c.n:null;
      var nx=FLORA.urmeaza().filter(function(x){return x.principal&&x.inZile<=10;})[0];o.urmeaza=nx?{nume:nx.nume,inZile:nx.inZile}:null;
      if(!c){var td=today();o.dupa=FLORA.principale().some(function(p){var s=FLORA.stare(p.id);if(!s||!s.sfarsit||s.sfarsit>=td)return false;var d=hvDaysSince(s.sfarsit);return d>=0&&d<=14;});}
    });}catch(e){}
    return _fl[id]=o;
  };
  var stareStup=function(h){
    var td=today(),m=parseInt(td.slice(5,7)),yr=parseInt(td.slice(0,4));
    var nuc=hvIsNuc(h),win=!!hvWinterState(h),cap1=hvCap1(h),fB=parseInt(h.fB)||0;
    var all=hvInsps(h.id).filter(function(i){return i.date<=td;}),ins=all.filter(function(i){return !i.winterMode&&!i.transfer;}),li=ins[0],age=li?hvDaysSince(li.date):null;
    var recent=age!=null&&age<=30,season=m>=3&&m<=9&&!win;
    var q=hqCurrent(h.id),fl=floraOf(h.id),P=ins.length?SFATURI.provizii(h):null;
    var newQ=null;try{newQ=devQueenState(h.id,td);}catch(e){}
    var lastAny=all[0];
    return{
      iernare:win,roi:nuc,areDate:!!ins.length,recent:recent,puiet:recent?fB:null,
      ultima:lastAny?lastAny.date:null,ultimaZile:lastAny?hvDaysSince(lastAny.date):null,
      puternic:!nuc&&season&&recent&&fB>=Math.round(cap1*0.7),
      slab:!nuc&&season&&recent&&fB<=Math.round(cap1*0.3),
      plin:!win&&recent&&hvCap(h)-hvTotal(h)<=1,
      faraMagazie:!nuc&&!win&&!(h.mags||[]).length,
      botci:!!(li&&age<=14&&li.botci&&li.botciAction!=="removed"),
      botciScoase:!!(li&&age<=14&&li.botci&&li.botciAction==="removed"),
      faraMatca:!!(season&&recent&&li&&!li.qSeen&&!li.eggs&&!newQ),
      matcaNoua:!!newQ,
      matcaVeche:!!(q&&q.yr&&yr-parseInt(q.yr)>=2),
      boala:!!(li&&age<=30&&li.boala),
      furtisag:!!(li&&age<=14&&li.furt),
      provizii:P?P.kg:null,proviziiLipsa:P&&((P.sezon&&P.lipsa>=2)||(win&&P.kg<8))?P.lipsa:0,
      cules:!win&&!!fl.cules,culesNume:fl.cules,urmeaza:!win?fl.urmeaza:null,
      faraCules:!win&&!fl.cules&&m>=3&&m<=10,dupaCules:!win&&fl.dupa,
      multietajat:/multietaj|langstroth/i.test(String(h.mod||"")),
      faraPuiet:(win&&(m>=11||m<=1))||(recent&&!nuc&&fB===0)
    };
  };
  // conditions about a hive (the others are about the weather)
  var HK={multietajat:1,iernare:1,roi:1,puternic:1,slab:1,plin:1,faraMagazie:1,botci:1,faraMatca:1,matcaVeche:1,proviziiSubKg:1,cules:1,faraCules:1,dupaCules:1,faraPuiet:1,puietSub:1,puietPeste:1,boala:1,furtisag:1};
  var hiveOK=function(S,k,v,nuc){
    if(k==="proviziiSubKg")return S.provizii!=null&&S.provizii<(nuc?v*0.45:v);
    if(k==="puietSub")return S.puiet!=null&&S.puiet<v;
    if(k==="puietPeste")return S.puiet!=null&&S.puiet>=v;
    if(k==="botci")return !!(S.botci||S.botciScoase)===!!v;
    return !!S[k]===!!v;
  };
  var DOW=["duminică","luni","marți","miercuri","joi","vineri","sâmbătă"];
  var wxDays=function(w,days){
    return days.filter(function(d){
      if(w.tmaxPeste!=null&&!(d.tmax>=w.tmaxPeste))return false;
      if(w.tmaxSub!=null&&!(d.tmax<w.tmaxSub))return false;
      if(w.tminSub!=null&&!(d.tmin<w.tminSub))return false;
      if(w.ploaie!=null&&(d.prec>=1)!==!!w.ploaie)return false;
      return true;});
  };
  // the period of the year for the colonies
  var perioada=function(m,hs){
    var win=hs.some(function(x){return x.S.iernare;}),cules=hs.filter(function(x){return x.S.cules;})[0],dupa=hs.some(function(x){return x.S.dupaCules;});
    if(m>=11||m<=1)return{id:"iarna",ico:"❄️",t:"Iernare",d:"Familiile stau în ghem; nu se deschid stupii."};
    if(m===2||(m===3&&win))return{id:"iesire",ico:"🌤️",t:"Ieșirea din iarnă",d:"Începe puietul; urmează zborul de curățire și primul control."};
    if(cules)return{id:"cules",ico:"🍯",t:"Cules ("+cules.S.culesNume.toLowerCase()+")",d:"E cules principal în curs."};
    if(m>=3&&m<=5)return{id:"primavara",ico:"🌱",t:"Dezvoltarea de primăvară",d:"Familiile cresc pentru culesul principal."};
    if(m>=6&&m<=7)return{id:"vara",ico:"☀️",t:dupa?"După cules":"Vară",d:"Roire, culesuri de vară, mătci."};
    return{id:"toamna",ico:"🍂",t:"Pregătirea de iernare",d:"Se cresc albinele de iarnă și se fac proviziile."};
  };

  // ── 🔎 today's analysis ──
  var azi=function(){
    _fl={};
    var td=today(),m=parseInt(td.slice(5,7)),c=cfg(),off=c.ascuns||{},never=c.fara||{};
    var days=(D.weather&&D.weather.days||[]).filter(function(d){return d.d>=td;}).slice(0,7);
    var dAzi=days.filter(function(d){return d.d===td;});   // suggestions are about today: a weather window must be open today, not later in the week
    var hs=BM.stupi.randuri().map(function(h){return{h:h,S:stareStup(h),nuc:hvIsNuc(h)};});
    var per=perioada(m,hs);
    var nm=function(l){return l.map(function(x){return{id:x.h.id,nume:x.h.name};});};
    var pick=function(fn){return hs.filter(function(x){return fn(x.S,x.h);});};

    // 1 ─ the rules valid today, each with the hives it fits and the weather days in its window
    var valid=[];
    R.forEach(function(r){
      if(never[r.k])return;
      var afara=!!(r.l&&r.l.length&&r.l.indexOf(m)<0);     // out of its months: kept only for what an inspection found (queen cells in March still need an answer)
      var w=r.w||{},keys=Object.keys(w),hk=keys.filter(function(k){return HK[k];}),wk=keys.filter(function(k){return !HK[k];});
      var fit=hk.length?hs.filter(function(x){return hk.every(function(k){return hiveOK(x.S,k,w[k],x.nuc);});}):null;
      if(fit&&!fit.length)return;
      var zile=[],noFc=false;
      if(wk.length){
        if(!days.length){if(w.tminSub!=null||w.ploaie!=null)return;noFc=true;}
        else{zile=wxDays(w,dAzi);if(!zile.length)return;}
      }
      if(afara&&!hk.length&&["roire","furtisag","boli","matca","unire"].indexOf(r.te)<0)return;
      valid.push({k:r.k,r:r,fit:fit,hk:hk,afara:afara,
        zile:zile.map(function(d){return{data:d.d,zi:d.d===td?"azi":DOW[new Date(d.d+"T12:00:00").getDay()],tmax:d.tmax,tmin:d.tmin};}),faraPrognoza:noFc,ascuns:off[r.k]===td});
    });

    // 2 ─ the situations found. {id, ico, t, de (what was found), stupi, sel(rule) → belongs here, key (condition that names it)}
    var S=[],add=function(o){if(o)S.push(o);};
    var names=function(l){var n=l.slice(0,3).map(function(x){return x.h.name;}).join(", ");return n+(l.length>3?" și încă "+(l.length-3):"");};
    var te=function(){var a=arguments;return function(r){for(var i=0;i<a.length;i++)if(r.te===a[i])return true;return false;};};
    var l;
    l=pick(function(s){return s.boala;});
    if(l.length)add({id:"boala",ico:"🩺",urg:3,t:"Semne de boală",de:"Ai bifat „semne de boală” la ultima inspecție: "+names(l)+".",stupi:l,key:"boala",sel:function(r){return r.te==="boli"||r.te==="igiena"||(r.w&&r.w.boala);}});
    l=pick(function(s){return s.furtisag;});
    if(l.length)add({id:"furtisag",ico:"⚔️",urg:3,t:"Furtișag",de:"Ai bifat „furtișag” la ultima inspecție: "+names(l)+".",stupi:l,key:"furtisag",sel:te("furtisag")});
    l=pick(function(s){return s.botci||s.botciScoase;});
    if(l.length)add({id:"botci",ico:"👑",urg:3,t:"Botci în stup",de:"La ultima inspecție ai notat botci: "+names(l)+(l.some(function(x){return x.S.botciScoase;})?" (la unele le-ai scos).":"."),stupi:l,key:"botci",sel:function(r){return(r.w&&r.w.botci)||r.te==="roire";}});
    l=pick(function(s){return s.faraMatca;});
    if(l.length)add({id:"faramatca",ico:"❓",urg:3,t:"Fără matcă văzută și fără ouă",de:"La ultima inspecție nu ai văzut nici matcă, nici ouă: "+names(l)+".",stupi:l,key:"faraMatca",sel:function(r){return(r.w&&r.w.faraMatca)||(r.te==="matca"&&/orfan|test|bezmet|ouatoare|agitate|trantori/.test(r.k))||r.te==="unire";}});
    l=pick(function(s){return s.matcaNoua;});
    if(l.length)add({id:"matcanoua",ico:"👑",urg:2,t:"Matcă nouă în așteptare",de:"Aștepți împerecherea sau ponta unei mătci noi: "+names(l)+".",stupi:l,sel:function(r){return r.te==="matca"&&/introduc|neimperech|verifica|botca|orfana_lunga|dupa_2_3/.test(r.k);}});
    // 🧪 every treatment planned, in progress or just ended: what its substance leaves in honey and wax, and how to keep them apart
    var REZ=typeof KB_REZ!=="undefined"?KB_REZ:[],rezG={},rezO=[];
    BM.tratamente.randuri().forEach(function(tr){
      if(!tr.date||!tr.product)return;
      var plan=trIsPlanned(tr,td),st=plan?(hvDaysSince(tr.date)>=-10?"plan":""):(tr.endDate&&tr.endDate<td)||tr.done?(hvDaysSince(tr.endDate||tr.date)<=30?"gata":""):"curs";
      if(!st)return;
      var z=REZ.filter(function(x){return new RegExp(x.re,"i").test(tr.product);})[0]||{id:"alt:"+tr.product.toLowerCase(),nume:trShort(tr)||tr.product,necunoscut:true};
      if(!rezG[z.id]){rezG[z.id]={z:z,tr:[],ids:{}};rezO.push(z.id);}
      var g=rezG[z.id];g.tr.push({tr:tr,st:st});
      hs.forEach(function(x){if(!tr.hiveId||tr.hiveId===x.h.id)g.ids[x.h.id]=1;});
    });
    rezO.forEach(function(id){
      var g=rezG[id],z=g.z,hl=hs.filter(function(x){return g.ids[x.h.id];});
      var stt=g.tr.some(function(x){return x.st==="curs";})?"în curs":g.tr.some(function(x){return x.st==="plan";})?"planificat":"încheiat de curând";
      var first=g.tr.map(function(x){return x.tr.date;}).sort()[0],lastE=g.tr.map(function(x){return x.tr.endDate||"";}).sort().pop();
      var mags=hl.filter(function(x){return(x.h.mags||[]).length;});
      add({id:"rez_"+id.replace(/[^a-z0-9]/g,"_"),ico:"🧪",urg:z.nivel===3||(mags.length&&z.nivel!==1)?3:2,t:"Tratament "+stt+": "+(z.necunoscut?z.nume:z.nume.split(" (")[0])+" — mierea și fagurii",
        de:"Din Tratamente / inspecție: "+g.tr.map(function(x){return trShort(x.tr)||x.tr.product;}).filter(function(v,i,a){return a.indexOf(v)===i;}).slice(0,2).join(", ")+", "+(stt==="planificat"?"pe "+devFmt(first):"din "+devFmt(first)+(lastE?" până pe "+devFmt(lastE):""))+" · "+(hl.length===hs.length?"toți stupii":names(hl))+".",
        stupi:hl,rez:{z:z,magazii:nm(mags),stare:stt,de:first,pana:lastE||null},sel:function(){return false;}});
    });
    // 📅 a treatment from the recommended yearly plan is near (plantrat.js) — the beekeeper decides
    if(BM.planTratament){
      var ptK={},ptS=null,ptL=hs.filter(function(x){var a=BM.planTratament.apropiate(x.h);if(!a.length)return false;ptS=ptS||a[0];a.forEach(function(st){ptK[st.k]=1;(st.opt||[]).forEach(function(o){ptK[o.k]=1;});});return true;});
      if(ptL.length)add({id:"plantrat",ico:"📅",urg:2,t:"Tratament recomandat: "+ptS.t.toLowerCase(),de:(ptS.stare==="acum"?"Fereastra din planul anual e deschisă":"În "+ptS.inZile+" zile începe fereastra din planul anual")+" ("+devFmt(ptS.de)+" – "+devFmt(ptS.pana)+") pentru "+names(ptL)+". Planul întreg e la Tratamente → Plan anual; tu hotărăști dacă îl planifici.",stupi:ptL,fix:ptK,sel:function(r){return !!ptK[r.k];}});
    }
    // varroa: counts over the threshold, treatments in progress / planned soon
    var vr=hs.filter(function(x){var v=SFATURI.varroa(x.h);return v&&v.nivel!=="ok";});
    var trs=BM.tratamente.randuri().filter(function(tr){return tr.date&&trIsVarroa(tr);});
    var trAct=trs.filter(function(tr){return !trIsPlanned(tr,td)&&tr.date<=td&&!tr.done&&(!tr.endDate||tr.endDate>=td);});
    var trPl=trs.filter(function(tr){return trIsPlanned(tr,td)&&hvDaysSince(tr.date)>=-10;});
    if(vr.length||trAct.length||trPl.length){
      var why=[];if(vr.length)why.push("numărătoare peste prag la "+names(vr));
      if(trAct.length)why.push("tratament în curs ("+trAct.map(function(x){return trShort(x)||"tratament";}).slice(0,2).join(", ")+")");
      if(trPl.length)why.push("tratament planificat pe "+devFmt(trPl[0].date));
      add({id:"varroa",ico:"🕷️",urg:vr.length?3:2,t:"Varroa",de:cap(why.join("; "))+".",stupi:vr,sel:te("varroa")});
    }
    // feeding in progress / planned in the next days
    var fdA=hs.filter(function(x){return fdActiveFor(x.h.id).length;}),fdP=hs.filter(function(x){var p=fdPlannedFor(x.h.id)[0];return p&&hvDaysSince(p.date)>=-3;});
    if(fdA.length||fdP.length){
      var kinds={};fdA.forEach(function(x){fdActiveFor(x.h.id).forEach(function(f){kinds[fdTypeShort(f)]=1;});});
      add({id:"hranire",ico:"🍬",urg:2,t:"Hrănire "+(fdA.length?"în curs":"planificată"),de:(fdA.length?"Hrănești acum "+names(fdA)+(Object.keys(kinds).length?" ("+Object.keys(kinds).slice(0,2).join(", ").toLowerCase()+")":""):"Ai hrănire planificată la "+names(fdP))+".",stupi:fdA.length?fdA:fdP,
        sel:function(r){return r.te==="hranire"||(r.te==="natural"&&/sirop|turt|ceai|suc|pasta|zer|lapte|cuisoare|infuzie|otet|plante_la/.test(r.k));}});
    }
    l=pick(function(s){return s.proviziiLipsa>0;});
    if(l.length)add({id:"provizii",ico:"🍯",urg:m>=10||m<=3?3:2,t:"Provizii puține",de:"După ramele cu miere notate, au prea puține provizii: "+names(l)+".",stupi:l,key:"proviziiSubKg",
      sel:function(r){return(r.w&&r.w.proviziiSubKg!=null)||/provizi|completare|necesar_miere|foame|turta_zahar|fara_hrana|fagure_miere|miere_minima|consum_iarna|evaluare_miere|un_kg_zahar|sirop_plus|sirop_max/.test(r.k);}});
    l=hs.filter(function(x){var r=SFATURI.roire(x.h);return r&&r.nivel&&!x.S.botci&&!x.S.botciScoase;});
    if(l.length)add({id:"roire",ico:"🐝",urg:2,t:"Risc de roire",de:"Familii puternice, pline, în sezonul roitului: "+names(l)+".",stupi:l,key:"puternic",sel:function(r){return r.te==="roire"||(r.w&&r.w.puternic&&(r.te==="spatiu"||r.te==="inmultire"));}});
    l=hs.filter(function(x){return x.S.slab||SFATURI.tendinta(x.h);});
    if(l.length)add({id:"slab",ico:"📉",urg:2,t:"Familie slabă sau în scădere",de:"Puiet puțin față de mărimea stupului sau în scădere de la o inspecție la alta: "+names(l)+".",stupi:l,key:"slab",sel:function(r){return(r.w&&r.w.slab)||r.te==="unire"||/slab|intarire|doar_familii|matca_dupa_puiet/.test(r.k);}});
    l=hs.filter(function(x){return x.S.plin||SFATURI.spatiu(x.h);});
    if(l.length&&m>=3&&m<=9)add({id:"spatiu",ico:"📦",urg:2,t:"Stup plin",de:"Mai e cel mult o ramă liberă: "+names(l)+".",stupi:l,key:"plin",sel:function(r){return r.te==="spatiu"||(r.w&&(r.w.plin||r.w.puietPeste!=null));}});
    l=pick(function(s){return s.matcaVeche;});
    if(l.length&&m>=4&&m<=9)add({id:"matcaveche",ico:"👵",urg:1,t:"Matcă de 2 ani sau mai mult",de:"După anul reginei: "+names(l)+".",stupi:l,key:"matcaVeche",sel:function(r){return(r.w&&r.w.matcaVeche)||(r.te==="matca"&&/schimb|criterii|toamna|introduc/.test(r.k));}});
    l=pick(function(s){return s.roi;});
    if(l.length)add({id:"roi",ico:"🐣",urg:1,t:"Roiuri în stupină",de:"Ai "+l.length+" "+(l.length===1?"roi":"roiuri")+": "+names(l)+".",stupi:l,key:"roi",sel:function(r){return(r.w&&r.w.roi)||(r.te==="inmultire"&&/roi_/.test(r.k));}});
    var cu=hs.filter(function(x){return x.S.cules;}),ur=hs.filter(function(x){return x.S.urmeaza;});
    if(cu.length)add({id:"cules",ico:"🍯",urg:2,t:"Cules în curs: "+cu[0].S.culesNume.toLowerCase(),de:"După calendarul de înflorire de la vatra stupilor, e cules principal acum.",stupi:[],key:"cules",sel:function(r){return r.te==="cules"||(r.w&&r.w.cules);}});
    else if(ur.length)add({id:"cules",ico:"🌸",urg:2,t:ur[0].S.urmeaza.nume+" începe în "+ur[0].S.urmeaza.inZile+" "+(ur[0].S.urmeaza.inZile===1?"zi":"zile"),de:"Urmează un cules principal: e momentul pregătirii.",stupi:[],sel:function(r){return r.te==="cules"||/spatiu_cules|faguri_recolta|stop_hranire|uniformizare|gratie_cu_8|cantar|al_treilea|magazin/.test(r.k);}});
    if(hs.some(function(x){return x.S.dupaCules;}))add({id:"dupacules",ico:"🧺",urg:2,t:"Imediat după cules",de:"Un cules principal s-a încheiat în ultimele două săptămâni.",stupi:[],key:"dupaCules",sel:function(r){return r.w&&r.w.dupaCules;}});
    var trips=BM.pastorala.randuri().filter(function(p){return p.startDate&&!p.endDate&&hvDaysSince(p.startDate)>=-14&&(pActive(p)||p.startDate>td);});
    if(trips.length)add({id:"pastoral",ico:"🚚",urg:1,t:"Pastorală "+(trips[0].startDate>td?"planificată":"în curs"),de:(trips[0].startDate>td?"Pleci pe "+devFmt(trips[0].startDate):"Ai stupi plecați")+(trips[0].location?" — "+trips[0].location:"")+".",stupi:[],sel:function(r){return r.te==="pastoral"||r.te==="polenizare"||/mutare_stup|stropiri|neonic/.test(r.k);}});
    // weather: the rules that have a weather window open this week
    if(dAzi.length){
      var tmx=dAzi[0].tmax,tmn=dAzi[0].tmin;
      add({id:"vreme",ico:"🌡️",urg:1,t:"Vremea de azi",de:"Azi: maxima "+tmx+" °C, minima "+tmn+" °C"+(dAzi[0].prec>=1?", cu ploaie":"")+".",stupi:[],wx:true,sel:function(r,v){return v.zile.length>0;}});
    }
    l=pick(function(s){return s.iernare;});
    if(l.length)add({id:"iernare",ico:"❄️",urg:1,t:"Stupi în iernare",de:l.length+" "+(l.length===1?"stup e":"stupi sunt")+" în iernare: "+names(l)+".",stupi:l,key:"iernare",sel:function(r){return r.te==="iernare"||(r.w&&r.w.iernare);}});
    add({id:"perioada",ico:per.ico,urg:1,t:"Perioada: "+per.t.toLowerCase(),de:per.d+" Lucrările de sezon pe care cărțile le pun în luna aceasta.",stupi:[],per:true,sel:function(r){return !!(r.l&&r.l.length);}});

    // 3 ─ for each situation: its rules, best first; a rule is shown once, under the first situation that claims it
    var taken={};
    S.forEach(function(s){
      var ids={};s.stupi.forEach(function(x){ids[x.h.id]=1;});
      var cand=valid.filter(function(v){
        if(taken[v.k]||!s.sel(v.r,v))return false;
        if(v.afara&&s.urg<3)return false;
        if(v.fit&&s.stupi.length&&!v.fit.some(function(x){return ids[x.h.id];}))return false;   // fits other hives, not the ones in this situation
        if(s.per&&v.r.tip==="info"&&kbBooks(v.r)<2)return false;
        return true;});
      // rules a situation names itself (the yearly treatment plan) are shown even outside their usual month / hive conditions
      if(s.fix)Object.keys(s.fix).forEach(function(k){
        if(taken[k]||cand.some(function(v){return v.k===k;}))return;var r=BM.carti.regula(k);
        if(r)cand.push({k:k,r:r,fit:null,hk:[],afara:false,zile:[],ascuns:false});});
      cand.forEach(function(v){
        var r=v.r,n=kbBooks(r);
        v.scor=(s.key&&r.w&&r.w[s.key]!=null?40:0)                       // tied to exactly what was found
          +Math.min(30,n*6)                                              // said by several books
          +(r.tip==="lucrare"||r.tip==="atentie"?10:r.tip==="natural"?6:2)
          +(v.zile.length?8:0)                                           // the weather is right this week
          +(r.l?(r.l.length<=2?6:r.l.length<=4?3:0):0)
          -(v.afara?25:0);                                               // a rule of another month comes after the ones of this month                  // a work of this very month
      });
      cand.sort(function(a,b){return b.scor-a.scor||(a.k<b.k?-1:1);});
      var vis=cand.filter(function(v){return !v.ascuns;});
      // a rule with no month, no hive condition and no weather window is general knowledge, not something about today:
      // it is offered up front only for a problem found at inspection (urg 3) or when the situation names it itself;
      // otherwise it waits under „Mai multe”
      var deAzi=vis.filter(function(v){return s.urg>=3||(s.fix&&s.fix[v.k])||(v.r.l&&v.r.l.length)||v.hk.length||v.zile.length;});
      var top=deAzi.slice(0,KB_PER_SIT);
      // a natural alternative is always offered when the books have one for this situation today
      if(!top.some(function(v){return v.r.tip==="natural";})){var nat=deAzi.filter(function(v){return v.r.tip==="natural";})[0];if(nat)top.push(nat);}
      s.sfaturi=top;s.rest=vis.filter(function(v){return top.indexOf(v)<0;});
      top.forEach(function(v){taken[v.k]=1;});
      s.stupi=nm(s.stupi);
    });
    var sit=S.filter(function(s){return s.sfaturi.length||s.rez;}).sort(function(a,b){return b.urg-a.urg;});

    // 4 ─ the same advice seen from each hive
    var peStupi=hs.map(function(x){
      var mine=sit.filter(function(s){return s.stupi.some(function(y){return y.id===x.h.id;});});
      var sf=[];mine.forEach(function(s){s.sfaturi.forEach(function(v){if(sf.length<5&&sf.indexOf(v)<0&&(!v.fit||v.fit.indexOf(x)>=0))sf.push(v);});});
      return{id:x.h.id,nume:x.h.name,stare:x.S,situatii:mine.map(function(s){return{id:s.id,ico:s.ico,t:s.t};}),sfaturi:sf};
    });
    var st=sit.filter(function(s){return !s.stupi.length;}),sfS=[];
    st.forEach(function(s){s.sfaturi.forEach(function(v){if(sfS.indexOf(v)<0)sfS.push(v);});});

    var last=hs.map(function(x){return x.S.ultima;}).filter(Boolean).sort().pop()||null;
    return{data:td,luna:m,perioada:per,
      vreme:{acum:D.weather&&D.weather.temp!=null?D.weather.temp:null,zile:days.length,
        max:days.length?Math.max.apply(null,days.map(function(d){return d.tmax;})):null,min:days.length?Math.min.apply(null,days.map(function(d){return d.tmin;})):null},
      stupi:{total:hs.length,iernare:hs.filter(function(x){return x.S.iernare;}).length,roiuri:hs.filter(function(x){return x.nuc;}).length,ultimaInspectie:last,
        hraniri:fdA.length,tratamente:trAct.length,planificate:trPl.length},
      reguliValabile:valid.filter(function(v){return !v.afara;}).length,situatii:sit,peStupi:peStupi,stupina:{situatii:st.map(function(s){return{id:s.id,ico:s.ico,t:s.t};}),sfaturi:sfS}};
  };

  var ascunde=function(k){var c=cfg(),td=today();if(!c.ascuns)c.ascuns={};Object.keys(c.ascuns).forEach(function(x){if(c.ascuns[x]!==td)delete c.ascuns[x];});c.ascuns[k]=td;save(false);};
  var opreste=function(k){var c=cfg();if(!c.fara)c.fara={};c.fara[k]=1;save(false);};
  var reporneste=function(){var c=cfg();delete c.fara;delete c.ascuns;save(false);};

  return{
    carti:{carti:function(){return B.slice();},carte:function(id){return byB[id]||null;},reguli:reguli,regula:function(k){return byK[k]||null;},teme:teme,numar:function(){return R.length;},eModerna:modern},
    sugestii:{azi:azi,pornite:function(){return cfg().on!==false;},setari:cfg,ascunde:ascunde,opreste:opreste,reporneste:reporneste,stareStup:stareStup}
  };
})();
if(typeof BM==="object"&&BM){BM.carti=CARTI.carti;BM.sugestii=CARTI.sugestii;}

// ═══════════════════════════════════════════
// DISPLAY — the Sugestii page
// ═══════════════════════════════════════════
var _kbTab="sit",_kbMore={},_kbTema="",_kbQ="",_kbA=null;
var KB_MON=["ian","feb","mar","apr","mai","iun","iul","aug","sep","oct","noi","dec"];
// where a rule comes from — only that, no book names or pages (they take room for nothing)
function kbFrom(r){var mine=false,mo=false;r.src.forEach(function(s){var b=BM.carti.carte(s[0]);if(b&&b.m)mo=true;else mine=true;});
  return mine&&mo?"📖 din cărțile tale · 🌐 și din alte surse":mo?"🌐 din alte surse":"📖 din cărțile tale";}
function kbWho(v){
  if(v.fit&&v.fit.length){var nm=v.fit.slice(0,3).map(function(x){return x.h.name;}).join(", ");return nm+(v.fit.length>3?" …":"");}
  return"";}
function kbWhen(v){
  if(v.zile.length)return"vreme potrivită: "+v.zile.slice(0,4).map(function(d){return d.zi;}).join(", ");
  return v.faraPrognoza?"verifică vremea — nu am prognoza":"";}
function kbRow(v){var r=v.r,T=KB_TIP[r.tip]||KB_TIP.info,who=kbWho(v),wn=kbWhen(v),mo=BM.carti.eModerna(r);
  return'<div class="td-it u'+T.u+(r.tip==="natural"?" kb-nat":"")+'">'
    +'<button class="td-ck" title="Gata pentru azi" aria-label="Gata pentru azi" onclick="event.stopPropagation();kbDone(\''+v.k+'\')"></button>'
    +'<div class="td-b" role="button" onclick="kbM(\''+v.k+'\')"><span class="td-i">'+T.i+'</span><div class="td-tx"><b>'+esc(r.t)+'</b>'
    +'<span>'+(who?esc(who)+" · ":"")+(wn?esc(wn)+" · ":"")+'<i class="kb-n'+(mo?" mo":"")+'">'+kbFrom(r)+'</i>'+(r.tip==="natural"?' · <i class="kb-n m">🌿 natural</i>':'')+'</span></div><span class="hv-arr">›</span></div></div>';}
// 🔎 what was analysed today
function kbAnalizaHTML(a){
  var w=a.vreme,s=a.stupi,dt=new Date(a.data+"T12:00:00");
  var row=function(i,l,v){return'<div class="kb-an"><span>'+i+'</span><div><small>'+l+'</small><b>'+v+'</b></div></div>';};
  return'<div class="c kb-ana"><div class="ct">🔎 Ce am analizat azi</div><div class="kb-ang">'
    +row("📅","Data",dt.getDate()+" "+KB_MON[dt.getMonth()]+" · "+esc(a.perioada.t.toLowerCase()))
    +row("🌡️","Temperatura",(w.acum!=null?w.acum+" °C acum":"necunoscută acum")+(w.zile?" · "+w.min+"…"+w.max+" °C în "+w.zile+" zile":" · fără prognoză"))
    +row("🐝","Stupi",s.total+(s.iernare?" · "+s.iernare+" în iernare":"")+(s.roiuri?" · "+s.roiuri+" roiuri":""))
    +row("🔍","Ultima inspecție",s.ultimaInspectie?devFmt(s.ultimaInspectie)+" ("+hvAgo(s.ultimaInspectie)+")":"niciuna")
    +row("🍬","Hrăniri în curs",String(s.hraniri))
    +row("💊","Tratamente varroa",s.tratamente+" în curs"+(s.planificate?" · "+s.planificate+" planificate":""))
    +'</div><p class="kb-foot" style="margin:8px 0 0;">'+(a.situatii.length?'Din acestea au rezultat <b>'+a.situatii.length+(a.situatii.length===1?' situație':' situații')+'</b>. ':'')+'Analiza se reface la fiecare deschidere.</p></div>';
}
// 🧪 the residue block of a treatment situation
function kbRezHTML(x){
  var z=x.z,from=function(){var mine=false,mo=false;(z.src||[]).forEach(function(id){var b=BM.carti.carte(id);if(b&&b.m)mo=true;else if(b)mine=true;});return mine&&mo?"📖 din cărțile tale · 🌐 și din alte surse":mo?"🌐 din alte surse":"📖 din cărțile tale";};
  if(z.necunoscut)return'<div class="kb-rz n2"><div class="kb-rv">❔ Nu recunosc produsul „'+esc(z.nume)+'”</div>'
    +'<p>Nu știu ce substanță are, deci nu pot spune din cărți ce lasă în miere și în faguri. Caută pe prospect substanța activă și timpul de așteptare pentru miere; până atunci tratează-l ca pe unul care lasă urme: fără magazii pe stup și fără miere extrasă din cuibul tratat.</p></div>';
  var verdict=z.nivel===3?"⚠️ Rămâne în faguri sau în miere":z.nivel===2?"⚠️ Poate afecta mierea — ține-l departe de recoltă":"✅ Nu lasă reziduuri în faguri și în miere, dacă nu e folosit în cules";
  return'<div class="kb-rz n'+z.nivel+'"><div class="kb-rv">'+verdict+'</div>'
    +(x.magazii.length?'<div class="al alw kb-al">📦 <b>Au magazie pe stup acum: '+x.magazii.map(function(m){return esc(m.nume);}).join(", ")+'.</b> '+(x.stare==="planificat"?"Scoate magaziile înainte să începi tratamentul.":"Mierea din aceste magazii a stat în stup în timpul tratamentului: ține-o separat de restul recoltei.")+'</div>':'')
    +'<div class="kb-rl"><b>🍯 Mierea</b><span>'+esc(z.miere)+'</span></div>'
    +'<div class="kb-rl"><b>🕯️ Fagurii</b><span>'+esc(z.faguri)+'</span></div>'
    +'<div class="kb-rl"><b>✂️ Cum le ții separat</b><ol>'+z.cum.map(function(c){return'<li>'+esc(c)+'</li>';}).join("")+'</ol></div>'
    +'<p class="kb-foot" style="margin:6px 0 0;">'+esc(z.fel)+' · '+from()+' · prospectul produsului are ultimul cuvânt la timpul de așteptare.</p></div>';
}
function kbSitHTML(s){
  var more=_kbMore[s.id],list=more?s.sfaturi.concat(s.rest):s.sfaturi;
  return'<div class="c kb-sit u'+s.urg+'"><div class="kb-sh"><span class="kb-si">'+ico("sugestii_"+s.id,s.ico,"ic-si")+'</span><div><b>'+esc(s.t)+'</b><span>'+esc(s.de)+'</span></div></div>'
    +(s.rez?kbRezHTML(s.rez):'')
    +(list.length?'<div class="td-list">'+list.map(kbRow).join("")+'</div>':'')
    +(s.rest.length?'<button class="btn gh sm kb-more" onclick="_kbMore[\''+s.id+'\']=!_kbMore[\''+s.id+'\'];render()">'+(more?"Mai puține":"Mai multe despre asta ("+s.rest.length+")")+'</button>':'')
    +'</div>';
}
function kbHiveHTML(x,stupina){
  if(!x.sfaturi.length)return"";
  return'<div class="c kb-sit"><div class="kb-sh"><span class="kb-si">'+(stupina?"🏡":"🐝")+'</span><div><b>'+esc(stupina?"Toată stupina":x.nume)+'</b>'
    +'<span class="kb-chips">'+x.situatii.map(function(s){return'<i>'+ico("sugestii_"+s.id,s.ico,"ic-in")+" "+esc(s.t)+'</i>';}).join("")+'</span></div></div>'
    +'<div class="td-list">'+x.sfaturi.map(kbRow).join("")+'</div></div>';
}
function kbLibraryHTML(){
  var tm=BM.carti.teme(),l=_kbTema||_kbQ?BM.carti.reguli({tema:_kbTema||null,text:_kbQ||null}):[],bs=BM.carti.carti();
  return'<div class="c" style="margin-bottom:14px;"><div class="ct">🔎 Toate sfaturile</div>'
    +'<input type="search" placeholder="Caută: sirop, botci, timol…" value="'+esc(_kbQ)+'" oninput="_kbQ=this.value;kbLibDraw()" style="margin-bottom:10px;">'
    +'<div class="fl-pm" style="margin-top:0;">'+tm.map(function(x){return'<button class="gen-chip'+(_kbTema===x.id?" on":"")+'" onclick="_kbTema=_kbTema===\''+x.id+'\'?\'\':\''+x.id+'\';render()">'+x.nume+' <span class="bg gy">'+x.n+'</span></button>';}).join("")+'</div>'
    +'<div id="kbLib" style="margin-top:10px;">'+kbLibHTML(l)+'</div></div>'
    +'<div class="c" style="margin-bottom:14px;"><div class="ct">📖 Cărțile tale</div><ul class="kb-src kb-books">'+bs.filter(function(b){return !b.m;}).map(function(b){return'<li><b>'+esc(b.t)+'</b>'+(b.a?" — "+esc(b.a):"")+(b.an?", "+b.an:"")+' <span>· '+b.n+' sfaturi</span></li>';}).join("")+'</ul></div>'
    +'<div class="c"><div class="ct">🌐 Surse moderne (publice, gratuite)</div><ul class="kb-src kb-books">'+bs.filter(function(b){return b.m;}).map(function(b){return'<li><b>'+esc(b.t)+'</b>'+(b.a?" — "+esc(b.a):"")+(b.an?", "+b.an:"")+' <span>· '+b.n+' sfaturi</span>'+(b.u?' · <a href="'+esc(b.u)+'" target="_blank" rel="noopener">deschide</a>':'')+'</li>';}).join("")+'</ul>'
    +'<p class="hv-ts" style="margin:8px 0 0;line-height:1.5;">Sfaturile sunt scrise pe scurt, cu sursa lângă ele. Când mai multe cărți spun același lucru, sfatul urcă în listă. Antibioticele și sulfamidele din cărțile vechi nu sunt trecute.</p></div>';
}
function kbLibHTML(l){
  if(!_kbTema&&!_kbQ)return'<p class="hv-ts" style="margin:0;">Alege o temă sau caută un cuvânt.</p>';
  if(!l.length)return'<p class="hv-ts" style="margin:0;">Niciun sfat găsit.</p>';
  return'<div class="td-list">'+l.map(function(r){var T=KB_TIP[r.tip]||KB_TIP.info;
    return'<div class="td-it u'+T.u+(r.tip==="natural"?" kb-nat":"")+'"><div class="td-b" style="padding-left:10px;" role="button" onclick="kbM(\''+r.k+'\')"><span class="td-i">'+T.i+'</span><div class="td-tx"><b>'+esc(r.t)+'</b><span>'+(r.l?r.l.map(function(m){return KB_MON[m-1];}).join(", ")+" · ":"")+'<i class="kb-n">'+kbFrom(r)+'</i></span></div><span class="hv-arr">›</span></div></div>';}).join("")+'</div>';
}
window.kbLibDraw=function(){var el=document.getElementById("kbLib");if(el)el.innerHTML=kbLibHTML(BM.carti.reguli({tema:_kbTema||null,text:_kbQ||null}));};

function renderSugestii(){
  var head='<h2 style="margin-bottom:12px;">'+icoPg("sugestii","fa-book-open","ic-h2")+' Sugestii</h2>';
  if(!BM.stupi.randuri().length&&_kbTab!=="lib"){_kbTab="lib";}
  var a=_kbA=BM.sugestii.azi(),nS=a.situatii.length,nH=a.peStupi.filter(function(x){return x.sfaturi.length;}).length;
  var tab=function(id,l,n){return'<button class="tv-tab'+(_kbTab===id?" on":"")+'" onclick="_kbTab=\''+id+'\';render()">'+l+(n?' <span class="bg gy">'+n+'</span>':'')+'</button>';};
  var body="";
  if(_kbTab==="sit")body=kbAnalizaHTML(a)+a.situatii.map(kbSitHTML).join("");
  else if(_kbTab==="stupi")body=kbAnalizaHTML(a)+kbHiveHTML(a.stupina,true)+a.peStupi.map(function(x){return kbHiveHTML(x);}).join("");
  else body=kbLibraryHTML();
  setP(head+'<div class="tv-tabs">'+tab("sit","🧭 Pe situații",nS)+tab("stupi","🐝 Pe stupi",nH)+tab("lib","📖 Bibliotecă")+'</div>'+body);
}
window.kbDone=function(k){BM.sugestii.ascunde(k);if(document.getElementById("MB"))closeM();render();toast("Gata pentru azi — mâine analiza se reface","✓");};
window.kbNever=function(k){BM.sugestii.opreste(k);closeM();render();toast("Nu-l mai arăt — îl repornești din Setări → Sugestii","✓");};

// 📖 the detail of a rule: what to do, why (the benefit), how it is done, figures, when — and only where it comes from
window.kbM=function(k){
  var r=BM.carti.regula(k);if(!r)return;
  var T=KB_TIP[r.tip]||KB_TIP.info,v=null;
  if(_kbA)_kbA.situatii.forEach(function(s){s.sfaturi.concat(s.rest).forEach(function(x){if(x.k===k)v=x;});});
  var med=r.te==="varroa"||r.te==="boli"||r.te==="natural";
  var extra=(r.alt||[]).map(function(a){return a[2];}).filter(Boolean),seen={};
  extra=extra.filter(function(x){if(seen[x])return false;seen[x]=1;return true;});
  var sec=function(ico,t,h){return'<div class="kb-sec"><div class="kb-st">'+ico+' '+t+'</div>'+h+'</div>';};
  openM('<div class="mt">'+T.i+' '+esc(r.t)+'</div>'
    +'<div class="kb-tags"><span class="bg '+(r.tip==="atentie"?"gr":r.tip==="natural"?"gg":"gy")+'">'+T.n+'</span><span class="bg gy">'+(KB_TEME[r.te]||r.te)+'</span><span class="bg gy">'+kbFrom(r)+'</span></div>'
    +'<div class="kb-s">'+esc(r.s)+'</div>'
    +(r.d?sec("💡","De ce și la ce ajută",'<p>'+esc(r.d)+'</p>'):'')
    +(r.h?sec("🪜","Cum se face",'<ol>'+r.h.map(function(x){return'<li>'+esc(x)+'</li>';}).join("")+'</ol>'):'')
    +(r.c?sec("🔢","Cifre de ținut minte",'<p>'+esc(r.c)+'</p>'):'')
    +(extra.length?sec("➕","Alte amănunte",'<ul>'+extra.map(function(x){return'<li>'+esc(cap(x))+'</li>';}).join("")+'</ul>'):'')
    +(r.l?sec("📅","Când",'<p>'+(r.l.length===12?"Tot anul":r.l.map(function(m){return KB_MON[m-1];}).join(", "))+'</p>'):'')
    +(v&&v.zile.length?'<div class="al ali kb-al">🌡️ Vreme potrivită săptămâna asta: <b>'+v.zile.map(function(d){return d.zi+" ("+d.tmax+"°)";}).join(", ")+'</b></div>':'')
    +(v&&v.faraPrognoza?'<div class="al alw kb-al">🌡️ Sfatul depinde de temperatură și nu am prognoza — verifică vremea înainte.</div>':'')
    +(v&&v.fit&&v.fit.length?sec("🐝","La cine se potrivește acum",'<div class="td-chips">'+v.fit.map(function(x){return'<span class="bg gy">'+esc(x.h.name)+'</span>';}).join("")+'</div>'):'')
    +(r.x&&r.x.length?'<div class="al alw kb-al">⚖️ <b>Nu toate cărțile sunt de acord:</b><ul class="kb-src">'+r.x.map(function(s){return'<li>'+esc(s[2]||"")+'</li>';}).join("")+'</ul>Sfatul de sus e varianta spusă de mai multe cărți.</div>':'')
    +(med?'<p class="kb-foot">Sfat din cărți, nu rețetă. La tratamente respectă prospectul produsului și regulile sanitar-veterinare de azi.</p>':'')
    +'<div class="br" style="margin-top:14px;">'+(v&&!v.ascuns?'<button class="btn" onclick="kbDone(\''+k+'\')">✓ Gata pentru azi</button>':'')
    +'<button class="btn gh" onclick="closeM()">Închide</button></div>'
    +(BM.sugestii.setari().fara&&BM.sugestii.setari().fara[k]?'':'<button class="kb-nev" onclick="kbNever(\''+k+'\')">Nu-mi mai arăta sfatul acesta</button>'));
};

// ⚙️ Settings → Sugestii: the page on / off
window.kbSetOn=function(on){BM.sugestii.setari().on=!!on;save(false);applyMenuOrder();buildNav();renderSettings();};
function kbCardHTML(){
  var c=BM.sugestii.setari(),on=c.on!==false,bs=BM.carti.carti(),nOff=Object.keys(c.fara||{}).length;
  return'<div class="c" style="margin-bottom:14px;"><div class="ct">📚 Sugestii</div>'
    +'<p class="bk-p">Pagina „Sugestii” din meniu analizează la fiecare deschidere data, temperatura, perioada în care sunt familiile, inspecțiile, hrănirile și tratamentele, și arată sfaturile din cărți care se potrivesc cu situația ta de azi.</p>'
    +'<div class="ck" style="margin:0 0 12px;padding:10px 12px;border:1px solid var(--bdr);border-radius:var(--rs);"><input type="checkbox" id="kbOnC"'+(on?" checked":"")+' onchange="kbSetOn(this.checked)"><label for="kbOnC">📚 Arată pagina „Sugestii” în meniu</label></div>'
    +(on?'<button class="btn" style="margin-bottom:10px;" onclick="go(\'sugestii\')">Deschide pagina Sugestii</button>':'<div class="al alw" style="font-size:.8rem;margin-bottom:10px;">🔇 Pagina e scoasă din meniu. Bifează mai sus ca să o pui la loc.</div>')
    +(nOff?'<br><button class="btn gh" style="margin-bottom:10px;" onclick="BM.sugestii.reporneste();renderSettings();toast(\'Toate sfaturile apar din nou\',\'✓\')">↺ Arată din nou cele '+nOff+' sfaturi oprite</button>':'')
    +'<p class="hv-ts" style="margin:0;">'+BM.carti.numar()+' sfaturi din '+bs.filter(function(b){return !b.m&&b.n;}).length+' cărți și '+bs.filter(function(b){return b.m;}).length+' surse moderne · actualizat '+esc(typeof KB_VER!=="undefined"?devFmt(KB_VER):"")+'</p></div>';
}
