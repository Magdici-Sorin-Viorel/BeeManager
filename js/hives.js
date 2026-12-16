// BeeManager Pro — hives.js
// Hives (with integrated queen: data, replacement, history)

// ═══════════════════════════════════════════
// HIVES
// ═══════════════════════════════════════════

// ── Hive queen ──────────────────────────────────────────────
// Queens still live in BM.regine.randuri() (field "hive" = the hive id).
// Current queen = the hive's latest queen that is not „înlocuită” (replaced).
// The „înlocuite” (replaced) ones form the hive's history.
function hqCurrent(hiveId){
  var qs=BM.regine.randuri().filter(function(q){return q.hive===hiveId&&q.status!=="înlocuită";});
  return qs.length?qs[qs.length-1]:null;
}
function hqHistory(hiveId){
  return BM.regine.randuri().filter(function(q){return q.hive===hiveId&&q.status==="înlocuită";});
}
function hqStatusLbl(st){var e=(t("q_statuses")||[]).find(function(s){return s[0]===st;});return e?e[1]:st;}

// Queen fields in the hive form (q = queen to edit, or null for a new one)
function hqFieldsHTML(q,hiveId){
  var races=t("queen_races")||[],qSts=t("q_statuses")||[],qOrigs=t("q_origins")||[];
  var race=xv(q,"race",""),orig=xv(q,"orig","");
  // keeps old values even if they are no longer in the list (e.g. saved in another language)
  if(race&&races.indexOf(race)<0)races=[race].concat(races);
  if(orig&&qOrigs.indexOf(orig)<0)qOrigs=[orig].concat(qOrigs);
  var oi=typeof qOrigIdx==="function"?qOrigIdx(orig||qOrigs[0]):1,needH=oi===1||oi===2;
  var lv=function(id,v,lo,hi){var o="";for(var k=1;k<=5;k++)o+='<option value="'+k+'"'+(parseInt(v)===k?" selected":"")+'>'+k+(k===1?" — "+lo:k===5?" — "+hi:"")+'</option>';return'<select id="'+id+'">'+o+'</select>';};
  // order: race · year → origin · since → (mother hive, only for own / raised queens) → status · line → laying · temper
  return'<div class="r2"><div>'+L("🧬 Rasă")+'<select id="qR">'+races.map(function(r){return'<option value="'+esc(r)+'"'+(race===r?" selected":"")+'>'+esc(r)+'</option>';}).join("")+'</select></div>'
    +'<div>'+L("📅 Anul nașterii")+'<input id="qY" type="number" inputmode="numeric" value="'+esc(xv(q,"yr",new Date().getFullYear()))+'"></div></div>'
    +'<div class="r2"><div>'+L("🌱 Origine")+'<select id="qOr" onchange="hqOrigChg(this)">'+qOrigs.map(function(o){return'<option value="'+esc(o)+'"'+(orig===o?" selected":"")+'>'+esc(o)+'</option>';}).join("")+'</select></div>'
    +'<div>'+L("📅 În stup din")+'<input type="date" id="qFr" value="'+esc(q?(typeof qFrom==="function"?qFrom(q):(q.from||"")):todayISO())+'"></div></div>'
    +'<div id="qOHw" style="display:'+(needH?"block":"none")+'">'+L("🏠 Din ce stup vine")+'<select id="qOH"><option value="">'+t("q_orig_none")+'</option>'+BM.stupi.randuri().filter(function(h){return h.id!==hiveId;}).map(function(h){return'<option value="'+h.id+'"'+(xv(q,"origHive","")===h.id?" selected":"")+'>'+esc(h.name)+'</option>';}).join("")+'</select></div>'
    +'<div class="r2"><div>'+L("🔘 Status")+'<select id="qSt">'+qSts.filter(function(s){return s[0]!=="înlocuită";}).map(function(s){return'<option value="'+s[0]+'"'+(xv(q,"status","activă")===s[0]?" selected":"")+'>'+s[1]+'</option>';}).join("")+'</select></div>'
    +'<div>'+L("📜 Linie genetică")+'<input id="qLn" value="'+esc(xv(q,"line",""))+'" placeholder="'+t("q_line_ph")+'"></div></div>'
    +'<div class="r2"><div>'+L("⭐ Pontă")+lv("qLy",xv(q,"lay",4),"slabă","excelentă")+'</div>'
    +'<div>'+L("😠 Agresivitate")+lv("qAg",xv(q,"aggr",2),"blândă","foarte agresivă")+'</div></div>';
}
// mother hive field only for queens from own nucs / raised locally
window.hqOrigChg=function(sel){var k=typeof qOrigIdx==="function"?qOrigIdx(sel.value):1,w=document.getElementById("qOHw");if(w)w.style.display=(k===1||k===2)?"block":"none";};

// Full „Regina” section of the form (redrawn on Replace / Delete)
var _hqReplace=false;
function hqBoxHTML(hiveId){
  var cur=hiveId?hqCurrent(hiveId):null;
  var html="";
  if(_hqReplace&&cur){
    html+='<div class="al ali" style="font-size:.76rem;margin-bottom:8px;">'+t("hq_replace_note")+'<br><span style="color:var(--mut)">👑 '+esc(cur.race||"")+(cur.yr?' · '+cur.yr:'')+'</span></div>'
      +hqFieldsHTML(null,hiveId)
      +'<div class="br" style="margin-top:6px;"><button type="button" class="btn sm gh" onclick="hqReplaceToggle(\''+hiveId+'\',false)">'+t("hq_replace_cancel")+'</button></div>';
  }else if(cur){
    html+=hqFieldsHTML(cur,hiveId)
      +'<div class="br" style="margin-top:6px;"><button type="button" class="btn sm" onclick="hqReplaceToggle(\''+hiveId+'\',true)">'+t("hq_replace")+'</button>'
      +'<button type="button" class="btn sm bd" onclick="hqDelete(\''+hiveId+'\',\''+cur.id+'\')">'+t("hq_del")+'</button></div>';
  }else{
    var checked=!hiveId; // new hive → checked by default
    html+='<div class="ck"><input type="checkbox" id="hqHas"'+(checked?" checked":"")+' onchange="document.getElementById(\'hqFields\').style.display=this.checked?\'block\':\'none\'"><label for="hqHas">'+t("hq_add")+'</label></div>'
      +(hiveId?'<div class="hint" style="margin-bottom:6px;">'+t("hq_no_q_hint")+'</div>':'')
      +'<div id="hqFields" style="display:'+(checked?"block":"none")+'">'+hqFieldsHTML(null,hiveId)+'</div>';
  }
  var hist=hiveId?hqHistory(hiveId):[];
  if(hist.length){
    html+='<div style="margin-top:10px;font-size:.76rem;font-weight:700;color:var(--mut);">'+t("hq_history")+'</div>'
      +hist.slice().reverse().map(function(q){
        return'<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:.74rem;color:var(--mut);padding:4px 0;border-bottom:1px solid var(--bdr);">'
          +'<span>👑 '+esc(q.race||"—")+(q.yr?' · '+q.yr+' '+icoMarcaj(q.yr):'')+' · ⭐ '+(q.lay||"—")+' · 😠 '+(q.aggr||"—")+(q.line?' · 🧬 '+esc(q.line):'')+(q.replacedAt?' · '+t("hq_replaced_on")+' '+q.replacedAt:'')+'</span>'
          +'<button type="button" class="btn sm gh" style="padding:2px 7px;font-size:.65rem;" onclick="hqDelete(\''+hiveId+'\',\''+q.id+'\')">🗑️</button></div>';
      }).join("");
  }
  return html;
}
window.hqReplaceToggle=function(hiveId,on){
  _hqReplace=!!on;
  var box=$q("hqBox");if(box)box.innerHTML=hqBoxHTML(hiveId);
};
window.hqDelete=function(hiveId,qid){
  showConfirm(t("hq_del_c"),function(){
    // her daughters are re-attached to her mother, so the line is not split
    var dq=BM.regine.rand(qid),gm=dq&&typeof qMother==="function"?qMother(dq):null;
    BM.regine.randuri().forEach(function(q){if(q.id!==qid&&typeof qMother==="function"&&qMother(q)===dq){q.motherQ=gm?gm.id:null;q.motherSet=true;}});
    BM.regine.pastreaza(function(q){return q.id!==qid;});
    save(false);_hqReplace=false;
    var box=$q("hqBox");if(box)box.innerHTML=hqBoxHTML(hiveId);
    renderHives();
  });
};
function hqRead(){
  return{yr:parseInt(($q("qY")||{}).value)||null,race:($q("qR")||{}).value||"",lay:parseInt(($q("qLy")||{}).value)||null,aggr:parseInt(($q("qAg")||{}).value)||null,orig:($q("qOr")||{}).value||"",origHive:(function(){var w=document.getElementById("qOHw");return w&&w.style.display==="none"?null:(($q("qOH")||{}).value||null);})(),line:(($q("qLn")||{}).value||"").trim(),status:($q("qSt")||{}).value||"activă",from:($q("qFr")||{}).value||null};
}

