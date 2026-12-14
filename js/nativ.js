// BeeManager Pro — nativ.js
// ═══════════════════════════════════════════════════════════════════
// 📱 THE ANDROID APP (Capacitor). The same web files run inside the installed app; this file is the only place
// that talks to the phone through the Capacitor plugins. In the browser / the web version nothing here runs
// (NAT.on = false) and the app behaves exactly as before.
// ───────────────────────────────────────────────────────────────────
//  What it adds in the Android app:
//   1. 🔔 Notifications (local, no internet): what „De făcut” will show in the next days — treatments, feedings,
//      queen / nuc dates, overdue inspections, backup, a main flow about to start — one notification a day.
//   2. ☁️ Automatic backup: a copy in Documents/BeeManagerPro every day the data changed (kept 7), a copy in the
//      app's own storage for Android's automatic backup (Google account), and — once connected — a file in the
//      user's own Google Drive (folder „BeeManagerPro”), uploaded by the app itself.
//   3. The things a WebView cannot do alone: voice recognition (shim of SpeechRecognition), saving / sharing
//      files (downloads, navigator.share), printing (window.print), the phone's back button.
//  The plugins arrive as window.CAP (lib/cap-plugins.js, built by GitHub Actions from capacitor/plugins.js).
//  Settings: D.settings.notif {on, ora, cat:{trat,matca,insp,backup}} · D.settings.drive {clientId, email, last, auto}
// ═══════════════════════════════════════════════════════════════════
var NAT={on:false,ver:""};
(function(){try{NAT.on=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&window.CAP);}catch(e){NAT.on=false;}})();
function natOn(){return NAT.on;}
// the Settings card is also shown in the preview with ?nativ in the address (to see how it looks; the buttons do nothing there)
function natShow(){return NAT.on||/[?&]nativ\b/.test(location.search);}
function natP(n){return NAT.on&&window.CAP?CAP[n]:null;}

// ───────────────────────────────────────────
// 🔔 NOTIFICATIONS
// ───────────────────────────────────────────
var NAT_CAT=[["trat","💊 Tratamente și hrăniri","început / sfârșit de tratament, hrăniri planificate, provizii, varroa"],
  ["matca","👑 Matcă și roiuri","botci, ieșirea mătcii, împerechere, verificarea pontei, albine noi, risc de roire"],
  ["insp","🔍 Inspecții întârziate","un stup nevăzut mai mult decât pragul din Alerte inspecții"],
  ["backup","💾 Backup și culesuri","backup mai vechi de 14 zile, un cules principal care începe, magazii de pus"]];
