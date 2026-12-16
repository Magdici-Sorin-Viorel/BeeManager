# 🐝 BeeManager Pro

Aplicație pentru gestionarea stupinei: stupi, inspecții, regine, cules (extracții), tratamente, varroa, hrănire, pastorală, calendar de înflorire, genealogie.
Funcționează pe telefon ca aplicație instalată (PWA), **inclusiv fără internet**. Datele stau doar în telefon.

---

## 📁 Structura proiectului

```
BeeManagerPro/
├── index.html            ← scheletul paginii (meniu, bara de jos, zona de conținut)
├── manifest.json         ← nume, iconiță, culori (pentru instalare pe telefon)
├── service-worker.js     ← face aplicația să meargă offline
├── css/style.css         ← tot designul
├── icons/                ← iconițele aplicației
├── lib/                  ← biblioteci (grafice, iconițe Font Awesome)
└── js/
    ├── i18n.js           ← traducerile RO / EN
    ├── core.js           ← datele în memorie (D), salvare/încărcare, toast, confirmare, helperi
    ├── db.js             ← baza de date locală (IndexedDB) — scrie doar ce s-a schimbat
    ├── store.js          ← 🗄️ poarta unică spre date: tabele cu randuri / adauga / modifica / sterge
    ├── api.js            ← 🧩 API-ul intern BM (stupi, inspecții, tratamente, varroa, hrăniri, regine, genealogie, cules, rapoarte…)
    ├── config.js         ← constante de configurare
    ├── weather.js        ← vremea (Open-Meteo)
    ├── nav.js            ← meniul, navigarea între pagini, ferestrele (modal)
    ├── hives.js          ← Stupi (inclusiv regina stupului)
    ├── inspections.js    ← formularul de inspecție (afișat din Stupi)
    ├── inspui.js · boxes.js · frames.js ← părți ale inspecției: interfață, cutii, mutări de rame
    ├── treatments.js     ← formularul de tratament (scop: varroa / altul)
    ├── treatvarroa.js    ← pagina „Tratamente” (taburi), eficiență, numărătoarea din inspecție
    ├── varroa.js         ← numărători varroa, legătura cu tratamentele, faze înainte/în timpul/după
    ├── feeding.js        ← Hrănire
    ├── cules.js          ← 🍯 Cules: extracții, kg pe stup, prognoză, comparație pe ani
    ├── pastorage.js      ← Pastorare
    ├── plants.js         ← lista de plante melifere (doar date)
    ├── flora.js          ← 🌼 calculele de înflorire + BM.flora (plantele tale, observații)
    ├── calendar.js       ← Calendar
    ├── report.js         ← raportul anual + starea bazei de date
    ├── advisor.js        ← 🧭 sfaturi (BM.sfaturi): „De făcut”, provizii de iarnă, risc de roire, varroa, zile bune de lucru
    ├── kb.js             ← 📚 baza de cunoștințe din cărți (date generate: KB_CARTI, KB_REGULI — fiecare sfat cu carte + pagină)
    ├── carti.js          ← 📚 pagina Sugestii (BM.carti, BM.sugestii): analizează data, vremea, inspecțiile, hrănirile, tratamentele → situații → sfaturi din cărți
    ├── plantrat.js       ← 📅 planul anual de tratament recomandat (BM.planTratament): culesuri, extracții, inspecții, pastorale + sfaturile din cărți
    ├── curs_q.js         ← 🎓 întrebările cursului (generat din carti/curs/q*.txt)
    ├── curs.js           ← 🎓 pagina Curs (BM.curs): cartonașe cu întrebări grilă + repetare la intervale
    ├── floraui.js        ← vetre (acasă / pastorală), „Toate plantele”, prognoza la vatră
    ├── settings.js       ← Setări
    ├── devcalc.js        ← calcule regină / albine noi, din inspecție → pe cardul stupului
    ├── genea.js          ← calculele de genealogie (linii, note pe calități)
    ├── nucs.js           ← 🐝 roiuri (înmulțire) + 🌳 pagina Genealogie
    ├── fisa.js           ← fișa stupului (PDF) + registrul de tratamente
    ├── voice.js · vctrain.js ← inspecția vocală, QR, antrenarea vocii
    ├── export.js         ← backup JSON: Google Drive, telefon, import
    ├── demo.js           ← date de test (?demo)
    ├── app.js            ← pornirea aplicației
    └── pwa.js            ← înregistrarea pentru offline / instalare
```