// ── Hive inspections (merged from the Inspections module) ─────────
var _hvInspOpen={};    // hives with the inspection list expanded
var _hvInspDetail={};  // inspections expanded in detail
// ❄️ Wintering status: the hive is "în iernare" while its latest inspection is a winter-mode one.
// since = first winter-mode inspection of the current run; food / frames = from the latest check.
// It ends by itself with the first normal (non-winter) inspection.
function hvWinterState(h){
  var l=hvInsps(h.id);if(!l.length||!l[0].winterMode)return null;
  var since=l[0].date;for(var k=0;k<l.length&&l[k].winterMode;k++)since=l[k].date;
  var w=l[0].wch||{};
  return{since:since,food:w.food||"",frames:l[0].winter&&l[0].winter.frames!=null?l[0].winter.frames:null,last:l[0].date};
}
// ⬢ plastic-foundation frames in the hive (badge on the card)
function hvPlBadge(h){var n=parseInt(h&&h.plastic)||0;return n?'<span class="bg hv-pl" title="Rame cu fundație de plastic">⬢ '+n+' plastic</span>':(h&&h.plAny?'<span class="bg hv-pl" title="Are rame cu fundație de plastic">⬢ plastic</span>':'');}
function hvWinterBanner(h){
  var w=hvWinterState(h);if(!w)return"";
  var fd={ok:["ok","provizii suficiente"],limit:["lim","provizii la limită"],low:["low","provizii insuficiente — de hrănit"]}[w.food]||null;
  return'<div class="hv-win'+(fd?" "+fd[0]:"")+'">'+ico("stare_iernare","❄️","ic-in")+' <b>În iernare</b> din '+devFmt(w.since)
    +(w.frames!=null?' · 🐝 ghem pe '+w.frames+' rame':'')+(fd?' · 🍯 '+fd[1]:'')+'</div>';
}
// a hive's inspections, newest first — from the per-hive index (BM.idx, api.js), built once per data change
function hvInsps(hiveId){return BM.idx.inspectii(hiveId);}
function hvDaysSince(dateStr){
  var a=new Date(dateStr);a.setHours(0,0,0,0);var b=new Date();b.setHours(0,0,0,0);
  return Math.round((b-a)/86400000);
}
function hvThreshold(){return parseInt(D.settings.inspAlertThreshold)||INSP_ALERT_DEFAULT;}

// Active migration: departed (start ≤ today) and not returned (no return date, or in the future).
// The field appears ONLY for hives currently on migration.
function hvPastActive(hiveId){return pTripOf(hiveId);}   // the trip the hive is currently on (pastorage.js)
// „Sub hrănire”: has an ongoing feeding (started and not stopped — see feeding.js)
function hvIsFed(hiveId){return fdActiveFor(hiveId).length>0;}
// „Sub tratament”: treatments on this hive or on all hives (empty hiveId)
// active = start ≤ today ≤ end (no end date = that day only)
function hvTreatInfo(hiveId){
  var today=todayISO();
  var trs=BM.tratamente.randuri().filter(function(tr){return tr.date&&(!tr.hiveId||tr.hiveId===hiveId);});
  var end=function(tr){return trEnd(tr,hiveId);};
  return{
    active:trs.filter(function(tr){return trIsActive(tr,hiveId,today);}).sort(function(a,b){return end(a)<end(b)?-1:1;}),
    planned:trs.filter(function(tr){return trIsPlanned(tr,today);}).sort(function(a,b){return a.date<b.date?-1:1;})[0]||null,
    last:trs.filter(function(tr){return !trIsPlanned(tr,today)&&tr.date<=today&&!trIsActive(tr,hiveId,today);}).sort(function(a,b){return end(a)>end(b)?-1:1;})[0]||null,
    today:today
  };
}
// ═══════════════════════════════════════════
// DISPLAY — hive card
// ═══════════════════════════════════════════
// Card layout (top to bottom, in the order you look at a hive):
// Rule: the card shows ONLY what is happening now (no „Nu” fields).
//  1. Header: hive no., name, strength + status; location · model · material; queen (one line)
//     (left colored bar = status: green / yellow / red)
//  2. „În pastorare” band — only if the hive is currently on migration
//  3. „Ongoing” rows — only if any: 🍬 being fed · 💊 under treatment
//     (+ varroa count and ➕ Numără) · 🗓️ treatment within ≤ 7 days
//     · 👑 new queen / 💞 mating / 🥚 check laying · 🐝 new bees · ✂️ check queen cells
//     (the latter only if requested at inspection — see devcalc.js)
//  4. Brood-box frames: total + brood / food bar (+ supers, only if any)
//  5. Inspections: latest inspection + collapsible history
//  6. Actions: New inspection (primary), Edit, Delete

function hvAgo(dateStr){
  var d=hvDaysSince(dateStr);
  if(d<=0)return t("hv_today");
  if(d===1)return t("hv_yday");
  return t("hv_ago_pre")+d+" "+t("hv_days")+t("hv_ago_post");
}

// Queen: always, on one short line (status shown only if not „activă”)
function hvQueenLine(h){
  var q=hqCurrent(h.id);
  if(!q)return'<div class="hv-q bad">'+ico("btn_matca","👑","ic-in")+' '+t("h_no_q")+'</div>';
  var stCls=(t("qs_cls")||{})[q.status]||"gy";
  var sc=typeof qScoreOf==="function"?qScoreOf(q):null;
  return'<div class="hv-q">'+icoMarcaj(q.yr,ico("btn_matca","👑","ic-in"))+' <b>'+esc(q.race||"Rasă nenotată")+'</b>'+(q.yr?' <span class="hv-dim">\''+String(q.yr).slice(2)+'</span>':'')+(typeof qCodeTag==="function"?' '+qCodeTag(q):'')+(sc!=null?' '+genScoreBadge(sc):'')
    +(q.status&&q.status!=="activă"?' <span class="bg '+stCls+'">'+cap(hqStatusLbl(q.status))+'</span>':'')+'</div>';
}

// A status row (shown only when something is happening)
function hvStRow(tone,icon,title,sub,onclick,btn){
  return'<div class="hv-st t-'+tone+'"'+(onclick?' onclick="'+onclick+'" role="button"':'')+'>'
    +'<span class="hv-st-i">'+icon+'</span>'
    +'<div class="hv-st-b"><div class="hv-st-t">'+cap(title)+'</div>'+(sub?'<div class="hv-st-s">'+cap(sub)+'</div>':'')+'</div>'
    +(btn||'')+'</div>';
}

