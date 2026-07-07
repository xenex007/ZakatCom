/* ============================================================
   Zakat Universelle — JS (Bloc 1)
   i18n FR/AR/EN + RTL, thèmes, navigation, sélection de domaines.
   ============================================================ */
(function(){
  "use strict";

  /* ---------- Stockage local sécurisé (Safari privé lève une exception) ---------- */
  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

  /* ---------- Échappement HTML (prêt pour les blocs de saisie) ---------- */
  function escHtml(s){ return String(s==null?'':s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

  /* ---------- Base de données Nisab multi-pays (2026) ---------- */
  /* NOTE: L'utilisateur DOIT vérifier le Nisab auprès des autorités religieuses de son pays */
  var NISAB_DB = {
    "DZA": { devise: "DA", montant: 2295000, source: "Ministère DZ 2026", label: "🇩🇿 Algérie", langFr: "Algérie", langAr: "الجزائر" },
    "SAU": { devise: "SAR", montant: 0, source: "A verifier aupres de GAZT", label: "🇸🇦 Arabie Saoudite", langFr: "Arabie Saoudite", langAr: "المملكة العربية السعودية" },
    "EGY": { devise: "EGP", montant: 0, source: "A verifier aupres de Dar al-Ifta", label: "🇪🇬 Égypte", langFr: "Égypte", langAr: "مصر" },
    "ARE": { devise: "AED", montant: 0, source: "A verifier aupres de UAE Awqaf", label: "🇪🇦 Émirats Arabes", langFr: "Émirats Arabes", langAr: "الإمارات العربية" },
    "MAR": { devise: "MAD", montant: 0, source: "A verifier aupres du Ministere Maroc", label: "🇲🇦 Maroc", langFr: "Maroc", langAr: "المغرب" },
    "TUN": { devise: "TND", montant: 0, source: "A verifier aupres du Mufti Tunisie", label: "🇹🇳 Tunisie", langFr: "Tunisie", langAr: "تونس" },
    "MRT": { devise: "MRU", montant: 0, source: "A verifier aupres du Conseil Islamique", label: "🇲🇷 Mauritanie", langFr: "Mauritanie", langAr: "موريتانيا" },
    "FRA": { devise: "EUR", montant: 0, source: "A verifier (reference Or 85g)", label: "🇫🇷 France", langFr: "France", langAr: "فرنسا" },
    "USA": { devise: "USD", montant: 0, source: "A verifier (reference Or 85g)", label: "🇺🇸 États-Unis", langFr: "États-Unis", langAr: "الولايات المتحدة" },
    "ESP": { devise: "EUR", montant: 0, source: "A verifier (reference Or 85g)", label: "🇪🇸 Espagne", langFr: "Espagne", langAr: "إسبانيا" },
    "BEL": { devise: "EUR", montant: 0, source: "A verifier (reference Or 85g)", label: "🇧🇪 Belgique", langFr: "Belgique", langAr: "بلجيكا" },
    "ITA": { devise: "EUR", montant: 0, source: "A verifier (reference Or 85g)", label: "🇮🇹 Italie", langFr: "Italie", langAr: "إيطاليا" },
    "CUSTOM": { devise: "---", montant: 0, source: "À saisir par l'utilisateur", label: "🌍 Autre pays", langFr: "Autre pays/devise", langAr: "دولة/عملة أخرى" }
  };

  /* ---------- Dictionnaire i18n (FR / AR / EN) ---------- */
  /* ---------- Textes multilingues ----------
     SOURCE DE VÉRITÉ : src/i18n-texts.js (ZU.I18N_TEXTS), chargé AVANT ce
     module. Toute rectification de texte se fait là-bas, jamais ici. */
  var I18N = (window.ZU && window.ZU.I18N_TEXTS) || { fr:{}, ar:{}, en:{} };

  /* ---------- État applicatif ---------- */
  var STATE = {
    lang: (function(){ var l=lsGet('zu_lang'); return (l==='ar'||l==='en')?l:'fr'; })(),
    theme:(lsGet('zu_theme')==='dark') ? 'dark' : 'light',
    view: lsGet('zu_view') || 'home',
    domains:{ tijara:false, anam:false, zuru:false }
  };
  // Restaure la sélection de domaines
  try{ var d=JSON.parse(lsGet('zu_domains')||'null'); if(d){ STATE.domains=Object.assign(STATE.domains,d); } }catch(e){}

  // Configuration Multi-Devise & Nisab (Nouveau)
  STATE.setup = {
    countryCode: lsGet('zu_country') || 'DZA',  // Par défaut Algérie
    setupComplete: lsGet('zu_setup_complete')==='true'
  };

  // Récupère le Nisab pour le pays sélectionné
  function getNisabForCountry(countryCode) {
    var nisabEntry = NISAB_DB[countryCode] || NISAB_DB['DZA'];
    return nisabEntry;
  }

  // Paramètres généraux + données Domaine A (Bloc 3)
  STATE.params = { hawl:{day:1,month:1,year:1447}, nissabYear:2026, nissab:2295000, currency:'DA', countryCode:'DZA' };
  STATE.tijara = { profile:'commerce', debtMethod:null, stocks:[],
    production:{rawMaterials:0,workInProgress:0,finishedGoods:0},
    cash:{cashRegister:0,bankAccount:0,checks:0}, receivables:[], debts:[], fixedAssets:[], crypto:[], ribaIncome:0,
    annualRentals:0, realEstateSale:{land:0,finished:0,wip:0},
    deadstock:{healthy:0,damaged:0,dead:0} };
  try{ var sp=JSON.parse(lsGet('zu_params')||'null'); if(sp) STATE.params=Object.assign(STATE.params,sp); }catch(e){}
  try{ var st=JSON.parse(lsGet('zu_tijara')||'null'); if(st) STATE.tijara=Object.assign(STATE.tijara,st); }catch(e){}

  // Domaine B : Élevage (Bloc 4)
  STATE.anam = { mode:'saima', grazingPercent:100, hawlComplete:true, tradeValue:0,
    tradeHeads:0, tradePricePerHead:0, industrialAnimals:0, industrialProducts:0,
    camels:0, cattle:0, sheepGoats:0, commercial:false };
  try{ var sa=JSON.parse(lsGet('zu_anam')||'null'); if(sa) STATE.anam=Object.assign(STATE.anam,sa); }catch(e){}

  // Domaine C : Agriculture (Bloc 5)
  STATE.zuru = { school:(window.ZU&&window.ZU.RULES)?window.ZU.RULES.zuru.schools.defaultSchool:'jumhur',
    nisabKg:(window.ZU&&window.ZU.RULES)?window.ZU.RULES.zuru.nisabKg:653,
    crops:[], vegetables:false, harvestedBeforeSale:false,
    produceType:'staple', perishableRevenue:0, pricePerKg:0 };
  try{ var sz=JSON.parse(lsGet('zu_zuru')||'null'); if(sz) STATE.zuru=Object.assign(STATE.zuru,sz); }catch(e){}

  // Exposition de l'état partagé + fonctions utiles
  var ZU=(window.ZU=window.ZU||{});
  ZU.state=STATE; ZU.escHtml=escHtml; ZU.t=t; ZU.applyLang=applyLang; ZU.I18N=I18N; ZU.toast=toast; ZU.navTo=navTo; ZU.beep=beep;
  ZU.NISAB_DB=NISAB_DB; ZU.getNisabForCountry=getNisabForCountry;
  ZU.saveData=function(){
    try{
      lsSet('zu_params',JSON.stringify(STATE.params));
      lsSet('zu_tijara',JSON.stringify(STATE.tijara));
      lsSet('zu_anam',JSON.stringify(STATE.anam));
      lsSet('zu_zuru',JSON.stringify(STATE.zuru));
      lsSet('zu_domains',JSON.stringify(STATE.domains));
      lsSet('zu_country',STATE.setup.countryCode);
      lsSet('zu_setup_complete','true');
    }catch(e){}
  };

  function t(key){ var d=I18N[STATE.lang]||I18N.fr; return (d[key]!=null)?d[key]:(I18N.fr[key]!=null?I18N.fr[key]:key); }

  /* ---------- Langue + RTL ---------- */
  function applyLang(lang){
    STATE.lang = (lang==='ar') ? 'ar' : (lang==='en') ? 'en' : 'fr';
    var html=document.documentElement;
    html.setAttribute('lang', STATE.lang);
    html.setAttribute('dir', STATE.lang==='ar' ? 'rtl' : 'ltr');
    // Textes
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var v=t(el.getAttribute('data-i18n')); if(v!=null) el.textContent=v;
    });
    // Aria-labels
    document.querySelectorAll('[data-i18n-aria]').forEach(function(el){
      var v=t(el.getAttribute('data-i18n-aria')); if(v!=null) el.setAttribute('aria-label',v);
    });
    // Placeholders traduits
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el){
      var v=t(el.getAttribute('data-i18n-placeholder')); if(v!=null) el.setAttribute('placeholder',v);
    });
    // État des boutons de langue
    document.querySelectorAll('.lang-btn').forEach(function(b){
      b.classList.toggle('is-active', b.getAttribute('data-lang')===STATE.lang);
    });
    lsSet('zu_lang', STATE.lang);
    try{ document.dispatchEvent(new CustomEvent('zu:lang',{detail:STATE.lang})); }catch(e){}
  }

  /* ---------- Thème ---------- */
  function applyTheme(theme){
    STATE.theme = (theme==='dark') ? 'dark' : 'light';
    if(STATE.theme==='dark') document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    var ic=document.getElementById('themeIcon');
    if(ic) ic.textContent = (STATE.theme==='dark') ? '☀️' : '🌙';
    lsSet('zu_theme', STATE.theme);
  }

  /* ---------- Navigation entre vues ---------- */
  function navTo(view){
    if(!view) view='home';
    STATE.view=view;
    document.querySelectorAll('[data-view-section]').forEach(function(s){
      s.hidden = (s.getAttribute('data-view-section')!==view);
    });
    document.querySelectorAll('[data-view]').forEach(function(b){
      var on=(b.getAttribute('data-view')===view);
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
    lsSet('zu_view', view);
    window.scrollTo(0,0);
    try{ document.dispatchEvent(new CustomEvent('zu:view',{detail:view})); }catch(e){}
  }

  /* ---------- Sélection de domaines ---------- */
  function toggleDomain(name){
    STATE.domains[name] = !STATE.domains[name];
    var card=document.querySelector('.domain-card[data-domain="'+name+'"]');
    if(card) card.setAttribute('aria-pressed', STATE.domains[name] ? 'true' : 'false');
    lsSet('zu_domains', JSON.stringify(STATE.domains));
  }
  function restoreDomains(){
    document.querySelectorAll('.domain-card').forEach(function(card){
      var n=card.getAttribute('data-domain');
      card.setAttribute('aria-pressed', STATE.domains[n] ? 'true' : 'false');
    });
  }

  /* ---------- Toast ---------- */
  var toastTimer=null;
  function toast(msg){
    var c=document.getElementById('toasts'); if(!c) return;
    var el=document.createElement('div'); el.className='toast'; el.textContent=msg;
    c.appendChild(el);
    requestAnimationFrame(function(){ el.classList.add('show'); });
    setTimeout(function(){ el.classList.remove('show'); setTimeout(function(){ el.remove(); },300); }, 2600);
  }

  /* ---------- Petit son de confirmation (Web Audio, hors-ligne) ---------- */
  var _actx=null;
  function beep(){
    try{
      if(!_actx){ var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; _actx=new AC(); }
      if(_actx.state==='suspended' && _actx.resume) _actx.resume();
      var o=_actx.createOscillator(), g=_actx.createGain(), t=_actx.currentTime;
      o.type='sine'; o.frequency.setValueAtTime(880,t);
      g.gain.setValueAtTime(0.06,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.13);
      o.connect(g); g.connect(_actx.destination); o.start(t); o.stop(t+0.14);
    }catch(e){}
  }

  /* ---------- Câblage des événements ---------- */
  function wire(){
    document.querySelectorAll('.lang-btn').forEach(function(b){
      b.addEventListener('click', function(){ applyLang(b.getAttribute('data-lang')); });
    });
    document.getElementById('themeBtn').addEventListener('click', function(){
      applyTheme(STATE.theme==='dark' ? 'light' : 'dark');
    });
    document.getElementById('helpBtn').addEventListener('click', function(){ document.dispatchEvent(new CustomEvent('zu:action',{detail:'help'})); });
    document.querySelectorAll('[data-view]').forEach(function(b){
      b.addEventListener('click', function(){ navTo(b.getAttribute('data-view')); });
    });
    document.querySelectorAll('[data-go]').forEach(function(b){
      b.addEventListener('click', function(){ navTo(b.getAttribute('data-go')); });
    });
    document.querySelectorAll('.domain-card').forEach(function(card){
      card.addEventListener('click', function(){ toggleDomain(card.getAttribute('data-domain')); });
    });
    document.querySelectorAll('.foot-btn').forEach(function(b){
      b.addEventListener('click', function(){
        document.dispatchEvent(new CustomEvent('zu:action',{detail:b.getAttribute('data-action')}));
      });
    });
  }

  /* ---------- Initialisation ---------- */
  function init(){
    applyLang(STATE.lang);
    applyTheme(STATE.theme);
    restoreDomains();
    navTo(STATE.view);
    wire();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