// „De făcut” item type (advisor.js) → notification category
var NAT_TIP={tratament:"trat",hrana:"trat",provizii:"trat",varroa:"trat",botci:"matca",regina:"matca",roire:"matca",regine:"matca",insp:"insp",scade:"insp",backup:"backup",flora:"backup",spatiu:"backup",cules:"backup"};
function natNotifCfg(){
  var s=D.settings.notif;if(!s||typeof s!=="object")s=D.settings.notif={};
  if(s.on===undefined)s.on=true;if(!s.ora&&s.ora!==0)s.ora=8;if(!s.cat)s.cat={trat:true,matca:true,insp:true,backup:true};
  return s;
}
// run fn as if today were the day `iso` — only `new Date()` moves (Date.now() stays real, so the app's short caches are not confused)
function natAtDay(iso,fn){
  var R=Date,p=iso.split("-"),now=new R(),base=new R(+p[0],+p[1]-1,+p[2],now.getHours(),now.getMinutes(),now.getSeconds());
  function F(){if(!(this instanceof F))return new R().toString();if(arguments.length===0)return new R(base.getTime());
    return new (Function.prototype.bind.apply(R,[null].concat([].slice.call(arguments))))();}
  F.prototype=R.prototype;F.now=R.now;F.UTC=R.UTC;F.parse=R.parse;
  window.Date=F;
  try{return fn();}finally{window.Date=R;}
}
// The plan: [{zi:"YYYY-MM-DD", linii:[text…]}] for the next `days` days — what is NEW in „De făcut” each day,
// plus the queen / brood dates the app has calculated. Pure calculation (works in the browser too, for testing).
function natNotifPlan(days){
  var cfg=natNotifCfg(),td=todayISO(),out={},n=days||14;
  var put=function(zi,cat,txt){if(!cfg.cat[cat]||zi<td)return;(out[zi]=out[zi]||[]).push(txt);};
  var clean=function(s){return String(s||"").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();};
  // 1) „De făcut”, day by day: an item is announced on the first day it appears
  var prev={};try{BM.sfaturi.deFacut().forEach(function(o){prev[o.key]=1;});}catch(e){}
  for(var k=1;k<=n;k++){
    var zi=devAdd(td,k),list=[];
    try{list=natAtDay(zi,function(){return BM.sfaturi.deFacut();});}catch(e){list=[];}
    var cur={};
    list.forEach(function(o){cur[o.key]=1;
      if(prev[o.key]||o.tip==="backup")return;   // backup: its own date, below (it is counted with the real clock)
      var cat=NAT_TIP[o.tip];if(cat)put(zi,cat,clean(o.t)+": "+clean(o.s));});
    prev=cur;
  }
  // 2) queen raised in the hive: emergence, mating, laying check (devcalc.js)
  BM.stupi.randuri().forEach(function(h){
    var qs=null;try{qs=devQueenState(h.id,td);}catch(e){}
    if(qs&&qs.q){var q=qs.q;
      if(q.emFrom>td)put(q.emFrom,"matca",h.name+": regina poate ieși din botcă de azi ("+devRange(q.emFrom,q.emTo)+")");
      if(q.matFrom>td)put(q.matFrom,"matca",h.name+": începe împerecherea ("+devRange(q.matFrom,q.matTo)+") — nu deschide stupul");
      if(q.layFrom>td)put(q.layFrom,"matca",h.name+": de azi poți căuta ouă — verifică ponta până pe "+devFmt(q.layTo));
    }
    // new bees from the brood seen at the last inspection (only if „Calculează când ies albinele noi” was ticked)
    var li=hvInsps(h.id)[0];
    if(li&&li.calcBrood){var w=null;try{w=devWorker(li.date,{egg:!!li.eggs,larva:!!li.larvae,capped:!!li.capped});}catch(e){}
      if(w&&w.parts&&w.parts.length){var f=w.parts.map(function(p){return p.from;}).sort()[0];if(f>td)put(f,"matca",h.name+": încep să iasă albinele noi");}}
  });
  // 3) backup older than 14 days
  var last=D.settings.driveLastExport||0;
  if(last&&BM.stupi.numar()&&BM.inspectii.numar()>=3){var bz=devAdd(isoLocal(new Date(last)),14);if(bz>td)put(bz,"backup","Backup: ultimul e de acum 14 zile — fă unul nou");}
  return Object.keys(out).sort().filter(function(z){return z<=devAdd(td,n);}).map(function(z){return{zi:z,linii:out[z]};});
}
var _natNT=null;
function natNotifSoon(){if(!NAT.on)return;clearTimeout(_natNT);_natNT=setTimeout(natNotifSync,4000);}
// (re)schedule everything: cancel what was planned, plan again from the data of this moment
function natNotifSync(){
  var LN=natP("LocalNotifications");if(!LN)return Promise.resolve();
  var cfg=natNotifCfg();
  return LN.getPending().then(function(p){var l=(p&&p.notifications)||[];return l.length?LN.cancel({notifications:l.map(function(x){return{id:x.id};})}):null;})
    .then(function(){
      if(!cfg.on)return null;
      return LN.checkPermissions().then(function(st){
        if(!st||st.display!=="granted")return null;
        var plan=natNotifPlan(14),list=plan.map(function(d){
          var p=d.zi.split("-"),at=new Date(+p[0],+p[1]-1,+p[2],cfg.ora,0,0),body=d.linii.slice(0,6).join("\n")+(d.linii.length>6?"\n… și încă "+(d.linii.length-6):"");
          return{id:parseInt(p.join(""),10)%2000000000,title:d.linii.length===1?"BeeManager Pro · de făcut azi":"BeeManager Pro · "+d.linii.length+" lucruri de făcut azi",
            body:d.linii[0]+(d.linii.length>1?" (+"+(d.linii.length-1)+")":""),largeBody:body,summaryText:"De făcut",channelId:"bee",smallIcon:"ic_stat_bee",schedule:{at:at,allowWhileIdle:true}};
        }).filter(function(x){return x.schedule.at.getTime()>Date.now();});
        return list.length?LN.schedule({notifications:list}):null;
      });
    }).catch(function(e){console.warn("notificări",e);});
}
function natNotifInit(){
  var LN=natP("LocalNotifications");if(!LN)return;
  LN.createChannel({id:"bee",name:"De făcut în stupină",description:"Tratamente, hrăniri, mătci, inspecții, backup, culesuri",importance:4,visibility:1}).catch(function(){});
  LN.addListener("localNotificationActionPerformed",function(){try{closeM();}catch(e){}try{go("hives");}catch(e){}});
  var cfg=natNotifCfg();
  // the phone asks once whether the app may show notifications
  if(cfg.on&&!cfg.asked){cfg.asked=1;save(false);LN.requestPermissions().then(natNotifSync,natNotifSync);}else natNotifSync();
}
window.natNotifSet=function(k,v){
  var cfg=natNotifCfg();
  if(k==="on"){cfg.on=!!v;var LN=natP("LocalNotifications");if(v&&LN){LN.requestPermissions().then(function(st){if(!st||st.display!=="granted")toast("Notificările sunt oprite din telefon: Setări → Aplicații → BeeManager Pro → Notificări.","⚠️");natNotifSync();},natNotifSync);}}
  else if(k==="ora")cfg.ora=Math.max(0,Math.min(23,parseInt(v,10)||8));
  else cfg.cat[k]=!!v;
  save(false);natNotifSoon();if(typeof renderSettings==="function"&&curP==="settings")renderSettings();
};
window.natNotifTest=function(){
  var LN=natP("LocalNotifications");if(!LN){toast("Notificările merg doar în aplicația Android instalată.","ℹ️");return;}
  LN.requestPermissions().then(function(st){
    if(!st||st.display!=="granted"){toast("Telefonul nu lasă aplicația să arate notificări. Permite din Setări → Aplicații → BeeManager Pro.","⚠️");return;}
    LN.schedule({notifications:[{id:999001,title:"BeeManager Pro · probă",body:"Așa arată o notificare. Merge.",channelId:"bee",smallIcon:"ic_stat_bee",schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]})
      .then(function(){toast("Notificarea de probă vine în 5 secunde — poți închide aplicația.","🔔");});
  });
};
window.natNotifPlanM=function(){
  var plan=natNotifPlan(14),cfg=natNotifCfg();
  openM('<div class="mt">🔔 Ce urmează să te anunț</div><p class="bk-p">Următoarele 14 zile, la ora '+cfg.ora+':00, din datele de acum. Lista se reface singură la fiecare salvare.</p>'
    +(plan.length?plan.map(function(d){return'<div class="c" style="margin-bottom:8px;padding:10px 12px;"><b>'+devFmt(d.zi)+'</b>'+d.linii.map(function(l){return'<div class="hv-ts" style="margin-top:4px;">• '+esc(l)+'</div>';}).join("")+'</div>';}).join("")
      :'<div class="al ali">Nimic de anunțat în următoarele 14 zile.</div>')
    +'<div class="br"><button class="btn gh" onclick="closeM()">Închide</button></div>');
};

// ───────────────────────────────────────────
// 💾 FILES: save in Documents/BeeManagerPro, share, automatic copies
// ───────────────────────────────────────────
var NAT_DIR="BeeManagerPro";
function natB64(blob){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(String(r.result).split(",")[1]||"");};r.onerror=ko;r.readAsDataURL(blob);});}
function natUtf8B64(s){return btoa(unescape(encodeURIComponent(s)));}
// write a file where the user finds it with the phone's Files app: Documents/BeeManagerPro/<name>
function natSaveFile(name,b64){
  var FS=natP("Filesystem");if(!FS)return Promise.reject(new Error("fără Filesystem"));
  return FS.writeFile({path:NAT_DIR+"/"+name,data:b64,directory:CAP.Directory.Documents,recursive:true});
}
function natShareFile(name,b64,title,text){
  var FS=natP("Filesystem"),SH=natP("Share");if(!FS||!SH)return Promise.reject(new Error("fără Share"));
  return FS.writeFile({path:name,data:b64,directory:CAP.Directory.Cache}).then(function(r){return SH.share({title:title||name,text:text||"",files:[r.uri],dialogTitle:title||name});});
}
function natShims(){
  // <a download href="blob:…">.click() → the file goes to Documents/BeeManagerPro (a WebView has no downloads)
  var click0=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    var a=this,nm=a.getAttribute("download"),href=a.href||"";
    if(nm!==null&&/^(blob:|data:)/.test(href)){
      fetch(href).then(function(r){return r.blob();}).then(natB64).then(function(b){return natSaveFile(nm||"fisier",b);})
        .then(function(){toast("Salvat în Documente → "+NAT_DIR+" → "+esc(nm),"📁");},function(e){toast("Nu am putut salva fișierul: "+esc(e&&e.message||e),"⚠️");});
      return;
    }
    return click0.apply(a,arguments);
  };
  // navigator.share (with or without files) → the phone's share sheet
  var share=function(d){d=d||{};var SH=natP("Share");
    if(d.files&&d.files.length){var f=d.files[0];return natB64(f).then(function(b){return natShareFile(f.name||"fisier",b,d.title,d.text);});}
    return SH.share({title:d.title||"",text:d.text||"",url:d.url||"",dialogTitle:d.title||""});};
  try{Object.defineProperty(navigator,"share",{configurable:true,value:share});Object.defineProperty(navigator,"canShare",{configurable:true,value:function(){return true;}});}catch(e){}
  try{delete window.showSaveFilePicker;window.showSaveFilePicker=undefined;}catch(e){}
  // window.print() → Android's print dialog (printer or „Save as PDF”) for what is on the screen
  window.print=function(){var PR=natP("Printer");if(PR)PR.printWebView({name:"BeeManager Pro"}).catch(function(e){toast("Tipărirea nu a pornit: "+esc(e&&e.message||e),"⚠️");});};
  // voice recognition: the WebView has no SpeechRecognition → the same interface on top of the phone's recognizer
  var SRP=natP("SpeechRecognition");
  if(SRP){
    var SR=function(){this.lang="ro-RO";this.continuous=false;this.interimResults=false;this.maxAlternatives=1;this._on=false;this._last=null;};
    SR.prototype._ev=function(matches,fin){var res=(matches||[]).map(function(t){return{transcript:t,confidence:0};});res.isFinal=fin;return{resultIndex:0,results:[res]};};
    SR.prototype._err=function(code){if(this.onerror)try{this.onerror({error:code});}catch(e){}};
    SR.prototype._end=function(){
      if(!this._on)return;this._on=false;
      if(this._h1)try{this._h1.remove();}catch(e){}if(this._h2)try{this._h2.remove();}catch(e){}
      if(this._last&&this._last.length&&this.onresult)try{this.onresult(this._ev(this._last,true));}catch(e){}
      this._last=null;
      if(this.onend)try{this.onend({});}catch(e){}
    };
    SR.prototype.start=function(){
      var me=this;if(me._on)return;me._on=true;me._last=null;
      SRP.requestPermissions().then(function(st){
        if(!st||st.speechRecognition!=="granted"){me._on=false;me._err("not-allowed");if(me.onend)me.onend({});return;}
        if(!navigator.onLine){/* the phone may still have the offline language pack — let it try */}
        Promise.all([SRP.addListener("partialResults",function(d){var m=(d&&d.matches)||[];if(!m.length)return;me._last=m;if(me.interimResults&&me.onresult)try{me.onresult(me._ev(m,false));}catch(e){}}),
          SRP.addListener("listeningState",function(d){if(d&&d.status==="stopped")setTimeout(function(){me._end();},250);})])
        .then(function(hs){me._h1=hs[0];me._h2=hs[1];
          if(me.onstart)try{me.onstart({});}catch(e){}
          return SRP.start({language:me.lang||"ro-RO",maxResults:me.maxAlternatives||5,partialResults:true,popup:false});})
        .catch(function(e){var m=String(e&&e.message||e).toLowerCase();
          me._err(/permission/.test(m)?"not-allowed":/network/.test(m)?"network":/no match|no speech|understand/.test(m)?"no-speech":/language/.test(m)?"language-not-supported":"aborted");me._end();});
      },function(){me._on=false;me._err("not-allowed");if(me.onend)me.onend({});});
    };
    SR.prototype.stop=SR.prototype.abort=function(){var me=this;if(!me._on)return;SRP.stop().then(function(){setTimeout(function(){me._end();},300);},function(){me._end();});};
    window.SpeechRecognition=SR;window.webkitSpeechRecognition=SR;
  }
}