// Hive status rows — only what is ongoing:
//   🍬 being fed (with last amount)  ·  💊 under treatment (with varroa count)
//   💊 treatment starting within ≤ 7 days
function hvStatusHTML(h){
  var rows=[];
  // Ongoing feeding (type + total given) and planned feeding (always; red when the day has come)
  fdActiveFor(h.id).forEach(function(f){
    rows.push(hvStRow("ok",fdTypeIco(f),L2("Sub hrănire","Being fed")+' · '+esc(fdTypeShort(f))+(fdQtyTxt(f)?' · <b>'+fdQtyTxt(f)+'</b>':''),
      L2("pornită","started")+' '+hvAgo(f.date)+' · '+L2("ziua","day")+' '+fdDayN(f),"go('hranire')",
      '<button class="hv-vrc-add fd-stop-b" onclick="event.stopPropagation();fdStopM(\''+f.id+'\',\''+h.id+'\')">⏹️ '+L2("Oprește","Stop")+'</button>'));
  });
  var fp=fdPlannedFor(h.id)[0];
  if(fp){
    var fd=-hvDaysSince(fp.date);
    rows.push(hvStRow(fd<=0?"bad":"warn","🗓️",L2("Hrănire planificată","Planned feeding")+' · '+esc(fdTypeShort(fp))+' · '+fp.date,
      fd<0?L2("Întârziată","Overdue")+' '+(-fd)+' '+t("hv_days"):fd===0?L2("Azi","Today"):fd===1?L2("Mâine","Tomorrow"):L2("În","In")+' '+fd+' '+t("hv_days"),"go('hranire')",
      '<button class="hv-vrc-add fd-go-b" onclick="event.stopPropagation();fdStartM(\''+fp.id+'\',\''+h.id+'\')">▶ '+L2("Am hrănit","Fed")+'</button>'));
  }
  // Ongoing treatments (no product name — see Tratamente). Finished → disappears.
  var x=hvTreatInfo(h.id);
  x.active.slice().sort(function(a,b){return(trIsVarroa(b)?1:0)-(trIsVarroa(a)?1:0);}).forEach(function(tr){
    var e=trEnd(tr,h.id),left=hvDaysSince(x.today)-hvDaysSince(e);
    var sub=(e===x.today&&!tr.endDate)?t("hv_tr_today"):t("hv_tr_until")+" "+e+(left>0?" · "+(t("hv_tr_left")?t("hv_tr_left")+" ":"")+left+" "+t("hv_days"):"");
    var btn="";
    if(trIsVarroa(tr)){
      var s=trStats(tr,h.id);
      sub+='<br>🕷️ '+(s.during?'<b>'+s.total+'</b> '+L2("căzuți","fallen")+' · '+s.during+' '+L2("num.","counts")+(s.last?' · '+hvAgo(s.last.date):''):'<span class="hv-dim">'+L2("nicio numărătoare încă","no counts yet")+'</span>');
      btn='<button class="hv-vrc-add" title="'+L2("Numărătoare varroa","Varroa count")+'" onclick="event.stopPropagation();vrM(\'\',{hiveId:\''+h.id+'\',treatmentId:\''+tr.id+'\'})">➕ '+L2("Numără","Count")+'</button>';
    }else sub+='<br>🩺 '+L2("alt scop","other purpose");
    rows.push(hvStRow("info","💊",L2("Sub tratament","Under treatment"),sub,"go('treatments')",btn));
  });
  // Planned treatment: only in the last 7 days before, in red (also when another treatment is ongoing)
  // a plan whose day has passed is NOT „under treatment”: it is shown as late until the beekeeper starts it
  if(x.planned&&trLateDays(x.planned,x.today)){
    var ld=trLateDays(x.planned,x.today);
    rows.push(hvStRow("bad","⚠️","Începe tratamentul planificat",esc(trShort(x.planned)||"")+" — era pe "+devFmt(x.planned.date)+", întârziat cu "+ld+" "+(ld===1?"zi":"zile")+" · nu e început","trStartM('"+x.planned.id+"')"));
  }else if(x.planned){
    var inD=hvDaysSince(x.today)-hvDaysSince(x.planned.date);
    if(inD<=7)rows.push(hvStRow("bad","🗓️",L2("Tratament planificat","Planned treatment")+' · '+x.planned.date,
      inD<=0?L2("Azi — începe-l din inspecție","Today"):inD<=1?L2("Mâine","Tomorrow"):L2("În","In")+" "+inD+" "+t("hv_days"),"go('treatments')"));
  }
  // New queen / mating / laying, new bees, queen-cell check — from calculations ticked at inspection
  rows=rows.concat(devHiveRows(h));
  // advice computed from the hive's own data: swarming risk, space, varroa level, colony going down, winter stores (advisor.js)
  if(typeof sfHiveRows==="function")rows=rows.concat(sfHiveRows(h));
  return rows.length?'<div class="hv-sec hv-sts">'+rows.join("")+'</div>':'';
}

// frames of each brood box: the saved ones if they still add up to the totals, otherwise spread from the totals
// (older inspections / hives edited by hand) — so every hive with 2+ boxes shows its boxes the same way
function hvNestF(h){
  var ns=parseInt(h.nests)||1,nf=h.nestF,b=parseInt(h.fB)||0,f=parseInt(h.fH)||0,e=parseInt(h.fE)||0;
  var sum=function(k){return(nf||[]).reduce(function(t,x){return t+(k==="e"?(parseInt(x.e)||0)+(parseInt(x.n)||0):(parseInt(x[k])||0));},0);};
  if(Array.isArray(nf)&&nf.length===ns&&sum("b")===b&&sum("f")===f&&sum("e")===e)return nf;
  return typeof nstSplit==="function"?nstSplit(b,f,e,ns,hvCap1(h)):[];
}
// Brood-box frames: total + brood / food bar
function hvFramesHTML(h,withMags){
  var b=parseInt(h.fB)||0,f=parseInt(h.fH)||0,e=parseInt(h.fE)||0,tot=b+f+e,ns=parseInt(h.nests)||1,cap=hvCap(h),W=Math.max(cap,tot)||1;
  var pc=function(n){return(n/W*100).toFixed(1);},tip=h.kind==="roi"?null:hvNestTip(h,b,f,e,ns);
  return'<div class="hv-sec hv-fr">'
    +'<div class="hv-fr-top"><span class="hv-tl">📊 '+t("hv_nest")+(ns>1?' <span class="bg gb">2 cuiburi</span>':'')+'</span>'
    +'<span class="hv-fr-tot"><b>'+tot+'</b>/'+cap+' '+t("hv_frames")+'</span>'
    +'</div>'
    // bar = the box capacity: brood · food · empty frames · free space
    +'<div class="hv-bar">'+(tot?'<i class="b" style="width:'+pc(b)+'%"></i><i class="f" style="width:'+pc(f)+'%"></i>'+(e?'<i class="e" style="width:'+pc(e)+'%"></i>':''):'')+'</div>'
    +'<div class="hv-leg"><span><i class="dot b"></i><b>'+b+'</b> '+t("hv_brood_l")+'</span><span><i class="dot f"></i><b>'+f+'</b> '+t("hv_food_l")+'</span>'
    +(e?'<span><i class="dot e"></i><b>'+e+'</b> goale</span>':'')+(cap>tot?'<span class="hv-ts">'+(cap-tot)+' loc liber</span>':'')
    // ❄️ cold season: the cluster size (frames with bees) is what the strength is based on
    +(h.bees!=null&&h.beesDate&&(function(){var m=parseInt(todayISO().slice(5,7));return m>=10||m<=3;})()&&hvDaysSince(h.beesDate)<120?'<span title="Rame cu albine la inspecția din '+devFmt(h.beesDate)+'">'+ico("hv_rame_albine","🐝","ic-in")+' <b>'+h.bees+'</b> cu albine</span>':'')
    +'</div>'
    // 🏠 2+ brood boxes: frames of each box (top box first)
    +(ns>1?'<div class="hv-nests">'+hvNestF(h).map(function(x,i){
        var nb=parseInt(x.b)||0,nf=parseInt(x.f)||0,ne=(parseInt(x.e)||0)+(parseInt(x.n)||0),nt=nb+nf+ne,c1=parseInt(x.size)||hvCap1(h),w=Math.max(c1,nt)||1,q=function(n){return(n/w*100).toFixed(1);};
        return'<div class="hv-nest"><div class="hv-nest-t"><b>Cuibul '+(i+1)+'</b><span class="hv-ts">'+(i===0?"jos":i===ns-1?"sus":"")+'</span><span class="hv-nest-n"><b>'+nt+'</b>/'+c1+'</span></div>'
          +'<div class="hv-bar hv-bar-s"><i class="b" style="width:'+q(nb)+'%"></i><i class="f" style="width:'+q(nf)+'%"></i>'+(ne?'<i class="e" style="width:'+q(ne)+'%"></i>':'')+'</div>'
          +'<div class="hv-nest-l">'+nb+' puiet · '+nf+' mâncare'+(parseInt(x.e)?' · '+x.e+' clădite':'')+(parseInt(x.n)?' · '+x.n+' noi':'')+(c1>nt?' · '+(c1-nt)+' libere':'')+'</div></div>';}).reverse().join("")+'</div>':'')
    +(tip?'<div class="hv-tip '+tip.c+'">'+tip.t+'</div>':'')
    +(withMags?hvMagsHTML(h):'')   // ★ capping-percentage module — in Pastorare
    +'</div>';
}

