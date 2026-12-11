// ═══════════════════════════════════════════════════════════════════
// plantrat.js — 📅 recommended treatment plan for the whole year (BM.planTratament)
// ───────────────────────────────────────────────────────────────────
// A recommendation only: the beekeeper decides and plans (or not) each step.
// For every hive the plan is built from:
//   • the calendar + the main nectar flows of the place where the hive is (BM.flora; home or its pastoral trip)
//   • the gaps between flows and the last extraction (no chemical treatment while supers are on)
//   • what the hive shows now: last inspection (disease signs, no brood), last varroa count, nucleus / swarm
//   • the treatments and counts already recorded (a step is then „făcut” / „planificat”)
// The advice texts come from the book knowledge base (KB_REGULI, KB_REZ) — nothing is invented here.
// Shown in: Tratamente → tab „📅 Plan anual”; hive cards and the Sugestii page when a step is near (PT_SOON days).
// Settings: D.settings.planTr = {skip:{"year|hiveId|stepId":1}}
// ═══════════════════════════════════════════════════════════════════
var PT_SOON=14;          // days before the window opens when the step starts to be announced
var PT_GAP_MIN=12;       // a pause between two main flows worth a varroa count
var PT_TXT={
  num_prim:{ico:"🔎",t:"Numără varroa — primăvara",k:"varroa_patru_probe_pe_an",fel:"num",
    de:"Prima numărătoare a anului, după zborul de curățire. Îți arată de unde pornești și dacă trebuie să intervii înainte de culesuri."},
  clad:{ico:"🧩",t:"Ramă clăditoare (fără substanțe)",k:"rama_claditoare_varroa",fel:"bio",
    de:"Cât familia crește trântori, varroa intră mai ales în puietul lor. Scoți fagurele de trântor căpăcit la 2–3 săptămâni. Nu lasă nimic în miere și în ceară, deci merge și cu magaziile puse."},
  num_gap:{ico:"🔎",t:"Numără varroa — între culesuri",k:"varroa_praguri_pe_perioade",fel:"num",
    de:"Pauză între două culesuri: bun moment de numărat. Dacă ești peste prag, nu trata chimic cu magaziile pe stup: întâi extragi sau folosești metode fără substanțe (ramă clăditoare, pauză de puiet)."},
  princ:{ico:"💊",t:"Tratament după ultima extracție",k:"varroa_schema_toamna_5",fel:"trat",
    de:"Cel mai important tratament al anului: după ce ai scos magaziile, acarienii trec pe puietul din care ies albinele de iarnă. Nu-l amâna.",
    opt:[{rez:"formic",k:"acid_formic_scurt",prod:"Acid formic — evaporare"},{rez:"timol",k:"timol_dupa_cules",prod:"timol"}]},
  control:{ico:"🔎",t:"Numără varroa — controlul tratamentului",k:"varroa_control_dupa_tratament",fel:"num",
    de:"La 14 zile după ultimul tratament numeri căderea naturală timp de două săptămâni. Peste 1 acarian pe zi înseamnă că mai trebuie un tratament."},
  iarna:{ico:"💊",t:"Tratament fără puiet (început de iarnă)",k:"acid_oxalic_iarna",fel:"trat",
    de:"Când familia nu mai are puiet, toți acarienii sunt pe albine și un singur tratament îi prinde pe aproape toți. Se face o singură dată, pe vreme rece, fără magazii.",
    opt:[{rez:"oxalic",k:"acid_oxalic_iarna",prod:"Acid oxalic — picurare"}]}
};