// automatic copies of the data (no button to press)
var _natBT=null,_natDirty=false;
function natBackupSoon(){if(!NAT.on)return;_natDirty=true;clearTimeout(_natBT);_natBT=setTimeout(natBackupNow,20000);}
function natBackupNow(){
  var FS=natP("Filesystem");if(!FS||!BM.stupi.numar())return Promise.resolve();
  var json=JSON.stringify(D),b64=natUtf8B64(json),td=todayISO();
  // (a) inside the app's own storage — this is what Android's automatic backup (Google account) carries to a new phone
  var p=FS.writeFile({path:"bm_backup/date.json",data:b64,directory:CAP.Directory.Data,recursive:true}).catch(function(e){console.warn("copie internă",e);});
  // (b) one file a day in Documents/BeeManagerPro (stays on the phone even if the app is uninstalled); the newest 7 are kept
  return p.then(function(){return natSaveFile("BeeManagerPro_auto_"+td+".json",b64);}).then(function(){
    D.settings.natAuto=Date.now();
    return FS.readdir({path:NAT_DIR,directory:CAP.Directory.Documents}).then(function(r){
      var l=((r&&r.files)||[]).map(function(f){return f.name||f;}).filter(function(n){return /^BeeManagerPro_auto_\d{4}-\d\d-\d\d\.json$/.test(n);}).sort();
      return Promise.all(l.slice(0,Math.max(0,l.length-7)).map(function(n){return FS.deleteFile({path:NAT_DIR+"/"+n,directory:CAP.Directory.Documents}).catch(function(){});}));
    }).catch(function(){});
  }).catch(function(e){console.warn("copie în Documente",e);}).then(function(){_natDirty=false;return natDriveAuto();});
}
// first start of a fresh install with nothing in it: if Android brought back the internal copy, offer it
function natRestoreOffer(){
  var FS=natP("Filesystem");if(!FS||BM.stupi.numar()||BM.inspectii.numar())return;
  FS.readFile({path:"bm_backup/date.json",directory:CAP.Directory.Data,encoding:CAP.Encoding.UTF8}).then(function(r){
    var d=null;try{d=JSON.parse(r.data);}catch(e){}
    if(!d||!Array.isArray(d.hives)||!d.hives.length)return;
    var when=d.settings&&d.settings.savedAt?new Date(d.settings.savedAt).toLocaleDateString("ro-RO"):"—";
    showConfirm("Am găsit datele salvate automat de telefon ("+d.hives.length+" stupi, din "+when+"). Le pun la loc?",function(){
      Object.assign(D,d);save(false);toast("✅ Datele au fost puse la loc","☁️");setTimeout(function(){location.reload();},800);},null,"Da, pune-le la loc");
  }).catch(function(){});
}