// „În pastorare” band (only if active)
function hvPastBanner(h){
  var p=hvPastActive(h.id);if(!p)return"";
  return'<div class="hv-past" onclick="go(\'pastorare\')" role="button">'
    +'<div><b>'+t("hv_past")+'</b> · 📍 '+esc(p.location||"—")+(p.target?' · 🌸 '+esc(p.target):'')+'</div>'
    +'<div class="hv-ts">'+cap(t("hv_left"))+' '+hvAgo(p.startDate)+' · '+((p.plannedEnd||(!p.trip&&p.endDate))?t("hv_past_back")+' '+(p.plannedEnd||p.endDate):t("hv_past_open"))+'</div>'
    +'</div>';
}

// Inspections: latest + collapsible history (each inspection expands in detail).
// Lazy: the rows are built only when the history is opened and an inspection's full card only when it is
// expanded — with years of weekly inspections the Hives page would otherwise build thousands of hidden cards.
function hvInspDetailHTML(i){
  return inspCardHTML(i,false).replace('<div class="c">','<div class="c" style="margin:4px 0 8px;padding:10px;box-shadow:none;background:rgba(255,255,255,.03);">');
}
function hvInspRowsHTML(insps){
  return insps.map(function(i){
    var det=!!_hvInspDetail[i.id];
    var detail=det?hvInspDetailHTML(i):"";
    return'<div class="hv-ir">'
      +'<div class="hv-ir-h" onclick="hvInspDetail(\''+i.id+'\')">'
      +'<span class="hv-ir-d">'+i.date+'</span>'
      +(i.transfer?'<span class="bg gb">🔄 transfer</span><span class="bg gy">🥚 '+(i.fB||0)+'</span><span class="bg gg">🍯 '+inspFood(i)+'</span>'
        :i.winterMode?'<span class="bg gb">❄️</span>'+(i.winter&&i.winter.frames!=null?'<span class="bg gy">🐝 '+i.winter.frames+'</span>':'')
        :'<span class="bg '+(i.qSeen?"gg":"gy")+'">'+(i.qSeen?"👑✅":"👑❓")+'</span>'
      +'<span class="bg gy">🥚 '+(i.fB||0)+'</span>'
      +'<span class="bg gg">🍯 '+inspFood(i)+'</span>')
      +(i.weight&&i.weight.kg?'<span class="bg gb">⚖️ '+String(i.weight.kg).replace(".",",")+'</span>':"")
      +(i.botci?'<span class="bg gr">🐛</span>':"")
      +(i.pastId?'<span class="bg gb" title="'+esc(i.pastLoc||"")+'">🚚</span>':"")
      +((i.diseases||[]).length?'<span class="bg gr">🦠</span>':"")
      +'<span id="hvIDA_'+i.id+'" class="hv-arr">'+(det?"▲":"▼")+'</span></div>'
      +'<div id="hvID_'+i.id+'" style="display:'+(det?"block":"none")+'">'+detail+'</div>'
      +'</div>';
  }).join("");
}
function hvInspSecHTML(h,insps){
  var open=!!_hvInspOpen[h.id],li=insps[0];
  var late=!hvIsNuc(h)&&!hvWinterState(h)&&(!li||hvDaysSince(li.date)>=hvThreshold());   // nucs and wintering hives have no weekly warning
  var rows=open?hvInspRowsHTML(insps):"";
  return'<div class="hv-sec hv-ins-w">'
    +'<div class="hv-ins'+(late?' late':'')+'" onclick="hvInspToggle(\''+h.id+'\')" role="button">'
    +'<span>📋 '+t("hv_insp_l")+' <span class="bg gy">'+insps.length+'</span></span>'
    +'<span class="hv-ins-last">'+(late?'⚠️ ':'')+cap(li?t("hv_last")+': '+hvAgo(li.date):t("hv_never_insp"))
    +' <span id="hvIA_'+h.id+'" class="hv-arr">'+(open?"▲":"▼")+'</span></span></div>'
    +'<div id="hvI_'+h.id+'" class="hv-ins-list"'+(insps.length&&!open?' data-lazy="1"':'')+' style="display:'+(open?"block":"none")+';">'
    +(insps.length?rows:'<div class="hv-ts" style="padding:8px 2px;">'+t("hv_insp_none")+'</div>')
    +'</div></div>';
}

// Full card — layout (mobile first):
//   header: number · name · place / model · hive drawing
//   chips:  strength · health · ❄️ wintering · ⬢ plastic
//   queen line · banners (wintering, migration) · ongoing (feeding, treatment) · frames · inspections · actions
function hvChipsHTML(h){
  var sc=h.sc==="red"?["gr","🔴 Problemă"]:h.sc==="yellow"?["gy","🟡 Atenție"]:["gg","🟢 Sănătos"];
  return'<div class="hv-chips">'+sBadge(h.str)+'<span class="bg '+sc[0]+'">'+sc[1]+'</span>'
    +hvPlBadge(h)+(typeof cuHiveBadge==='function'?cuHiveBadge(h):'')+'</div>';   // ❄️ wintering has its own band below
}
// 🗂️ Folded hive cards: a card starts closed (header + state chips) and opens, to its full form, on a tap on the header.
// Which cards are open is kept in D.settings.cardOpen {hiveId:1}.
function hvCardIsOpen(id){var o=D.settings.cardOpen;return !!(o&&o[id]);}
window.hvCardTog=function(ev,id){
  if(ev&&ev.target&&ev.target.closest&&ev.target.closest(".hv-name-e"))return;   // the name opens the edit form
  var o=D.settings.cardOpen;if(!o||typeof o!=="object")o=D.settings.cardOpen={};
  if(o[id])delete o[id];else o[id]=1;save(false);
  var open=!!o[id];
  Array.prototype.forEach.call(document.querySelectorAll('[data-hc="'+id+'"]'),function(c){c.classList.toggle("fold",!open);var a=c.querySelector(".hv-fa");if(a)a.textContent=open?"▲":"▼";});
};
function hvCardHTML(h,opt){
  opt=opt||{};
  var insps=hvInsps(h.id);
  var sc=h.sc==="red"?"red":h.sc==="yellow"?"yellow":"green";
  var meta=[h.loc?"📍 "+esc(h.loc):"",(h.mod?ico(icoStup(h),"","ic-in")+" ":"")+esc((h.mod||"").replace(/\s*rame$/i,"")),h.mat?matIc(h.mat)+" "+esc(h.mat):""].filter(Boolean).join(" · ");
  var isOpen=hvCardIsOpen(h.id);
  return'<div data-hc="'+h.id+'" class="c hv-card'+(isOpen?"":" fold")+' s-'+sc+'">'
    // 1. header
    +'<div class="hv-sec hv-hd" onclick="hvCardTog(event,\''+h.id+'\')">'
    +'<span class="hv-num">'+(h.num||"·")+'</span>'
    // name (or the small ✏️ next to it) opens the hive's edit form — kept away from the inspection buttons
    +'<div class="hv-hd-t"><div class="hv-name hv-name-e" role="button" onclick="hiveM(\''+h.id+'\')" title="'+t("hv_edit")+'">'+esc(h.name)+'<span class="hv-edit" aria-label="'+t("hv_edit")+'">✏️</span></div>'
    +'<div class="hv-meta">'+meta+'</div></div>'
    +'<div class="hv-hd-r"><span class="hv-arr hv-fa">'+(isOpen?"▲":"▼")+'</span>'+hvHiveIcon(h)+'</div>'
    +'</div>'
    +'<div class="hv-sub">'+hvChipsHTML(h)+hvQueenLine(h)
    +(h.notes?'<div class="hv-notes">📝 '+esc(h.notes)+'</div>':'')+'</div>'
    +hvWinterBanner(h)
    // 2. migration
    +(opt.past?'':hvPastBanner(h))
    // 3. what's ongoing (only if anything): feeding, treatment (+ varroa count), planned treatment
    +hvStatusHTML(h)
    // 4. frames
    +hvFramesHTML(h,opt.past)
    // 5. inspections
    +hvInspSecHTML(h,insps)
    // 6. actions: one main button + small round ones
    +'<div class="hv-sec hv-act">'
    +'<button class="btn hv-act-main" onclick="inspM(\''+h.id+'\')">'+ico("btn_inspectie","🔍","ic-in")+' '+t("hv_new_insp")+'</button>'
    +'<button class="hv-ib" onclick="vcOpen(\''+h.id+'\')" title="Inspecție vocală" aria-label="Inspecție vocală">'+ico("btn_voce","🎙️","ic-ib")+'</button>'
    +'<button class="hv-ib" onclick="nucM(\'\',\''+h.id+'\')" title="Fă roi din acest stup" aria-label="Fă roi din acest stup">🐝</button>'
    +'<button class="hv-ib hv-del" onclick="delH(\''+h.id+'\')" title="'+t("h_del_c")+'" aria-label="Șterge stupul">🗑️</button>'
    +'</div>'
    +'</div>';
}
// builds what was left out (lazy): the history rows of a hive / the full card of one inspection
function hvInspFill(hid){
  var el=document.getElementById("hvI_"+hid);
  if(el&&el.getAttribute("data-lazy")){el.removeAttribute("data-lazy");el.innerHTML=hvInspRowsHTML(hvInsps(hid));}
  return el;
}
function hvInspDetailFill(id){
  var el=document.getElementById("hvID_"+id);
  if(el&&!el.firstChild){var i=BM.inspectii.get(id);if(i)el.innerHTML=hvInspDetailHTML(i);}
  return el;
}
window.hvInspToggle=function(hid){
  _hvInspOpen[hid]=!_hvInspOpen[hid];
  var el=_hvInspOpen[hid]?hvInspFill(hid):document.getElementById("hvI_"+hid);if(el)el.style.display=_hvInspOpen[hid]?"block":"none";
  var ar=document.getElementById("hvIA_"+hid);if(ar)ar.textContent=_hvInspOpen[hid]?"▲":"▼";
};
window.hvInspDetail=function(id){
  _hvInspDetail[id]=!_hvInspDetail[id];
  var el=_hvInspDetail[id]?hvInspDetailFill(id):document.getElementById("hvID_"+id);if(el)el.style.display=_hvInspDetail[id]?"block":"none";
  var ar=document.getElementById("hvIDA_"+id);if(ar)ar.textContent=_hvInspDetail[id]?"▲":"▼";
};