Ordinea scripturilor din `index.html` contează: `i18n → core → db → store → api → config → weather → nav → module → export → app`.
Nicio pagină nu citește / scrie direct tabelele de date: totul trece prin `BM` (api.js) și `STORE` (store.js).

### 💊 Tratamente (cu Varroa)

Un singur modul, cu 2 taburi: **💊 În curs & planificate** · **✅ Încheiate · eficiență** (cele încheiate, cu ✏️ / 🗑️, comparația pe produse și rezultatele pe stup). Tabul *Numărători* și butoanele de numărătoare au fost scoase de aici — numărătorile se fac din inspecție sau cu ➕ Numără de pe cardul stupului.
- Tratamentul are un **scop** (🕷️ Varroa / alt scop). La cele pentru varroa apar numărătorile.
- Numărătoarea se leagă automat de tratament; faza (⏮️ înainte / 💊 în timpul / ✅ după) se calculează din date.
- Se numără din: **inspecție** (secțiunea apare doar cu tratament de varroa în curs), butonul **➕ Numără** de pe cardul stupului, sau pagina de tratamente.
- **Încheiere**: din inspecție (✅ S-a terminat azi — acest stup / toți stupii) sau din Tratamente (✅ Încheie azi). Se poate anula din formularul tratamentului.
- **Planificare**: din Tratamente (pe termen lung) sau rapid din inspecție (🗓️ Planifică un tratament). Pe cardul stupului apare doar în ultimele 7 zile, cu roșu.
- **Eficiență**: total acarieni căzuți în tratament + reducere estimată (o numărătoare înainte și una după).

### 🐝 Roiuri și 🌳 Genealogie (`js/nucs.js`)

- **🐝 Roi nou** (pe pagina Stupi, pe cardul stupului donator sau din Genealogie): din stup donator (rame puiet + mâncare luate — se scad automat din donator; ouă / larve / căpăcit / botcă) sau **roi găsit** (origine necunoscută). Calculează când iese regina, împerecherea, ponta și albinele noi.
- Pagina Stupi are 2 taburi: **🏠 Stupi** și **🐝 Roiuri** (cu ⚠️ când un roi cere atenție). Roiurile au card mic (cutie de 6 rame), **fără avertizarea de inspecție săptămânală**, și fără magazii în inspecție.
- Când inspecția confirmă **regina împerecheată** → „Roiul devine stup?” (și buton ⬆️ Stup). **❌** = roi eșuat / unit cu alt stup (ramele se adaugă la acel stup); rămâne în genealogie ca ramură închisă.
- **Genealogie v3 — pe REGINE** (meniu separat): fiecare nod e o regină (stupul ei + perioada, ex. `#1 '24–'26`). Numerele stupilor nu se schimbă: când un stup primește o regină cumpărată / din import pornește o **linie nouă**, iar fiicele reginei vechi rămân în linia ei. Schimbarea naturală în stup = fiica reginei de dinainte. Linii colorate, grafic pe generații, fișa reginei (drumul liniei, perioada, nota pe ani, fiice, alte regine din același stup, ⛔ oprește ramura).
- **🧬 Codul liniei: RASĂ-NNN** (ex. `CPT-001`), același pentru toate generațiile liniei; generația apare lângă cod (`CPT-001 G2` = nepoata reginei de la început). Coduri: CPT Carpatica · BUK Buckfast · ITA Italiana · CAR Carnica · CAU Caucaziana · NEC necunoscută (roi găsit / rasă nenotată) · ALT altă rasă. Numerotarea e pe rasă, în ordinea în care au apărut liniile, și rămâne fixă (`lineCode` pe regina de la începutul liniei). Fiica primește rasa mamei. Codul apare pe cardul stupului, la roi, la alegerea donatorului, în clasament, arbore și fișă.
- **⭐ Nota reginei (1–100) pe fiecare an**, din inspecțiile cât a stat în stup: 🍯 miere 40% (vârful de rame căpăcite în magazii, față de cel mai bun din același an) · 😊 blândețe 20% · 🐝 roire 20% (% inspecții cu botci) · ❄️ iernare 20% (rame cu albine la intrarea în iarnă — câmp nou în inspecție: *❄️ Evaluare de iernare*). Ponderile: `SCORE_W` în `js/config.js`. Nota apare și pe cardul stupului, lângă regină.
- În formularul stupului, regina are *📅 Introdusă în stup pe* și originea nouă *Schimbare naturală (în stup)*. *v1 / v2 (arbore pe stupi) sunt în arhivele genealogie_v1 / v2.*
- Statistici din inspecțiile ca stup: agresivitate medie, roire = % inspecții cu botci, miere = vârful de rame căpăcite în magazii pe an (medie pe ani) față de cel mai bun stup (100%).