// ───────────────────────────────────────────
// ☁️ GOOGLE DRIVE — the app uploads the backup by itself into the user's own Drive (folder „BeeManagerPro”)
// Needs the user's own free „OAuth client” from Google Cloud (the guide explains it); its Web client ID is pasted
// once in Setări → Aplicația Android. Scope: drive.file = the app sees ONLY the files it created itself.
// ───────────────────────────────────────────
var NAT_SCOPE="https://www.googleapis.com/auth/drive.file",_natTok=null,_natInit="";
function natDriveCfg(){var s=D.settings.drive;if(!s||typeof s!=="object")s=D.settings.drive={};if(s.auto===undefined)s.auto=true;return s;}
function natDriveInit(){
  var SL=natP("SocialLogin"),cfg=natDriveCfg();if(!SL||!cfg.clientId)return Promise.reject(new Error("Lipsește ID-ul de client Google (vezi ghidul)."));
  if(_natInit===cfg.clientId)return Promise.resolve();
  return SL.initialize({google:{webClientId:cfg.clientId,mode:"online"}}).then(function(){_natInit=cfg.clientId;});
}
function natDriveToken(interactive){
  var SL=natP("SocialLogin");
  return natDriveInit().then(function(){
    if(_natTok&&_natTok.exp>Date.now()+60000)return _natTok.t;
    var take=function(r){var a=r&&(r.accessToken||(r.result&&r.result.accessToken)),t=a&&(a.token||a);
      if(!t||typeof t!=="string")throw new Error("Google nu a dat acces la Drive.");
      var em=r&&r.result&&r.result.profile&&r.result.profile.email;if(em)natDriveCfg().email=em;
      _natTok={t:t,exp:Date.now()+45*60000};return t;};
    var login=function(){return SL.login({provider:"google",options:{scopes:[NAT_SCOPE],forceRefreshToken:true}}).then(take);};
    if(interactive)return login();
    // quiet: reuse the session if Google still has it; otherwise the upload waits for the next time the user opens Settings
    return SL.isLoggedIn({provider:"google"}).then(function(s){if(!s||!s.isLoggedIn)throw new Error("neconectat");
      return SL.getAuthorizationCode({provider:"google"}).then(take);}).catch(function(e){if(String(e&&e.message)==="neconectat")throw e;return login();});
  });
}
function natDriveApi(path,opt,tok){
  opt=opt||{};opt.headers=Object.assign({Authorization:"Bearer "+tok},opt.headers||{});
  return fetch("https://www.googleapis.com/"+path,opt).then(function(r){
    if(r.status===401){_natTok=null;throw new Error("401");}
    if(!r.ok)return r.text().then(function(t){throw new Error("Drive "+r.status+": "+t.slice(0,120));});
    return r.status===204?null:r.json();});
}
function natDriveFolder(tok){
  var cfg=natDriveCfg(),q=encodeURIComponent("name='BeeManagerPro' and mimeType='application/vnd.google-apps.folder' and trashed=false");
  return natDriveApi("drive/v3/files?q="+q+"&fields=files(id,name)&spaces=drive",null,tok).then(function(r){
    if(r.files&&r.files.length){cfg.folder=r.files[0].id;return cfg.folder;}
    return natDriveApi("drive/v3/files?fields=id",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"BeeManagerPro",mimeType:"application/vnd.google-apps.folder"})},tok)
      .then(function(f){cfg.folder=f.id;return f.id;});});
}
function natDriveList(tok,folder){
  var q=encodeURIComponent("'"+folder+"' in parents and trashed=false");
  return natDriveApi("drive/v3/files?q="+q+"&orderBy=name%20desc&pageSize=50&fields=files(id,name,modifiedTime,size)",null,tok).then(function(r){return(r.files||[]).filter(function(f){return /^BeeManagerPro_backup_.*\.json$/.test(f.name);});});
}
// one file a day (the same day's file is replaced); the newest 15 are kept
function natDriveUpload(interactive){
  var cfg=natDriveCfg(),name="BeeManagerPro_backup_"+todayISO()+".json",json=JSON.stringify(D);
  return natDriveToken(interactive).then(function(tok){
    return natDriveFolder(tok).then(function(folder){
      return natDriveList(tok,folder).then(function(files){
        var same=files.filter(function(f){return f.name===name;})[0],B="bee"+Date.now();
        var meta=same?{name:name}:{name:name,parents:[folder]};
        var body="--"+B+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify(meta)+"\r\n--"+B+"\r\nContent-Type: application/json\r\n\r\n"+json+"\r\n--"+B+"--";
        return natDriveApi("upload/drive/v3/files"+(same?"/"+same.id:"")+"?uploadType=multipart&fields=id",{method:same?"PATCH":"POST",headers:{"Content-Type":"multipart/related; boundary="+B},body:body},tok)
          .then(function(){
            var old=files.filter(function(f){return f.name!==name;}).slice(14);
            return Promise.all(old.map(function(f){return natDriveApi("drive/v3/files/"+f.id,{method:"DELETE"},tok).catch(function(){});}));
          });
      });
    });
  }).then(function(){cfg.last=Date.now();delete cfg.err;D.settings.driveLastExport=Date.now();save(false);});
}
// automatic: when the data changed and the last upload is older than 3 hours (and there is internet)
function natDriveAuto(){
  var cfg=natDriveCfg();
  if(!NAT.on||!cfg.clientId||!cfg.connected||!cfg.auto||!navigator.onLine)return Promise.resolve();
  if(cfg.last&&Date.now()-cfg.last<3*3600000)return Promise.resolve();
  return natDriveUpload(false).catch(function(e){cfg.err=String(e&&e.message||e).slice(0,140);});
}
window.natDriveConnect=function(){
  var cfg=natDriveCfg(),inp=document.getElementById("natCid"),v=inp?inp.value.trim():cfg.clientId||"";
  if(!NAT.on){toast("Conectarea la Drive merge doar în aplicația Android instalată.","ℹ️");return;}
  if(!/\.apps\.googleusercontent\.com$/.test(v)){toast("Lipește ID-ul de client Web din Google Cloud — se termină în .apps.googleusercontent.com","⚠️");return;}
  cfg.clientId=v;_natInit="";save(false);
  toast("Deschid conectarea la Google…","☁️");
  natDriveUpload(true).then(function(){cfg.connected=1;save(false);toast("✅ Conectat. Primul backup e în Drive, în folderul BeeManagerPro.","☁️");if(curP==="settings")renderSettings();},
    function(e){cfg.err=String(e&&e.message||e).slice(0,160);save(false);toast("Conectarea nu a mers: "+esc(cfg.err),"⚠️");if(curP==="settings")renderSettings();});
};
window.natDriveNow=function(){
  if(!NAT.on){toast("Merge doar în aplicația Android instalată.","ℹ️");return;}
  toast("Urc backupul în Drive…","☁️");
  natDriveUpload(true).then(function(){toast("✅ Backup urcat în Drive","☁️");if(curP==="settings")renderSettings();},function(e){toast("Nu am putut urca: "+esc(String(e&&e.message||e)),"⚠️");});
};
window.natDriveOff=function(){
  showConfirm("Deconectez aplicația de la Google Drive? Fișierele deja urcate rămân în Drive.",function(){
    var cfg=natDriveCfg(),SL=natP("SocialLogin");cfg.connected=0;delete cfg.email;delete cfg.last;_natTok=null;save(false);
    if(SL)SL.logout({provider:"google"}).catch(function(){});
    if(curP==="settings")renderSettings();},null,"Da, deconectează");
};
window.natDriveAutoSet=function(v){natDriveCfg().auto=!!v;save(false);};
// restore: the list of backups from Drive, newest first
window.natDriveRestoreM=function(){
  if(!NAT.on){toast("Merge doar în aplicația Android instalată.","ℹ️");return;}
  toast("Caut backupurile în Drive…","☁️");
  natDriveToken(true).then(function(tok){return natDriveFolder(tok).then(function(fo){return natDriveList(tok,fo);}).then(function(files){
    if(!files.length){toast("Nu am găsit niciun backup în folderul BeeManagerPro din Drive.","ℹ️");return;}
    NAT._files=files;
    openM('<div class="mt">☁️ Backupuri în Drive</div><p class="bk-p">Alege backupul pe care îl pui la loc. Datele de acum din aplicație vor fi înlocuite.</p>'
      +files.slice(0,15).map(function(f,i){return'<button class="btn gh" style="width:100%;margin-bottom:6px;justify-content:space-between;" onclick="natDriveRestore('+i+')"><span>'+esc(f.name.replace("BeeManagerPro_backup_","").replace(".json",""))+'</span><small>'+(f.size?Math.round(f.size/1024)+" KB":"")+'</small></button>';}).join("")
      +'<div class="br"><button class="btn gh" onclick="closeM()">Renunță</button></div>');
  });}).catch(function(e){toast("Nu am putut citi din Drive: "+esc(String(e&&e.message||e)),"⚠️");});
};
window.natDriveRestore=function(i){
  var f=(NAT._files||[])[i];if(!f)return;
  natDriveToken(false).then(function(tok){return natDriveApi("drive/v3/files/"+f.id+"?alt=media",null,tok);}).then(function(d){
    if(!d||!Array.isArray(d.hives)){toast("Fișierul nu e un backup BeeManager Pro.","❌");return;}
    showConfirm("Pun la loc backupul din "+esc(f.name.replace("BeeManagerPro_backup_","").replace(".json",""))+" ("+d.hives.length+" stupi)? Datele de acum se înlocuiesc.",function(){
      Object.assign(D,d);save(false);toast("✅ Date încărcate din Drive","☁️");setTimeout(function(){location.reload();},800);},null,"Da, încarcă");
  }).catch(function(e){toast("Nu am putut descărca: "+esc(String(e&&e.message||e)),"⚠️");});
};