// ═══════════════════════════════════════════
// DISPLAY — Hives page
// ═══════════════════════════════════════════
// Quick summary at the top of the Hives page
function hvSummaryHTML(){
  var hs=BM.stupi.randuri().filter(function(h){return !hvIsNuc(h);});
  var n=function(f){return hs.filter(f).length;};
  var chips=[
    ['gg',ico("stare_puternic","💪","ic-in")+' '+n(function(h){return h.str==="puternic";})+' '+t("hv_s_strong")],
    ['gy',ico("stare_mediu","⚡","ic-in")+' '+n(function(h){return h.str==="mediu";})+' '+t("hv_s_med")],
    ['gr',ico("stare_slab","⚠️","ic-in")+' '+n(function(h){return h.str==="slab";})+' '+t("hv_s_weak")]
  ];
  var tr=n(function(h){return hvTreatInfo(h.id).active.length>0;});
  var pa=n(function(h){return !!hvPastActive(h.id);});
  var fe=n(function(h){return hvIsFed(h.id);});
  if(tr)chips.push(['gb','💊 '+tr+' '+t("hv_s_tr")]);
  if(pa)chips.push(['gb','🚚 '+pa+' '+t("hv_s_past")]);
  if(fe)chips.push(['gg',ico("stare_sub_hranire","🍬","ic-in")+' '+fe+' '+t("hv_s_fed")]);
  var wi=n(function(h){return !!hvWinterState(h);});
  if(wi)chips.push(['gb',ico("stare_iernare","❄️","ic-in")+' '+wi+' în iernare']);

  return'<div class="hv-sum">'+chips.map(function(c){return'<span class="bg '+c[0]+'">'+c[1]+'</span>';}).join("")+'</div>';
}

// Alert: hives not inspected beyond the threshold in Settings
function hvAlertHTML(){
  var th=hvThreshold();
  // wintering hives: no weekly alert
  var late=BM.inspectii.neinspectati(th).map(function(x){return{h:x.h,d:x.zile};});
  if(!late.length)return"";
  return'<div class="sa hv-alert">'
    +'<div><strong>⚠️ '+t("insp_alert_title")+'</strong> <span class="hv-ts">· '+t("hv_alert_lbl")+' '+th+' '+t("hv_days")+'</span></div>'
    +'<div class="hv-alert-c">'+late.map(function(x){
      return'<span class="bg gr" role="button" onclick="inspM(\''+x.h.id+'\')">🔍 '+esc(x.h.name)+' · '+(x.d===null?t("hv_never"):x.d+' '+t("hv_days"))+'</span>';
    }).join("")+'</div>'
    +'</div>';
}