### 🚚 Pastorare (`js/pastorage.js`)

- **🚚 Plec în pastorare**: bifezi stupii (sau „Toți”), locația (scrisă o dată, apoi aleasă din listă), culesul, data plecării și întoarcerea aproximativă.
- Cât timp e plecat, stupul apare în **Stupi** doar ca bandă mică („🚚 în pastorare · Lunca · 10 zile” → te duce în Pastorare). **Cardul complet** (inspecții, ✏️, 🐝) e în pagina **Pastorare**, sub deplasarea lui, cu **★ stiva de magazii pe % căpăcit**.
- Inspecțiile făcute cât e plecat se salvează cu locația (🚚 în istoricul inspecțiilor).
- **🏁 Întoarcere acasă…**: bifezi stupii care vin acasă (ceilalți rămân la cules) sau toți. Deplasările încheiate rămân în istoric.

### 📅 Calendar cules (`js/calendar.js` + baza de date `js/plants.js`)

- Folosește data și locația telefonului (decalaj ~4 zile / grad de latitudine față de câmpia de referință 45,5°N — neschimbat).
- **🌼 Culesul principal acum** (rapiță, salcâm, tei, floarea-soarelui): faza (început / 💯 nectar maxim / spre final), bara înfloririi cu ziua de azi, zile rămase, nectar / polen, kg/ha, activitatea după vreme.
- **🌸 3 culesuri secundare posibile** (întâi cele ★ prioritare: pomi, prun, cireș, gutui, trifoi, facelie, mentă, lavandă, aromatice), plus „toate plantele în floare acum”.
- **⏭️ Urmează** — culesurile principale următoare; **📅 Calendarul anului** — bare pe 12 luni (principale / + prioritare / toate cele 52 de plante).
- **👀 Ce vezi pe teren**: butonul *Am văzut înflorit* (sau 👀 lângă fiecare plantă) — alegi planta, *🌱 primele flori* sau *💯 plină floare*, data. Calendarul se ajustează:
  - planta văzută se mută exact după observație; celelalte după observațiile apropiate în timp (pondere e^(−zile/45), cu o „ancoră” 0,35 spre calendar) — ex. rapița cu 13 zile mai devreme → salcâmul ~8, teiul ~6, floarea-soarelui ~5 zile mai devreme;
  - pornește de la media anilor trecuți din zona ta (anii recenți contează mai mult);
  - observațiile țin de zonă (raza 30 km față de locul unde ești) — în pastorare în altă zonă nu se amestecă.
  Pe fiecare plantă apare ↻ / 👀 ±zile. Logica: `plAdjModel` în `js/plants.js`.
- Baza de date: 52 de plante melifere din România, verificate cu surse (doar plante care dau nectar și polen pentru miere) (inclusiv zona Timiș / Banat: amorfă, sulfină, salcâm japonez, splinuță, salcie de luncă…), cu înflorire, perioada de nectar maxim, valoare nectar / polen, kg/ha și unde se găsesc.

### 🍬 Hrănire (perioade)

O hrănire e o perioadă: **🗓️ planificată → ▶ pornită → ⏹️ oprită** (`js/feeding.js`).
- **Din inspecție** (secțiunea 🍬 Hrănire): ▶ *Am început o hrănire azi* · ➕ *Am mai pus mâncare* · ⏹️ *S-a terminat mâncarea – opresc hrănirea* (acest stup / toți) · ▶ *Am hrănit azi* la una planificată · 🗓️ *Planifică o hrănire* (tip + dată, acest stup / toți). La editarea inspecției se reface corect ce s-a bifat / debifat.
- **Din pagina Hrănire**: secțiunile *În curs* (⏹️ Oprește, ➕ Am mai pus, ✏️) și *Planificate* (▶ Am hrănit), plus **⏹️ Oprește hrănirea…** — bifezi stupii sau „Toți stupii”. Hrănirea nouă se face pe stupii bifați.
- **Pe cardul stupului**: „Sub hrănire · tip · total” cu ⏹️ Oprește, și „Hrănire planificată” (mereu, roșie din ziua planificată) cu ▶ Am hrănit.
- Hrănirile vechi (dinainte de 26.10.2026) rămân „în curs” `FEED_ACTIVE_DAYS` zile (`js/config.js`), ca înainte.