// ───────────────────────────────────────────
// Backup buttons of Settings, in the Android app (export.js calls these first)
// ───────────────────────────────────────────
function natExportPhone(){
  var name="BeeManagerPro_backup_"+todayISO()+".json";
  return natSaveFile(name,natUtf8B64(JSON.stringify(D,null,2))).then(function(){
    D.settings.driveLastExport=Date.now();save(false);
    toast("✅ Backup salvat în Documente → "+NAT_DIR,"📁");if(curP==="settings")renderSettings();
  },function(e){toast("Nu am putut salva backupul: "+esc(String(e&&e.message||e)),"⚠️");});
}
function natExportShare(){
  var name="BeeManagerPro_backup_"+todayISO()+".json",b64=natUtf8B64(JSON.stringify(D,null,2));
  if(natDriveCfg().connected){window.natDriveNow();return Promise.resolve();}
  return natShareFile(name,b64,"BeeManager Pro — backup","Backup BeeManager Pro "+todayISO()).then(function(){
    return natSaveFile(name,b64).catch(function(){});}).then(function(){
    D.settings.driveLastExport=Date.now();save(false);toast("✅ Backup trimis + copie în Documente → "+NAT_DIR,"☁️");if(curP==="settings")renderSettings();
  },function(e){if(/cancel/i.test(String(e&&e.message||e))){toast("Backup anulat.","☁️");return;}return natExportPhone();});
}