// Supers: number of supers on the hive (old hives only had Yes/No → 1 / 0)
function hvMagCount(h){if(!h)return 0;if(h.magCount!=null)return parseInt(h.magCount)||0;return h.hasMag?1:0;}
// Each super: {f: frames, cap: % capped}; [0] = bottom (above brood box). Old hives → from count × frames/super
function hvMags(h){
  if(!h)return[];
  var n=hvMagCount(h),per=parseInt(h.magF)||10;
  var a=Array.isArray(h.mags)?h.mags.slice(0,n):[];
  while(a.length<n)a.push({f:per,cap:0});
  return a.map(function(m){return{f:parseInt(m.f)||0,cap:parseInt(m.cap)||0,h:m.h,e:m.e,n:m.n,size:m.size};});
}
// Small drawing: roof + one super each (colored by % capped) + body (brood box)
// The hive picture with as many supers as the hive really has; beside each super, at its height, a small bar
// filled by its % capped frames (the bars of the old CSS drawing, now next to the picture).
// The picture (160×160, card_cu_magazii) is cut in three: roof (rows 4–31), one super (rows 42–60, repeated),
// brood box + stand (rows 78–155). Drawn as an SVG, top super first; the bars are in a column to the right.
function hvSupersPic(ms){
  var src=POZEDB.src(POZEDB.pt("card_cu_magazii"));if(!src)return"";
  var n=ms.length,R=[4,28],S=[42,18],B=[78,77],H=R[1]+S[1]*n+B[1],y=0,BX=168,BW=58,W=BX+BW+2;
  var part=function(top,h){var s='<svg x="0" y="'+y+'" width="160" height="'+h+'" viewBox="0 '+top+' 160 '+h+'"><image href="'+src+'" width="160" height="160"/></svg>';y+=h;return s;};
  var o=part(R[0],R[1]);
  for(var i=n-1;i>=0;i--){var c=Math.max(0,Math.min(100,parseInt(ms[i].cap)||0)),by=y+2,bh=S[1]-3;
    o+=part(S[0],S[1])
      +'<g><title>M'+(i+1)+': '+c+'%</title><rect x="'+BX+'" y="'+by+'" width="'+BW+'" height="'+bh+'" rx="'+(bh/2)+'" fill="rgba(247,215,116,.14)" stroke="rgba(247,215,116,.4)" stroke-width="1.5"/>'
      +(c?'<rect x="'+BX+'" y="'+by+'" width="'+(BW*c/100).toFixed(1)+'" height="'+bh+'" rx="'+(bh/2)+'" fill="'+magPctCol(c)+'"/>':'')+'</g>';}
  o+=part(B[0],B[1]);
  return'<svg class="ic ic-hv hv-sup" viewBox="0 0 '+W+' '+H+'" style="width:'+Math.round(62*W/160)+'px;height:'+Math.round(62*H/160)+'px" role="img">'+o+'</svg>';
}
function hvHiveIcon(h){
  var ms=hvMags(h),n=ms.length,shown=Math.min(n,6),sup="",ns=Math.max(1,Math.min(3,parseInt(h&&h.nests)||1)),bx="";
  for(var j=0;j<ns;j++)bx+='<i class="b'+(j<ns-1?' b2':'')+'"></i>';
  for(var i=shown-1;i>=0;i--)sup+='<i class="s" style="'+magBarStyle(ms[i].cap)+'"></i>';
  var lbl=n?n+' '+(n===1?L2("magazie","super"):L2("magazii","supers"))+' — '+ms.map(function(m,i){return'M'+(i+1)+': '+m.cap+'%';}).reverse().join(', '):L2("fără magazie","no super");
  lbl=(ns>1?ns+" cuiburi · ":"")+lbl;
  // non-standard hive (boxes of more than 12 frames) → drawn wide, with the frames per box under it
  var big=Math.max(hvCap1(h),(Array.isArray(h&&h.nestF)?h.nestF:[]).reduce(function(a,x){return Math.max(a,parseInt(x.size)||0);},0));
  // drawn icon pack on → the picture of the hive (with supers / by model) instead of the small CSS drawing
  if(icoOn()){var pn=hvWinterState(h)?"card_iernare":n?"card_cu_magazii":icoStup(h);   // wintering → the snowy hive
    if(POZEDB.are(pn))return'<div class="hv-ico pic'+(pn==="card_cu_magazii"?' sup':'')+'" title="'+lbl+'">'+(pn==="card_cu_magazii"?hvSupersPic(ms.slice(0,shown)):ico(pn,"","ic-hv"))
    +(n||ns>1||big>12?'<span class="hv-ico-n">'+[big>12?big+' rame':'',ns>1?ns+' '+L2("cuib.","boxes"):'',n?n+' '+L2("mag.","sup."):''].filter(Boolean).join(' · ')+'</span>':'')+'</div>';}
  if(big>12){return'<div class="hv-ico wide" title="Stup nestandard · '+big+' rame / cuib · '+lbl+'"><i class="r"></i>'+(n>6?'<i class="more">+'+(n-6)+'</i>':'')+sup+bx+'<i class="ft"></i>'
    +'<span class="hv-ico-n">'+big+' rame'+(ns>1?' · '+ns+' cuib.':'')+(n?' · '+n+' mag.':'')+'</span></div>';}
  return'<div class="hv-ico" title="'+lbl+'"><i class="r"></i>'+(n>6?'<i class="more">+'+(n-6)+'</i>':'')+sup+bx+'<i class="ft"></i>'
    +(n||ns>1?'<span class="hv-ico-n">'+[ns>1?ns+' '+L2("cuib.","boxes"):'',n?n+' '+L2("mag.","sup."):''].filter(Boolean).join(' · ')+'</span>':'')+'</div>';
}
// ★ „CAPPING-PERCENTAGE MODULE” (kept for Pastorare — currently unused on the card, at your request, 26.10.2026)
// Stack of supers (top → bottom), each with a bar colored by % capped frames + frame count.
// Usage: hvMagsHTML(hive) → HTML; .hv-mgs / .hv-mg* styles are in css/style.css.
function hvMagsHTML(h){
  var ms=hvMags(h),n=ms.length;if(!n)return"";
  var rows="";
  for(var i=n-1;i>=0;i--){var m=ms[i];
    rows+='<div class="hv-mg"><span class="hv-mg-n">M'+(i+1)+'</span>'
      +'<div class="hv-mg-bar'+(m.cap<25?' lo':'')+'" style="'+magBarStyle(m.cap)+'"><span>'+m.cap+'%</span></div>'
      +'<span class="hv-mg-f">'+m.f+' '+L2("rame","fr.")+'</span></div>';}
  return'<div class="hv-mgs"><div class="hv-mgs-t"><span class="hv-tl">📦 '+n+' '+(n===1?L2("magazie","super"):L2("magazii","supers"))+'</span>'
    +'<span class="hv-ts">'+L2("% rame căpăcite","% capped frames")+'</span></div>'+rows+'</div>';
}

// Brood-box frames: total = brood frames + food frames (fH = food frames: honey + bee bread)
function hvTotal(h){return(parseInt(h.fB)||0)+(parseInt(h.fH)||0)+(parseInt(h.fE)||0);}   // brood + food + empty (built comb / foundation)
// how many frames fit: from the model („Dadant 12 rame” → 12, default 10) × brood boxes (1 or 2)
function hvCap1(h){if(h&&parseInt(h.nestSize))return parseInt(h.nestSize);var m=String((h&&h.mod)||"").match(/(\d+)\s*rame/);return m?parseInt(m[1]):10;}
function hvCap(h,nests){var n=parseInt(nests!=null?nests:(h&&h.nests))||1;
  if(h&&Array.isArray(h.nestF)&&h.nestF.length===n)return h.nestF.reduce(function(t,x){return t+(parseInt(x.size)||hvCap1(h));},0);
  return hvCap1(h)*n;}
// spring tip: brood filled the nest and no empty frame left → add one; nest full → 2nd box / super
function hvNestTip(h,b,f,e,nests){
  b=parseInt(b)||0;f=parseInt(f)||0;e=parseInt(e)||0;nests=parseInt(nests)||1;
  var cap=hvCap(h,nests),tot=b+f+e,m=parseInt(todayISO().slice(5,7));
  if(m<3||m>7||!tot)return null;   // only in the building season (March–July)
  if(tot>=cap){
    if(b>=Math.round(cap*0.6))return{c:"full",t:nests<2?"📦 Cuibul e plin ("+tot+"/"+cap+") — e timpul pentru al doilea cuib sau o magazie.":"📦 Cuiburile sunt pline ("+tot+"/"+cap+") — e timpul pentru o magazie."};
    return null;}
  if(e===0&&b>0&&b>=tot-1)return{c:"add",t:"➕ Puietul a umplut ramele — pune o ramă goală, ca matca să aibă unde oua ("+tot+"/"+cap+")."};
  return null;
}
window.hvUpdTotal=function(){var b=parseInt(($q("hFB")||{}).value)||0,f=parseInt(($q("hFH")||{}).value)||0,e=parseInt(($q("hFE")||{}).value)||0;var el=$q("hFT");if(el)el.value=b+f+e;var tx=$q("hFTt");if(tx)tx.textContent=b+f+e;};