### 🔍 Inspecția — magazii, tratament, sănătate

- **📦 Magazii**: fiecare magazie separat (sus → jos), cu: rame − / +, **% căpăcit** (0–100), ▲▼ mutare, ➖ Scoate (cu ↺ Pune înapoi), ➕ Adaugă magazie. Jos apare ce s-a schimbat azi și situația după inspecție. Pe cardul stupului, în iconița din colț, fiecare magazie e colorată după procentul căpăcit (galben deschis → chihlimbar la 100%).
- **💊 Tratament în curs**: doar „Tratament varroa · ziua X/Y” (detaliile sunt în modulul Tratamente), numărătoarea varroa în același card și butonul mare **✅ Tratamentul s-a terminat azi**.
- **Sănătate**: se vede doar starea stupului — *✅ Sănătos* sau afecțiunea tratată acum (*· sub tratament*). Lista completă se deschide cu *🔎 Am observat ceva*. O afecțiune nouă (fără tratament în curs) afișează *🗓️ Planifică tratament* → se deschide planificarea din secțiunea Tratament cu scopul (Varroa / alt scop) și afecțiunea completate. *Sănătos* și celelalte se exclud.

### ★ Modulul de procente căpăcire (păstrat pentru Pastorare)

Stiva de magazii cu bare colorate după % căpăcit (M3 / M2 / M1 + rame) a fost scoasă de pe cardul stupului, dar **codul e păstrat**: funcția `hvMagsHTML(stup)` din `js/hives.js` + stilurile `.hv-mgs` / `.hv-mg*` din `css/style.css`. Folosit acum în modulul **Pastorare** (cardurile stupilor plecați).

### 📅 Calcule de dezvoltare (în inspecție)

- **Botci** → „Ce faci cu botcile?”: 👑 *Le las să se matureze* (regina iese / împerechere / verifică ponta) sau ✂️ *Le-am eliminat* (verifică din nou peste 7 zile).
- **Starea mătcii** → bifa *Puiet căpăcit* + *📅 Calculează când ies albinele noi* (din ouă / larve / căpăcit).
- Rezultatele apar pe cardul stupului doar cât timp sunt valabile.

### ☰ Ordinea meniului

Se alege din aplicație: **Setări → ☰ Ordinea meniului** (drag & drop pe ☰ sau săgețile ▲▼).
Aplicația pornește pe primul meniu; pe telefon primele 4 apar în bara de jos. Ordinea se salvează cu datele (intră în backup).

### 🧭 Meniurile aplicației

Stupi · Scanează QR · Cules · Hrănire · Tratamente · Pastorare · Calendar · Genealogie · Setări (lista e în `js/nav.js`).
**Regina** se ține din **Stupi** (secțiunea 👑 din formularul stupului, cu înlocuire și istoric), **inspecțiile** tot din Stupi
(butonul 🔍 Inspecție + istoricul 📋 de pe card), iar **numărătorile de varroa** din inspecție sau de pe cardul stupului.

---

## 🚀 Publicare pe GitHub Pages (o singură dată)

1. Intră pe **github.com** → butonul verde **New** (repository nou).
   - Nume: de ex. `beemanager`
   - Bifează **Public** (GitHub Pages gratuit cere repository public — se vede doar *codul*, nu datele tale, care rămân în telefon).
   - Apasă **Create repository**.
2. Pe pagina repository-ului: **uploading an existing file** (sau *Add file → Upload files*).
3. Deschide folderul `BeeManagerPro` pe calculator, **selectează tot conținutul lui** (nu folderul în sine) și trage-l în pagina GitHub.
   - `index.html` trebuie să ajungă direct în rădăcina repository-ului, nu într-un subfolder.
   - Fișierul `.nojekyll` e ascuns pe unele calculatoare; nu e grav dacă nu ajunge sus.
4. Jos apasă **Commit changes**.
5. Mergi la **Settings → Pages**:
   - *Source*: **Deploy from a branch**
   - *Branch*: **main** și **/ (root)** → **Save**
6. După 1–2 minute apare adresa: `https://NUMELE-TAU.github.io/beemanager/`

## 📱 Instalare pe telefon (Android)