// ───────────────────────────────────────────
// Setări → 📱 Aplicația Android
// ───────────────────────────────────────────
function natCardSub(){var n=natNotifCfg(),d=natDriveCfg();return"Notificări "+(n.on?"pornite, ora "+n.ora+":00":"oprite")+" · Drive "+(d.connected?"conectat":"neconectat");}
function natCardHTML(){
  var n=natNotifCfg(),d=natDriveCfg(),ck=function(id,on,lbl,sub,js){return'<div class="ck" style="margin:0 0 8px;padding:10px 12px;border:1px solid var(--bdr);border-radius:var(--rs);align-items:flex-start;"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+' onchange="'+js+'"><label for="'+id+'"><b>'+lbl+'</b>'+(sub?'<br><span class="hv-ts">'+sub+'</span>':'')+'</label></div>';};
  var hrs="";for(var h=5;h<=21;h++)hrs+='<option value="'+h+'"'+(n.ora===h?" selected":"")+'>'+h+':00</option>';
  var when=function(ts){return ts?new Date(ts).toLocaleString("ro-RO"):"—";};
  return(NAT.on?'':'<div class="al alw" style="margin-bottom:12px;">Aici vezi doar cum arată. Notificările și salvarea automată merg numai în aplicația Android instalată.</div>')
    +'<div class="c" style="margin-bottom:14px;"><div class="ct">🔔 Notificări</div>'
    +'<p class="bk-p">Telefonul te anunță dimineața ce e nou de făcut în stupină, chiar dacă aplicația e închisă. Nu au nevoie de internet.</p>'
    +ck("natN",n.on,"Notificări pornite","",'natNotifSet(\'on\',this.checked)')
    +(n.on?'<div class="r2" style="margin-bottom:10px;"><div>'+L("🕗 La ce oră")+'<select onchange="natNotifSet(\'ora\',this.value)">'+hrs+'</select></div><div></div></div>'
      +NAT_CAT.map(function(c){return ck("natC_"+c[0],n.cat[c[0]],c[1],c[2],'natNotifSet(\''+c[0]+'\',this.checked)');}).join("")
      +'<div class="bk-btns"><button class="btn gh" onclick="natNotifPlanM()">📋 Ce urmează să te anunț</button><button class="btn gh" onclick="natNotifTest()">🔔 Notificare de probă</button></div>':'')
    +'</div>'
    +'<div class="c" style="margin-bottom:14px;"><div class="ct">☁️ Google Drive — automat</div>'
    +(d.connected
      ?'<p class="bk-p">Conectat'+(d.email?' ca <b>'+esc(d.email)+'</b>':'')+'. Backupul urcă singur în Drive, în folderul <b>BeeManagerPro</b>, când s-au schimbat datele (cel mult o dată la 3 ore). Se păstrează ultimele 15 zile.</p>'
        +'<div class="hv-ts" style="margin-bottom:10px;">🕒 Ultimul backup în Drive: <b>'+when(d.last)+'</b>'+(d.err?'<br>⚠️ Ultima încercare: '+esc(d.err):'')+'</div>'
        +ck("natDA",d.auto,"Urcă singur în Drive","",'natDriveAutoSet(this.checked)')
        +'<div class="bk-btns"><button class="btn" onclick="natDriveNow()">☁️ Urcă acum</button><button class="btn gh" onclick="natDriveRestoreM()">📥 Restaurează din Drive</button></div>'
        +'<button class="btn sm gh" style="margin-top:10px;" onclick="natDriveOff()">Deconectează</button>'
      :'<p class="bk-p">Aplicația poate urca singură backupul în Drive-ul tău. Se face o singură dată: creezi în contul tău Google un „ID de client” (gratuit, pașii sunt în ghid) și îl lipești aici.</p>'
        +L("ID de client Web (se termină în .apps.googleusercontent.com)")+'<input id="natCid" value="'+esc(d.clientId||"")+'" placeholder="1234567890-abc….apps.googleusercontent.com" autocapitalize="off" autocomplete="off" spellcheck="false">'
        +(d.err?'<div class="hv-ts" style="margin-top:6px;">⚠️ '+esc(d.err)+'</div>':'')
        +'<div class="bk-btns" style="margin-top:10px;"><button class="btn" onclick="natDriveConnect()">☁️ Conectează la Drive</button><button class="btn gh" onclick="natDriveRestoreM()">📥 Restaurează din Drive</button></div>')
    +'</div>'
    +'<div class="c" style="margin-bottom:14px;"><div class="ct">📁 Copii automate pe telefon</div>'
    +'<p class="bk-p">Fără să apeși nimic, aplicația ține o copie a datelor în <b>Documente → BeeManagerPro</b> (câte un fișier pe zi, ultimele 7) — rămâne pe telefon și dacă dezinstalezi aplicația. O altă copie merge cu backupul automat Android din contul tău Google și revine singură pe un telefon nou.</p>'
    +'<div class="hv-ts">🕒 Ultima copie automată: <b>'+when(D.settings.natAuto)+'</b></div></div>'
    +(NAT.ver?'<div class="hv-ts" style="text-align:center;">Aplicația Android · versiunea '+esc(NAT.ver)+'</div>':'');
}

// ───────────────────────────────────────────
// start
// ───────────────────────────────────────────
if(NAT.on){
  try{natShims();}catch(e){console.warn("nativ: shims",e);}
  document.documentElement.classList.add("nativ");
}
// called by app.js after the data is loaded and the first page is drawn
function natStart(){
  if(!NAT.on)return;
  var APP=natP("App");
  if(APP){
    APP.getInfo().then(function(i){NAT.ver=(i&&i.version)||"";}).catch(function(){});
    // the phone's back button: close what is open → go to the first page → leave the app
    APP.addListener("backButton",function(){
      if(document.getElementById("MB_CONF")){document.getElementById("MB_CONF").remove();return;}
      if(document.getElementById("qrScan")&&typeof qrClose==="function"){qrClose();return;}
      if(document.getElementById("MB")){closeM();return;}
      var dr=document.getElementById("moreDrw");if(dr&&dr.classList.contains("open")&&typeof closeMoreDrw==="function"){closeMoreDrw();return;}
      if(typeof curP!=="undefined"&&curP!==HOME){go(HOME);return;}
      APP.minimizeApp();
    });
    // leaving the app: write the copies now, not after the timer
    APP.addListener("appStateChange",function(s){if(s&&!s.isActive){if(_natDirty){clearTimeout(_natBT);natBackupNow();}}else{natNotifSoon();natDriveAuto();}});
  }
  // every save → new notifications plan + automatic copies
  var save0=window.save||save;
  save=function(showToast){var r=save0.apply(this,arguments);natNotifSoon();natBackupSoon();return r;};
  natNotifInit();
  natRestoreOffer();
  setTimeout(function(){natDriveAuto();},8000);
}