// ── Hive list ───────────────────────────────────────────────
var _hvQ="";   // search text (kept across redraws)
function hvFilter(q){
  if(!q)return BM.stupi.randuri();
  q=q.toLowerCase();
  return BM.stupi.randuri().filter(function(h){
    var qn=hqCurrent(h.id);
    return(h.name+" "+h.loc+" "+String(h.num||"")+(qn?" "+(qn.race||"")+" "+(qn.line||""):"")).toLowerCase().indexOf(q)>=0;
  });
}
// The Hives page has 2 tabs: 🏠 Stupi (existing colonies) and 🐝 Roiuri (nucs in formation)
var _hvTab="hives";   // "hives" | "nucs"
function hvNucAlert(h){   // nuc needs attention: cannot raise a queen / laying check overdue
  if(nucNoQueenSrc(h)&&!hqCurrent(h.id))return true;
  var qs=devQueenState(h.id,todayISO());
  return !!(qs&&qs.phase==="laying");
}
function hvGridHTML(q){
  var nucTab=_hvTab==="nucs";
  var all=BM.stupi.randuri().filter(function(h){return nucTab?hvIsNuc(h):!hvIsNuc(h);});
  var list=hvFilter(q).filter(function(h){return nucTab?hvIsNuc(h):!hvIsNuc(h);});
  if(!all.length)return nucTab
    ?icoGol("gol_roiuri",L2("Niciun roi în formare. Apasă «🐝 Roi nou» sau butonul 🐝 de pe cardul unui stup donator.","No nucs in progress. Tap «🐝 New nuc» or the 🐝 button on a donor hive's card."),"al ali",ico("stupi_nucleu","🐝","ic-in"))
    :icoGol((D.inspections||[]).length?"gol_stupi":"gol_bun_venit",t("hv_empty"));
  if(!list.length)return'<div class="al ali">'+t("h_not_found")+' "'+esc(q)+'".</div>';
  if(nucTab)return'<div class="g gc hv-grid">'+list.map(nucCardHTML).join("")+'</div>';
  // hives away on migration: only a small band (full card is in Pastorare)
  var away=list.filter(function(h){return !!pTripOf(h.id);}),home=list.filter(function(h){return !pTripOf(h.id);});
  return(away.length?'<div class="tv-sec-t">🚚 '+L2("În pastorare","On migration")+' <span class="bg gy">'+away.length+'</span></div><div class="ps-tiles">'+away.map(pAwayTileHTML).join("")+'</div>'
      +(home.length?'<div class="tv-sec-t">🏠 '+L2("Acasă","At home")+' <span class="bg gy">'+home.length+'</span></div>':''):'')
    +(home.length?'<div class="g gc hv-grid">'+home.map(function(h){return hvCardHTML(h);}).join("")+'</div>':'');
}
window.hvTab=function(tab){_hvTab=tab;if(tab==="nucs")_hvNucStay=true;renderHives();};   // tapping 🐝 Roiuri opens the tab even when there is no nuc yet
function renderHives(q){
  // Search: updates only the list (search field stays focused, keyboard doesn't close)
  if(typeof q==="string"){
    _hvQ=q;
    var grid=document.getElementById("hvGrid");
    if(grid&&document.getElementById("hvSearch")){grid.innerHTML=hvGridHTML(_hvQ);return;}
  }
  var nu=BM.stupi.randuri().filter(hvIsNuc),st=BM.stupi.randuri().filter(function(h){return !hvIsNuc(h);});
  if(_hvTab==="nucs"&&!nu.length&&!_hvNucStay)_hvTab="hives";
  _hvNucStay=false;
  var nucTab=_hvTab==="nucs",cur=nucTab?nu:st,warn=nu.filter(hvNucAlert).length;
  var tabs='<div class="tv-tabs hv-tabs">'
    +'<button class="tv-tab'+(!nucTab?" on":"")+'" onclick="hvTab(\'hives\')">🏠 '+t("h_title")+' <span class="bg gy">'+st.length+'</span></button>'
    +'<button class="tv-tab'+(nucTab?" on":"")+'" onclick="hvTab(\'nucs\')">'+ico("meniu_roiuri","🐝","ic-in")+' '+L2("Roiuri","Nucs")+' <span class="bg gy">'+nu.length+'</span>'+(warn?' <span class="hv-tab-dot" title="'+L2("Cer atenție","Need attention")+'">⚠️</span>':'')+'</button>'
    +'</div>';
  setP('<div class="hv-top"><h2>'+icoPg("hives","fa-house","ic-h2")+' '+t("h_title")+'</h2>'
    +(nucTab?'<button class="btn" onclick="nucM()">🐝 '+L2("Roi nou","New nuc")+'</button>':'<button class="btn" onclick="hiveM()">'+t("h_new")+'</button>')+'</div>'
    +sfTodoHTML()      // 📋 „De făcut” sits above the Stupi / Roiuri tabs: it is about the whole apiary, not one tab
    +tabs
    +(!nucTab&&st.length?hvSummaryHTML():'')
    +(!nucTab?'':'<div class="hv-ts hv-nuc-note">'+L2("Roiurile nu au avertizarea de inspecție săptămânală. Când regina e împerecheată, roiul trece la 🏠 Stupi.","Nucs have no weekly inspection warning. Once the queen is mated, the nuc moves to 🏠 Hives.")+'</div>')
    +(cur.length>3?'<input id="hvSearch" class="hv-search" type="search" placeholder="'+t("h_search")+'" value="'+esc(_hvQ)+'" oninput="debouncedHiveSearch(this.value)">':'')
    +'<div id="hvGrid">'+hvGridHTML(cur.length>3?_hvQ:"")+'</div>');
}
var _hvNucStay=false;

window.delH=function(id){
  showConfirm(t("h_del_c"),function(){
    genArchiveStub(BM.stupi.get(id));   // trace in genealogy
    BM.stupi.pastreaza(function(h){return h.id!==id;});
    BM.inspectii.pastreaza(function(i){return i.hiveId!==id;});
    BM.regine.pastreaza(function(q){return q.hive!==id;});
    try{localStorage.removeItem("bmp5_hive_"+id);}catch(e){}
    save();renderHives();
  });
};

// ── Hive form (with the Queen section) ───────────────────
// Segmented choice (buttons) backed by a hidden input with the same id → $q(id).value keeps working
function segHTML(id,opts,cur,onchg){
  return'<input type="hidden" id="'+id+'" value="'+esc(cur)+'"><div class="seg" data-for="'+id+'">'
    +opts.map(function(o){return'<button type="button" class="seg-b'+(o[0]===cur?" on":"")+'" data-v="'+esc(o[0])+'" onclick="segSet(\''+id+'\',\''+o[0]+'\');'+(onchg||'')+'">'+o[1]+'</button>';}).join("")+'</div>';
}
window.segSet=function(id,v){
  var inp=$q(id);if(inp)inp.value=v;
  var box=document.querySelector('#MB .seg[data-for="'+id+'"]')||document.querySelector('.seg[data-for="'+id+'"]');
  if(box)[].forEach.call(box.querySelectorAll(".seg-b"),function(b){b.classList.toggle("on",b.dataset.v===v);});
};
// form group (card-like section with a title)
function fgHTML(title,inner,sub){return'<div class="fg"><div class="fg-t">'+title+(sub?'<span class="fg-s">'+sub+'</span>':'')+'</div>'+inner+'</div>';}