1. Deschide adresa de mai sus în **Chrome**.
2. Meniul ⋮ → **Instalează aplicația** (sau *Adaugă pe ecranul principal*).
3. Apare iconița 🐝 pe ecran. De acum aplicația merge și fără internet.

## 💾 Mutarea datelor din varianta veche (un singur fișier HTML)

Datele sunt legate de locul din care deschizi aplicația, așa că aplicația nouă pornește goală (fără stupi).

1. În **aplicația veche**: Setări → *Backup & Date* → **📤 Export JSON** (salvează fișierul).
2. În **aplicația nouă**: Setări → **⬇️ Încarcă JSON din fișier** → alegi fișierul → confirmi.

Fă un backup JSON din când în când (Setări → *Salvează JSON pe Drive*), mai ales înainte de schimbări mari.

---

## 🔄 Cum actualizezi aplicația după modificări

1. Pe GitHub, în repository: **Add file → Upload files** → tragi fișierele modificate (cu aceeași structură de foldere) → **Commit changes**.
2. Pe telefon: deschide aplicația **cu internet**. Primește automat ultima versiune
   (dacă nu se vede imediat, închide și redeschide aplicația).

Dacă adaugi un fișier **nou** (de ex. `js/stupina-noua.js`), adaugă-l și:
- în `index.html` (o linie `<script src="js/...">`),
- în lista `FILES` din `service-worker.js`, apoi crește versiunea `CACHE` (`beemanager-v1` → `beemanager-v2`).

## 🧪 Testare pe calculator

Aplicația are nevoie să fie servită ca site (nu deschisă cu dublu-click), altfel offline-ul nu pornește:
- **VS Code** + extensia *Live Server* → click dreapta pe `index.html` → *Open with Live Server*, sau
- în folder: `python -m http.server 8000` și deschizi `http://localhost:8000`

---

## 🤖 Mai târziu: aplicație Android

Când aplicația e finalizată:
- **PWABuilder** (pwabuilder.com): introduci adresa GitHub Pages → primești pachet Android (APK/AAB). Datele din telefon se păstrează.
- sau **Capacitor**: fișierele intră în interiorul APK-ului (merge fără site; datele se mută prin Export/Import JSON).

---

## 📝 Modificări față de fișierul original

- Cod împărțit pe module (fără schimbări de funcționalitate).
- Biblioteci locale → grafice și iconițe merg fără internet.
- PWA: instalare pe telefon + funcționare offline.
- Reparat: butoanele *Salvează JSON pe Drive* / *Încarcă JSON* (dădeau eroare); importul cere confirmare în aplicație.
- Reparat: lista *Auto-salvare per stup* din Setări era goală.
- Reparat: reginele lipseau din snapshot-ul per stup; umiditatea lipsea din PDF-ul per stup.
- Reparat: pragul de alerte inspecții — implicit 7 zile peste tot.
- Reparat: ghilimelele sau `<` din nume/notițe nu mai strică formularele.
- La ștergerea unui stup se șterge și snapshot-ul lui local.
- v82–v85: baza de cunoștințe a crescut la 296 de reguli din 62 de surse (20 de cărți românești + 42 în engleză, traduse); 43 de lucrări au pași „Cum se face”.
- v84: Curs — 684 de întrebări; fișa plantei din Calendar arată câte familii la hectar se recomandă la polenizare (21 de culturi); situația „Pastorală” din Sugestii aduce și sfaturile de polenizare.
- v86 (probă): iconițe desenate în `img/ico/` (72 de imagini WebP tăiate din planșele generate cu AI), folosite în meniu, titlurile paginilor, Sugestii, Curs, Hrănire și pe cardul stupului. 
  **Întoarcere completă la varianta fără iconițe:** `BeeManagerPro_snapshots/MARKER_2026-12-10_v85_inainte_de_iconite` (folder + zip) e copia exactă a aplicației dinainte.
