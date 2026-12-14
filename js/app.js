// BeeManager Pro — app.js
// App startup (init)

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════
function init(){
  if(typeof demoPhoneFrame==="function"&&demoPhoneFrame())return;   // preview: the app inside a phone frame (demo.js)
  // the database (db.js) is read first; if it is not available the app runs on localStorage as before
  var ls=null;try{ls=JSON.parse(localStorage.getItem("bmp5")||"null");}catch(e){}
  (typeof dbInit==="function"?dbInit(ls):Promise.resolve(null)).then(function(dbData){initWith(dbData);});
}
function initWith(dbData){
  load(dbData);
  if(dbData){try{localStorage.setItem("bmp5",JSON.stringify(D));}catch(e){}}   // the mirror follows the database
  if(typeof demoMaybe==="function")demoMaybe();   // demo data — only in the Claude preview (see demo.js)
  if(typeof trPlanMigrate==="function")trPlanMigrate();   // planned treatments are plans until started (one-time fix of old data)
  applyTheme();   // chosen theme (dark / light / TRK)
  applyMenuOrder();   // menu order saved in Settings
  curP=HOME;
  updateOfflineBar();
  // Sidebar only on desktop
  if(window.innerWidth>650){
    try{var stored=localStorage.getItem("sbColl");sbColl=SIDEBAR_COLLAPSIBLE&&stored==="1";}catch(e){sbColl=false;}
    applySBState();
  }
  // Menu always open: hide the collapse buttons
  if(!SIDEBAR_COLLAPSIBLE){
    var tg=document.getElementById("sbTogBtn");if(tg)tg.style.display="none";
    var bg0=document.getElementById("bgr");if(bg0)bg0.style.display="none";
  }
  buildNav();
  go(pageFromHash());
  if(typeof natStart==="function")natStart();   // the Android app: notifications, automatic copies, back button (nativ.js)
  if(typeof qrFromUrl==="function")qrFromUrl();   // opened from a hive QR code (…/?stup=ID)
  // Desktop: hamburger button toggles sidebar
  var bgr=document.getElementById("bgr");
  if(bgr)bgr.addEventListener("click",function(){if(window.innerWidth>650)toggleSB();});
  document.getElementById("ov").addEventListener("click",closeSB);
  // Swipe down on more drawer handle to close
  var _ty0=0;
  var drw=document.getElementById("moreDrw");
  if(drw){
    drw.addEventListener("touchstart",function(e){_ty0=e.touches[0].clientY;},{passive:true});
    drw.addEventListener("touchend",function(e){
      if(e.changedTouches[0].clientY-_ty0>50)closeMoreDrw();
    },{passive:true});
  }
}

init();