// ── Hive form (with the Queen section) ───────────────────
// Order: identification → the box → the colony now → the queen → notes; Save / Cancel stay at the bottom.
function hiveM(id){
  var h=id?BM.stupi.get(id):null;
  var mats=t("mat_opts"),mods=t("mod_opts");
  _hqReplace=false;
  var li=h?hvInsps(h.id)[0]:null;
  var magN=hvMagCount(h),magO='<option value="0"'+(magN===0?" selected":"")+'>Fără magazie</option>';
  for(var k=1;k<=8;k++)magO+='<option value="'+k+'"'+(magN===k?" selected":"")+'>'+k+' '+(k===1?"magazie":"magazii")+'</option>';
  openM('<div class="mt">'+(h?"✏️ "+esc(h.name):t("h_new_t"))+'</div>'
    // 1. identification
    +fgHTML("🏷️ Identificare",
      '<div class="r2"><div>'+L("Număr")+'<input id="hNum" type="number" inputmode="numeric" value="'+(esc(xv(h,"num","")))+'" placeholder="1"></div>'
      +'<div>'+L("Nume")+'<input id="hNm" value="'+(esc(xv(h,"name","")))+'" placeholder="'+t("h_name_ph")+'"></div></div>'
      +L("📍 Locație")+'<input id="hLc" value="'+(esc(xv(h,"loc","")))+'" placeholder="'+t("h_loc_ph")+'">')
    // 2. the box
    +fgHTML("📦 Stupul",
      '<div class="r2"><div>'+L("Model")+'<select id="hMd">'+mods.map(function(o){return'<option'+(xv(h,"mod","")=== o?" selected":"")+'>'+o+'</option>';}).join("")+'</select></div>'
      +'<div>'+L("Material")+'<select id="hMt">'+mats.map(function(o){return'<option'+(xv(h,"mat","")=== o?" selected":"")+'>'+o+'</option>';}).join("")+'</select></div></div>'
      +'<div class="r2"><div>'+L("Magazii")+'<select id="hMgN" onchange="document.getElementById(\'mRow\').style.visibility=this.value!==\'0\'?\'visible\':\'hidden\'">'+magO+'</select></div>'
      +'<div id="mRow" style="visibility:'+(magN?"visible":"hidden")+'">'+L("Rame / magazie")+'<input id="hMgF" type="number" inputmode="numeric" value="'+(esc(xv(h,"magF",10)))+'"></div></div>'
      +'<div class="r2"><div>'+L("⬢ Rame cu plastic")+'<input id="hPl" type="number" inputmode="numeric" min="0" value="'+esc(h&&h.plastic?h.plastic:"")+'" placeholder="0"></div><div></div></div>')
    // 3. the colony now
    +fgHTML("🐝 Colonia acum",
      '<div class="r2"><div>'+L("🟤 Rame puiet")+'<input id="hFB" type="number" inputmode="numeric" min="0" value="'+(esc(xv(h,"fB",4)))+'" oninput="aStr();hvUpdTotal()"></div>'
      +'<div>'+L("🍯 Rame mâncare")+'<input id="hFH" type="number" inputmode="numeric" min="0" value="'+(esc(xv(h,"fH",3)))+'" oninput="aStr();hvUpdTotal()"><span class="hint">miere + păstură</span></div></div>'
      +'<div class="r2"><div>'+L("🪹 Rame goale")+'<input id="hFE" type="number" inputmode="numeric" min="0" value="'+(esc(xv(h,"fE",0)))+'" oninput="hvUpdTotal()"><span class="hint">clădite / cu fundație, puse pentru matcă</span></div>'
      +'<div>'+L("🏠 Cuiburi")+'<select id="hNst"><option value="1"'+(xv(h,"nests",1)==2?'':' selected')+'>1 cuib</option><option value="2"'+(xv(h,"nests",1)==2?' selected':'')+'>2 cuiburi</option></select></div></div>'
      +'<div class="r2"><div>'+L("📏 Rame într-un cuib")+'<input id="hNsz" type="number" inputmode="numeric" min="4" max="30" value="'+esc(h&&h.nestSize?h.nestSize:"")+'" placeholder="'+hvCap1(h&&!h.nestSize?h:{mod:(h&&h.mod)||"Dadant 10 rame"})+' (din model)"><span class="hint">doar dacă stupul e altfel decât modelul (de ex. 20 de rame)</span></div><div></div></div>'
      +'<div class="fg-tot">În cuib: <b id="hFTt">'+(h?hvTotal(h):7)+'</b> rame<input type="hidden" id="hFT" value="'+(h?hvTotal(h):7)+'"></div>'
      +L("💪 Forță")+segHTML("hSt",[["slab","⚠️ Slab"],["mediu","⚡ Mediu"],["puternic","💪 Puternic"]],xv(h,"str","mediu"))
      +'<div class="hint">Se calculează singură din rame (vara după puiet, iarna după ramele cu albine); o poți schimba.</div>'
      +L("🩺 Stare")+segHTML("hSc",[["green","🟢 Sănătos"],["yellow","🟡 Atenție"],["red","🔴 Problemă"]],xv(h,"sc","green")),
      li?"din inspecția din "+devFmt(li.date):"")
    // 4. queen
    +fgHTML(t("hq_section"),'<div id="hqBox">'+hqBoxHTML(id||"")+'</div>')
    // 5. notes
    +fgHTML("📝 Observații",'<textarea id="hNt" rows="2" placeholder="Orice vrei să ții minte despre stup">'+(esc(xv(h,"notes","")))+'</textarea>')
    +'<div class="br mb-foot"><button class="btn" onclick="saveH(\''+(id||"")+'\')">'+btnS()+'</button><button class="btn gh" onclick="closeM()">'+btnC()+'</button></div>');
}

window.aStr=function(showT){
  var b=parseInt(($q("hFB")||{}).value)||0;var s=strCalc(b,parseInt(($q("hFH")||{}).value)||0);
  segSet("hSt",s);
  if(showT)toast(t("str_auto_t")+" "+t("str_"+s.replace("puternic","strong").replace("mediu","medium").replace("slab","weak")),"🤖");
};

window.saveH=function(id){
  var nm=(($q("hNm")||{}).value||"").trim();
  if(!nm){
    var el=$q("hNm");
    if(el){el.classList.add("err");el.focus();setTimeout(function(){el.classList.remove("err");},2500);}
    toast("⚠️ "+(t("h_name_l")));return;
  }
  var o={id:id||uid(),num:parseInt(($q("hNum")||{}).value)||null,name:nm,loc:($q("hLc")||{}).value||"",mat:($q("hMt")||{}).value||"Lemn",mod:($q("hMd")||{}).value||"Dadant 10 rame",fB:parseInt(($q("hFB")||{}).value)||0,fH:parseInt(($q("hFH")||{}).value)||0,fE:parseInt(($q("hFE")||{}).value)||0,nests:parseInt(($q("hNst")||{}).value)||1,nestSize:parseInt(($q("hNsz")||{}).value)||null,str:($q("hSt")||{}).value||"mediu",magCount:parseInt(($q("hMgN")||{}).value)||0,hasMag:(parseInt(($q("hMgN")||{}).value)||0)>0,magF:parseInt(($q("hMgF")||{}).value)||0,sc:($q("hSc")||{}).value||"green",notes:($q("hNt")||{}).value||""};

  o.fT=o.fB+o.fH+o.fE;                   // total frames = brood + food + empty
  o.plastic=Math.max(0,parseInt(($q("hPl")||{}).value)||0);   // ⬢ frames with plastic foundation
  // Supers keep their frames and capped percentage; only the changed count is added / removed
  (function(){var old=id?BM.stupi.get(id):null;
    var a=(old&&Array.isArray(old.mags))?old.mags.slice(0,o.magCount):[];
    while(a.length<o.magCount)a.push({f:o.magF||10,cap:0});o.mags=a;})();
  // 🏠 frames of each brood box: kept if they still add up to the totals, otherwise spread again (bottom box first)
  (function(){var old=id?BM.stupi.get(id):null,nf=old&&old.nestF;
    if(o.nests>1){var ok=Array.isArray(nf)&&nf.length===o.nests&&["b","f","e"].every(function(k){return nf.reduce(function(t,x){return t+(parseInt(x[k])||0);},0)===(k==="b"?o.fB:k==="f"?o.fH:o.fE);});
      o.nestF=ok?nf:(typeof nstSplit==="function"?nstSplit(o.fB,o.fH,o.fE,o.nests,hvCap1(o)):null);}
    else o.nestF=null;})();

  // ── Queen ──
  var cur=id?hqCurrent(id):null;
  var hasBox=$q("qR");                       // queen fields exist in the form
  var addNew=$q("hqHas")?$q("hqHas").checked:false;
  if(hasBox){
    var qd=hqRead();
    // queen's mother (for genealogy): natural supersedure → previous queen; from another hive → its queen at the time
    var mom=function(prev){var k=qOrigIdx(qd.orig),d=qd.from||todayISO();
      if(k===0||k===3||k===4)return null;
      if(k===5||qd.origHive===o.id)return prev?prev.id:null;
      if(qd.origHive){var m=qAt(qd.origHive,d);return m?m.id:null;}
      return prev?prev.id:null;};
    if(cur&&!_hqReplace){
      var origChg=cur.orig!==qd.orig||cur.origHive!==qd.origHive;
      Object.assign(cur,qd);                 // edit the current queen
      if(origChg){cur.motherQ=mom(qPrevInHive(cur));cur.motherSet=true;}
    }else if(cur&&_hqReplace){
      cur.status="înlocuită";                // old queen → history
      cur.replacedAt=qd.from||todayISO();
      BM.regine.adauga(Object.assign({id:uid(),hive:o.id,motherQ:mom(cur),motherSet:true},qd));
    }else if(addNew){
      BM.regine.adauga(Object.assign({id:uid(),hive:o.id,motherQ:mom(null),motherSet:true},qd));
    }
  }
  _hqReplace=false;

  if(id){var ex=BM.stupi.get(id);if(ex)BM.stupi.modifica(ex,o);}else{BM.stupi.adauga(o);}
  save();closeM();renderHives();
};