- v89: **baza de date de poze** — `js/poze.js` e singurul loc care știe de pozele aplicației: catalogul `POZE` (câte un fișier pentru fiecare poză, toate în `img/ico/`) și `POZE_LOC` (locurile în care apare o poză → poza de bază). Aceeași poză poate servi oricâte locuri; nu există copii. Pozele le schimbă doar dezvoltatorul, în acest fișier; utilizatorul nu are nicio setare pentru ele (v90). `POZE_ON=false` le oprește pe toate. Verificare: `poze/verifica.py`.
- v91: pozele care nu se încărcau pe telefon după actualizare — instalarea nu mai depinde de poze (se descarcă după, una câte una), pozele nu mai au limită de 3 secunde, o poză care nu vine e cerută din nou și, la nevoie, locul revine la emoji. Setări → „Starea aplicației” arată versiunea de pe telefon și ce poze lipsesc.
- v92: 12 ilustrații mari pentru paginile goale (gol_*: bun venit, stupi, roiuri, cules, hrănire, tratamente, pastorare, genealogie, sugestii, curs, scanare fără cameră, flora mea) — icoGol() în js/poze.js; iconițele de meniu rămân cele de dinainte.
- v93: iconițe pentru plante (flori_<id> în js/poze.js, icoPl()): primele 16 (rapiță … lavandă) în Calendar, Flora mea, fișa plantei, Cules și planul de tratament; plantele fără poză păstrează emoji-ul.
- v94: toate cele 98 de plante cu poză; albina aplicației (logo), nectar / polen ca picături și ghemotoace, fazele înfloririi, stele, vremea, blândețea albinelor, celule (ou / larvă / căpăcit), ramele din inspecție (sloturi cu poză, prin icoCss() în poze.js), culoarea anului la matcă (icoMarcaj), genealogie cu insigne (stare, origine, ramură oprită, notă, săgeți) și căsuța-fagure în fișa mătcii. Botcile au emoji-ul 🥜 (poza cu botcă). Mediul de test (date fictive pe anotimpuri) e separat: /home/claude/BeeManagerPro_test_src, nu intră în zip.
- v95: **aplicația Android (Capacitor)** — același repository dă și site-ul, și APK-ul. Fișiere noi: `js/nativ.js` (singurul loc care vorbește cu telefonul: notificări locale din „De făcut”, copii automate în Documente/BeeManagerPro + backupul automat Android, backup automat în Google Drive-ul utilizatorului, voce, tipărire, salvare / partajare de fișiere, butonul Înapoi), `package.json`, `capacitor.config.json`, `capacitor/` (plugins.js, pregateste.js, MainActivity.java, res/), `.github/workflows/android.yml` (pornit de mână din Actions; APK-ul semnat ajunge în Releases). Versiunea aplicației = 1.<numărul din service-worker.js>. Cheia de semnare stă doar în secretele repository-ului (KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS). În varianta web nimic din toate astea nu rulează. Tot în v95: barele de magazii lângă poza stupului, matca din poza 1 în arborele genealogic, scrisul centrat în căsuțele-fagure.
- v96: **Curs** — pagina arată acum câte întrebări ai răspuns corect (Progres, Pe capitole, Toate, Gata pe azi, Setări → Curs); „știute bine” rămâne pentru 3 răspunsuri corecte la rând. `js/db.js`: la pornire câștigă copia cea mai nouă chiar și la diferență sub o secundă și chiar fără stupi (înainte, ultimul răspuns dat chiar înainte de închidere se putea pierde).
- v97: scoasă din Setări secțiunea „Deschide pe alt telefon” (cod QR și link de instalare). Etichetele QR pentru stupi rămân.
- v98: Setări — „Ordinea meniului” arată pozele meniului (nu iconițele vechi); pozele din lista Setărilor sunt mai mari; „Coduri QR pentru stupi” are poza de scanare. În listă apar acum și „Sugestii”, „Curs de apicultor” și „Starea aplicației” (erau definite, dar lipseau din grupuri, deci nu se putea ajunge la ele).
- v99: **Sugestii doar pentru ziua de azi** — un sfat legat de vreme apare numai dacă vremea de azi se potrivește (nu „joi, vineri”); sfaturile generale, fără lună și fără legătură cu starea stupului, nu mai stau în față (rămân la „Mai multe” și în Bibliotecă), în afară de problemele găsite la inspecție; o situație fără niciun sfat nu mai apare. Scoase toate mesajele de tip „nicio situație / niciun sfat”: când nu e nimic de spus, pagina nu arată nimic.
- v100: pe telefon, albina din stânga barei de sus (era emoji-ul telefonului, pus din CSS) e acum poza albinei aplicației.
- v102: Calendar — „Calendarul anului” pornește strâns; se deschide la atingerea titlului.
- v103: **Cartonașe de stup pliabile** — la Stupi (și la Pastorală) cartonașul pornește strâns: antetul cu poza stupului și etichetele de stare; o atingere pe antet îl deschide la forma întreagă. Ce e deschis se ține minte (`D.settings.cardOpen`). Numele deschide în continuare formularul stupului.