var PLANTR=(function(){
  function cfg(){if(!D.settings.planTr)D.settings.planTr={};var c=D.settings.planTr;if(!c.skip)c.skip={};return c;}
  function iso(y,m,d){return y+"-"+(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;}
  function maxD(a,b){return a>b?a:b;}
  function minD(a,b){return a<b?a:b;}
  // main flows of one place in a year: [{id, nume, ic, de, pana}]
  function flowsAt(ctx,yr){
    return flWith(ctx,function(){
      return flMine().filter(function(p){return p.cat==="main";}).map(function(p){
        var s=BM.flora.stare(p,iso(yr,6,15));return{id:p.id,nume:p.n,ic:p.ic||"🌼",de:s.start,pana:s.sfarsit,loc:ctx.nume};});
    });
  }
  // trips of a hive in that year: [{p, de, pana}]
  function tripsOf(hid,yr){
    if(!BM.pastorala||typeof pHives!=="function")return[];
    return BM.pastorala.randuri().filter(function(p){return p.startDate&&p.startDate.slice(0,4)===String(yr)&&pHives(p).indexOf(hid)>=0;})
      .map(function(p){var e=(p.returned&&p.returned[hid])||p.endDate||devAdd(p.startDate,30);return{p:p,de:p.startDate,pana:e,deschis:!p.endDate&&!(p.returned&&p.returned[hid])};});
  }
  function flowsOf(h,yr){
    var tr=tripsOf(h.id,yr),out=[];
    flowsAt(flHomeCtx(),yr).forEach(function(f){
      // at home: cut out the days the hive spends away
      var seg=[[f.de,f.pana]];
      tr.forEach(function(t){var nx=[];seg.forEach(function(g){
        if(t.pana<g[0]||t.de>g[1]){nx.push(g);return;}
        if(t.de>g[0])nx.push([g[0],devAdd(t.de,-1)]);
        if(t.pana<g[1])nx.push([devAdd(t.pana,1),g[1]]);});seg=nx;});
      seg.forEach(function(g){if(vrDayDiff(g[0],g[1])>=2)out.push({id:f.id,nume:f.nume,ic:f.ic,de:g[0],pana:g[1],loc:f.loc});});});
    tr.forEach(function(t){
      flowsAt(flTripCtx(t.p),yr).forEach(function(f){
        if(f.pana<t.de||f.de>t.pana)return;
        out.push({id:f.id,nume:f.nume,ic:f.ic,de:maxD(f.de,t.de),pana:minD(f.pana,t.pana),loc:f.loc,pastoral:true});});
    });
    out.sort(function(a,b){return a.de<b.de?-1:1;});
    return{flows:out,trips:tr};
  }
  function lastExtraction(hid,yr){
    var d="";(BM.cules&&BM.cules.lista?BM.cules.lista():[]).forEach(function(e){
      if(!e.date||e.date.slice(0,4)!==String(yr))return;
      if((e.rows||[]).some(function(r){return r.hiveId===hid;})&&e.date>d)d=e.date;});
    return d;
  }
  function rezOf(id){var R=typeof KB_REZ!=="undefined"?KB_REZ:[];for(var i=0;i<R.length;i++)if(R[i].id===id)return R[i];return null;}
  function rezOfTr(tr){var R=typeof KB_REZ!=="undefined"?KB_REZ:[],s=(tr.product||"")+" "+(tr.notes||"");
    for(var i=0;i<R.length;i++){try{if(new RegExp(R[i].re,"i").test(s))return R[i].id;}catch(e){}}return"";}

  // ── the plan of one hive ──
  function pentruStup(h,yr){
    h=typeof h==="object"?h:BM.stupi.get(h);if(!h)return null;
    var td=todayISO();yr=yr||parseInt(td.slice(0,4));
    var F=flowsOf(h,yr),fl=F.flows,steps=[],cur=yr===parseInt(td.slice(0,4));
    var culesDe=fl.length?fl[0].de:"",culesPana="";fl.forEach(function(f){if(f.pana>culesPana)culesPana=f.pana;});
    F.trips.forEach(function(t){if(t.pana>culesPana&&t.pana<iso(yr,10,1))culesPana=t.pana;});
    var extr=lastExtraction(h.id,yr),extrReal=!!(extr&&culesPana&&extr>=devAdd(culesPana,-10));
    var start=!culesPana?iso(yr,8,1):extrReal?devAdd(extr,1):devAdd(culesPana,5);
    if(start<iso(yr,7,10))start=iso(yr,7,10);                      // never before the drones are on their way out
    if(start>iso(yr,9,10))start=iso(yr,9,10);                      // later than this the winter bees are already hit
    function add(id,de,pana,extra){var T=PT_TXT[id.replace(/\d+$/,"")],o={id:id,de:de,pana:pana,ico:T.ico,t:T.t,fel:T.fel,k:T.k,text:T.de,opt:T.opt||null,note:[]};
      if(extra)Object.keys(extra).forEach(function(k){o[k]=extra[k];});steps.push(o);return o;}
    add("num_prim",iso(yr,3,15),iso(yr,4,15));
    var cl=add("clad",iso(yr,4,15),culesPana&&culesPana<iso(yr,7,15)?culesPana:iso(yr,6,30));
    if(hvIsNuc(h))cl.note.push("La nucleu / roi mic nu se pune: are nevoie de fiecare fagure.");
    // counts in the gaps between flows
    var g=0;for(var i=0;i<fl.length-1&&g<2;i++){
      var a=fl[i].pana,b=fl[i+1].de;fl.slice(0,i+1).forEach(function(x){if(x.pana>a)a=x.pana;});
      if(vrDayDiff(a,b)>=PT_GAP_MIN){g++;add("num_gap"+g,devAdd(a,2),devAdd(b,-3),{t:"Numără varroa — între "+fl[i].nume.toLowerCase()+" și "+fl[i+1].nume.toLowerCase()});}
    }
    var pr=add("princ",start,devAdd(start,21));
    pr.note.push(extrReal?"Ultima extracție a fost pe "+devFmt(extr)+": poți începe.":culesPana?"Data e socotită după sfârșitul ultimului cules ("+devFmt(culesPana)+"). Începe abia după ce ai scos magaziile.":"Nu am un cules principal trecut pentru locul stupului; am pus începutul lui august.");
    if(F.trips.length)pr.note.push("Stupul e în pastoral anul acesta ("+F.trips.map(function(t){return(t.p.location||"pastorală")+(t.deschis?", fără dată de întoarcere":"");}).join("; ")+"): tratamentul se face după întoarcere și extracție.");
    add("control",devAdd(start,35),devAdd(start,49));
    add("iarna",iso(yr,11,15),iso(yr,12,20)).note.push("După cărți, dacă familia rămâne fără puiet mai devreme, tratamentul se poate face din a doua jumătate a lui octombrie.");

    // ── what is already recorded ──
    var trs=BM.tratamente.randuri().filter(function(x){return trIsVarroa(x)&&trAppliesTo(x,h.id)&&x.date;});
    var cnt=BM.varroa.numaratori(h.id);
    steps.forEach(function(s){
      s.key=yr+"|"+h.id+"|"+s.id;s.sarit=!!cfg().skip[s.key];
      if(s.fel==="trat"){
        var hit=trs.filter(function(x){if(x.date<devAdd(s.de,-10)||x.date>devAdd(s.pana,15))return false;
          if(s.id==="iarna")return true;return true;});
        var pl=hit.filter(function(x){return trIsPlanned(x,td);})[0],dn=hit.filter(function(x){return !trIsPlanned(x,td);})[0];
        if(dn){s.facut=dn;}else if(pl){s.planificat=pl;}
      }else if(s.fel==="num"){
        var c=cnt.filter(function(v){return v.date>=devAdd(s.de,-5)&&v.date<=devAdd(s.pana,7);})[0];if(c)s.facut=c;
      }
      s.stare=s.facut?"facut":s.planificat?"planificat":!cur?(yr<parseInt(td.slice(0,4))?"trecut":"urmeaza"):td>s.pana?"trecut":td>=s.de?"acum":vrDayDiff(td,s.de)<=PT_SOON?"curand":"urmeaza";
      s.inZile=cur?vrDayDiff(td,s.de):null;
    });

    // ── what the hive shows now (current year only) ──
    var acum=[];
    if(cur){
      var st=BM.sugestii&&BM.sugestii.stareStup?BM.sugestii.stareStup(h):null,V=SFATURI.varroa(h),inCules=fl.some(function(f){return f.de<=td&&f.pana>=td;}),mag=(h.mags||[]).length>0;
      if(V&&V.nivel==="trateaza")acum.push({urg:3,ico:"🕷️",t:"Varroa peste prag la ultima numărătoare ("+String(V.valoare).replace(".",",")+" "+V.unitate+")",
        s:mag||inCules?"Ai magazii / cules: nu trata chimic acum. Extrage întâi sau folosește metode fără substanțe, apoi tratează imediat.":"Nu aștepta data din plan: tratează acum."});
      if(st&&st.boala)acum.push({urg:2,ico:"🩺",t:"Semne de boală la ultima inspecție",s:"Numără varroa acum și uită-te la puiet; multe semne (aripi deformate, puiet împrăștiat) vin de la varroa."});
      if(st&&st.faraPuiet&&!mag&&!hvWinterState(h))acum.push({urg:1,ico:"🪟",t:"Fără puiet căpăcit acum",s:"E o fereastră bună: fără puiet tratamentul prinde toți acarienii (acid lactic sau oxalic, după cărți).",k:"acid_lactic_roi"});
      if(hvIsNuc(h))acum.push({urg:1,ico:"🐣",t:"Nucleu / roi",s:"La roiul fără puiet căpăcit, cărțile recomandă acid lactic pulverizat sau o ramă-capcană cu puiet de trântor.",k:"acid_lactic_roi"});
      trs.filter(function(x){return trIsActive(x,h.id,td);}).forEach(function(x){acum.push({urg:1,ico:"💊",t:"Tratament în curs: "+(trShort(x)||"tratament"),s:"Pașii din plan care se suprapun sunt socotiți făcuți."});});
    }
    return{stup:h,an:yr,culesuri:fl,pastoral:F.trips,culesDe:culesDe,culesPana:culesPana,extractie:extrReal?extr:"",pasi:steps,acum:acum,loc:F.trips.length?"pastoral":"acasa"};
  }
  // hives with the same plan are shown together
  function stupina(yr){
    var G={},ord=[];
    BM.stupi.randuri().forEach(function(h){
      if(h.dead||h.archived)return;var P=pentruStup(h,yr);if(!P)return;
      var sig=P.pasi.map(function(s){return s.id+s.de+s.pana+s.stare+(s.sarit?"x":"");}).join("|")+"#"+P.culesuri.map(function(f){return f.id+f.de+f.loc;}).join(",");
      if(!G[sig]){G[sig]={plan:P,stupi:[]};ord.push(sig);}
      G[sig].stupi.push({h:h,acum:P.acum});});
    return ord.map(function(k){return G[k];}).sort(function(a,b){return b.stupi.length-a.stupi.length;});
  }
  // steps that are near or open now and still wait for a decision
  function apropiate(h){
    var P=pentruStup(h);if(!P)return[];
    return P.pasi.filter(function(s){return s.fel==="trat"&&!s.sarit&&(s.stare==="acum"||s.stare==="curand");});
  }
  return{pentruStup:pentruStup,stupina:stupina,apropiate:apropiate,rez:rezOf,
    sari:function(key,on){var c=cfg();if(on===false)delete c.skip[key];else c.skip[key]=1;save(false);}};
})();
BM.planTratament=PLANTR;

// ── display: Tratamente → „📅 Plan anual” ──
var _ptYear=0,_ptOpen={};
function ptPer(s){return devFmt(s.de)+" – "+devFmt(s.pana);}
function ptStareHTML(s){
  if(s.sarit)return'<span class="bg gy">nu mă interesează</span>';
  if(s.stare==="facut")return'<span class="bg gg">✓ făcut '+devFmt(s.facut.date)+'</span>';
  if(s.stare==="planificat")return'<span class="bg gb">planificat '+devFmt(s.planificat.date)+'</span>';
  if(s.stare==="acum")return'<span class="bg gr">acum</span>';
  if(s.stare==="curand")return'<span class="bg" style="background:rgba(245,179,39,.18);color:var(--gold);">în '+s.inZile+' zile</span>';
  if(s.stare==="trecut")return'<span class="bg gy">a trecut</span>';
  return'';
}
function ptPlanHTML(){
  var td=todayISO(),y0=parseInt(td.slice(0,4));if(!_ptYear)_ptYear=y0;
  var h='<div class="al ali" style="margin-bottom:10px;">📅 <b>Plan recomandat</b>, făcut din calendarul culesurilor de la locul fiecărui stup, din extracții, inspecții, numărători și pastorale, cu sfaturile din cărți. Tu hotărăști ce planifici.</div>'
    +'<div class="tv-tabs" style="margin-bottom:12px;">'+[y0,y0+1].map(function(y){return'<button class="tv-tab'+(_ptYear===y?" on":"")+'" onclick="ptYear('+y+')">'+y+'</button>';}).join("")+'</div>';
  var G=BM.planTratament.stupina(_ptYear);
  if(!G.length)return h+'<div class="al ali">Nu ai stupi activi.</div>';
  G.forEach(function(g,gi){
    var P=g.plan,nm=g.stupi.map(function(x){return x.h.name;});
    h+='<div class="c pt-g"><div class="ct">🐝 '+(G.length===1?"Toți stupii":esc(nm.slice(0,6).join(", "))+(nm.length>6?" și încă "+(nm.length-6):""))+' <span class="bg gy">'+nm.length+'</span></div>';
    // flows strip
    if(P.culesuri.length){
      h+='<div class="pt-fl">'+P.culesuri.map(function(f){return'<span class="pt-f">'+icoPl(f)+' '+esc(f.nume)+' <i>'+devFmt(f.de)+'–'+devFmt(f.pana)+(f.pastoral?' · '+esc(f.loc):'')+'</i></span>';}).join("")+'</div>'
        +'<div class="pt-no">⛔ Fără tratamente chimice cât sunt magaziile pe stup: '+devFmt(P.culesDe)+' – '+(P.extractie?'extracția din '+devFmt(P.extractie):'ultima extracție (după '+devFmt(P.culesPana)+')')+'</div>';
    }else h+='<div class="pt-no">Nu ai bifat plante de cules principal pentru locul acesta (Calendar → plantele mele); planul folosește date generale.</div>';
    // what the hives show now
    var ac={};g.stupi.forEach(function(x){x.acum.forEach(function(a){var k=a.t+"|"+a.s;if(!ac[k])ac[k]={a:a,n:[]};ac[k].n.push(x.h.name);});});
    Object.keys(ac).forEach(function(k){var a=ac[k].a;h+='<div class="pt-now u'+a.urg+'"><b>'+a.ico+' '+esc(a.t)+'</b>'+(g.stupi.length>1?' <span class="hv-ts">· '+esc(ac[k].n.slice(0,4).join(", "))+'</span>':'')+'<div>'+esc(a.s)+'</div>'+(a.k&&BM.carti&&BM.carti.regula(a.k)?'<button class="btn gh sm" onclick="kbM(\''+a.k+'\')">📖 Ce spun cărțile</button>':'')+'</div>';});
    // steps
    h+='<div class="pt-steps">';
    P.pasi.forEach(function(s){
      var key=gi+"_"+s.id,op=!!_ptOpen[key];
      h+='<div class="pt-s f-'+s.fel+' s-'+s.stare+(s.sarit?" skip":"")+'"><div class="pt-sh" onclick="ptToggle(\''+key+'\')"><span class="pt-i">'+s.ico+'</span><div class="pt-b"><div class="pt-t">'+esc(s.t)+'</div><div class="pt-d">'+ptPer(s)+'</div></div>'+ptStareHTML(s)+'</div>';
      if(op)h+=ptStepBodyHTML(s,g);
      h+='</div>';
    });
    h+='</div></div>';
  });
  return h+'<p class="hv-ts" style="margin:10px 2px;">Datele culesurilor vin din Calendar (plantele tale, corectate cu vremea și cu ce ai văzut înflorit). Folosește numai produse autorizate și respectă prospectul.</p>';
}
function ptStepBodyHTML(s,g){
  var r=BM.carti&&BM.carti.regula(s.k),h='<div class="pt-body"><p>'+esc(s.text)+'</p>';
  s.note.forEach(function(n){h+='<p class="pt-n">ℹ️ '+esc(n)+'</p>';});
  if(s.opt){
    h+='<div class="kb-st">Cu ce, după cărți</div>';
    s.opt.forEach(function(o){
      var z=BM.planTratament.rez(o.rez),rr=BM.carti&&BM.carti.regula(o.k);if(!z)return;
      h+='<div class="pt-o n'+z.nivel+'"><b>'+esc(cap(z.nume))+'</b>'+(rr&&rr.c?' <span class="hv-ts">· '+esc(rr.c)+'</span>':'')
        +'<div>🍯 '+esc(z.miere)+'</div><div>🕯️ '+esc(z.faguri)+'</div>'
        +'<div class="br" style="margin-top:8px;">'+(rr?'<button class="btn gh sm" onclick="kbM(\''+o.k+'\')">📖 Cum se face</button>':'')
        +(s.stare!=="facut"&&s.stare!=="planificat"&&s.stare!=="trecut"?'<button class="btn sm" onclick="ptPlanifica(\''+s.de+'\',\''+o.prod+'\',\''+(g.stupi.length===1?g.stupi[0].h.id:"")+'\')">Planifică</button>':'')+'</div></div>';
    });
  }else if(s.fel==="num"&&s.stare!=="facut"){
    h+='<div class="br"><button class="btn sm" onclick="vrM()">+ Numărătoare</button></div>';
  }
  h+='<div class="pt-foot">'+(r?'<button class="btn gh sm" onclick="kbM(\''+s.k+'\')">📖 Ce spun cărțile</button> <span class="kb-src">'+kbFrom(r)+'</span>':'')
    +(s.stare!=="facut"?'<button class="btn gh sm" onclick="ptSkip(\''+g.stupi.map(function(x){return s.key.split("|")[0]+"|"+x.h.id+"|"+s.id;}).join(",")+'\','+(s.sarit?"false":"true")+')">'+(s.sarit?"↺ Arată din nou":"✕ Nu mă interesează")+'</button>':'')+'</div>';
  return h+'</div>';
}
window.ptYear=function(y){_ptYear=y;_ptOpen={};renderTreatments();};
window.ptToggle=function(k){_ptOpen[k]=!_ptOpen[k];renderTreatments();};
window.ptSkip=function(keys,on){keys.split(",").forEach(function(k){BM.planTratament.sari(k,on);});renderTreatments();toast(on?"Nu-l mai anunț":"Îl anunț din nou","✓");};
// opens the usual treatment form, pre-filled as „planned”; the beekeeper checks and saves (or closes)
window.ptPlanifica=function(date,prod,hid){
  treatM();
  var td=todayISO(),d=date<td?td:date,list=(t("tr_products")||[]),p=list.filter(function(x){return x.indexOf("──")<0&&x.toLowerCase().indexOf(prod.toLowerCase())>=0;})[0];
  if(p&&typeof trProdSet==="function")trProdSet("tPr",p);
  var e=$q("tDt");if(e)e.value=d;e=$q("tHv");if(e&&hid)e.value=hid;e=$q("tPlan");if(e)e.checked=true;
  e=$q("tNt");if(e&&!e.value)e.value="Din planul anual recomandat";
};
window.ptGo=function(){_ptYear=0;go("treatments");_trTab="plan";renderTreatments();window.scrollTo(0,0);};

// row on the hive card when a recommended treatment is near
function ptHiveRows(h){
  if(!BM.planTratament)return[];
  return BM.planTratament.apropiate(h).slice(0,1).map(function(s){
    var z=s.opt&&BM.planTratament.rez(s.opt[0].rez);
    return hvStRow(s.stare==="acum"?"warn":"ok","📅","Tratament recomandat: "+(z?z.nume:s.t.toLowerCase()),(s.stare==="acum"?"Fereastra e deschisă":"Începe în "+s.inZile+" zile")+" · "+ptPer(s)+" · din planul anual — tu hotărăști","ptGo()");
  });
}
