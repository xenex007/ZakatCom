/* ============================================================
   Zakat Universelle — DOMAINE A : Commerce/Industrie/Métiers (Bloc 3)
   Saisie + paramètres (Hawl, Nisab, méthode dettes) liés au moteur.
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.engine || !ZU.state){ return; } // moteur/état requis

  /* ---------- i18n du Bloc 3 (fusionné dans le dictionnaire global) ---------- */

  var FR_MONTHS = ["Mouharram","Safar","Rabî‘ al-Awwal","Rabî‘ ath-Thânî","Joumâda al-Oûlâ","Joumâda ath-Thânia","Rajab","Cha‘bân","Ramadân","Chawwâl","Dhou al-Qi‘da","Dhou al-Hijja"];
  var AR_MONTHS = ["محرم","صفر","ربيع الأول","ربيع الثاني","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];

  /* Nisab officiel annuel + correspondance hégirienne — désormais dans la
     source de vérité rules.js (RULES.nisabHistory). Rectifiable là-bas. */
  var NISSAB_HISTORY = ZU.RULES.nisabHistory.values;
  var HIJRI_MAP = ZU.RULES.nisabHistory.hijri;

  /* ---------- Utilitaires ---------- */
  function byId(id){ return document.getElementById(id); }
  function E(tag,cls){ var e=document.createElement(tag); if(cls) e.className=cls; return e; }
  function setTxt(id,v){ var el=byId(id); if(el) el.textContent=v; }
  function tr(k){ return ZU.t ? ZU.t(k) : k; }
  function tj(){ return ZU.state.tijara; }
  function range(a,b){ var r=[]; for(var i=a;i<=b;i++) r.push(i); return r; }
  function normDec(s){ return String(s==null?'':s).replace(/\s/g,'').replace(',','.').replace(/[^0-9.]/g,''); }
  function parseNum(s){ var n=parseFloat(normDec(s)); return isFinite(n)?n:0; }
  function money(n){ try{ return new Intl.NumberFormat('fr-FR').format(Math.round(n||0)); }catch(e){ return String(Math.round(n||0)); } }
  function da(n){ return money(n)+' DA'; }

  var saveT=null;
  function save(){ if(ZU.saveData) ZU.saveData(); }
  function saveSoon(){ clearTimeout(saveT); saveT=setTimeout(save,400); }

  function textInput(obj,key){ var i=E('input','in-text'); i.type='text'; i.value=obj[key]||''; i.placeholder=tr('ph.desig');
    i.addEventListener('input',function(){ obj[key]=i.value; saveSoon(); }); return i; }
  function selectEl(opts,value,onChange){ var s=E('select','in-select');
    opts.forEach(function(o){ var op=document.createElement('option'); op.value=o.value; op.textContent=o.label; s.appendChild(op); });
    s.value=value; s.addEventListener('change',function(){ onChange(s.value); }); return s; }
  function field(labelKey,inputEl,full){ var w=E('div','f'+(full?' full':'')); var l=E('label','f-lab'); l.textContent=tr(labelKey);
    w.appendChild(l); w.appendChild(inputEl); return w; }
  function removeBtn(onClick){ var b=E('button','btn-remove'); b.type='button'; b.textContent='✕';
    b.setAttribute('aria-label',tr('full.remove')); b.addEventListener('click',onClick); return b; }
  function emptyMsg(key){ var d=E('div','list-empty'); d.textContent=tr(key); return d; }

  /* Helpers UI réutilisables exposés AU PARSE (pour les modules Bloc 5+) */
  ZU.ui = { E:E, byId:byId, money:money, da:da, parseNum:parseNum, field:field, textInput:textInput,
    selectEl:selectEl, removeBtn:removeBtn, emptyMsg:emptyMsg, renderList:renderList, save:save, saveSoon:saveSoon,
    numInput:function(get,set,onChange){ var i=E('input','in-money'); i.type='text'; i.inputMode='decimal';
      i.value = get() ? money(get()) : '';
      i.addEventListener('focus',function(){ var v=get(); i._fv=v; i.value = v ? String(v) : ''; });
      i.addEventListener('input',function(){ set(parseNum(i.value)); if(onChange) onChange(); });
      i.addEventListener('blur', function(){ var v=get(); i.value = v ? money(v) : ''; save(); if(v>0 && v!==i._fv && ZU.beep) ZU.beep(); });
      return i; } };
  ZU.yearLabel = function(y){ return yearLabel(y); };
  ZU.hijriMonths = function(){ return months(); };
  ZU.nisab = { years:nissabSelectableYears, label:yearLabel, value:histValue, apply:applyNissabYear };
  ZU.hijriToGreg = hijriToGreg;
  ZU.gregMonths = function(){ return (ZU.state.lang==='ar') ? GREG_AR : GREG_FR; };

  /* renderList : générique, réutilisé par le mode guidé via ZU.ui */
  function renderList(boxId, arr, factory, emptyKey){ var box=byId(boxId); if(!box) return; box.innerHTML='';
    if(!arr.length){ box.appendChild(emptyMsg(emptyKey)); return; }
    arr.forEach(function(r,i){ box.appendChild(factory(r,i)); }); }

  /* ---------- Nisab / Hawl / Méthode dettes ---------- */
  function ls_get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function ls_set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  var customNissab = (function(){ try{ return JSON.parse(ls_get('zu_nissab_custom')||'{}')||{}; }catch(e){ return {}; } })();
  function saveCustom(){ ls_set('zu_nissab_custom', JSON.stringify(customNissab)); }

  function histValue(y){ return (customNissab[y] && customNissab[y].value!=null) ? customNissab[y].value : NISSAB_HISTORY[y]; }
  function allYears(){ var s={}; Object.keys(NISSAB_HISTORY).forEach(function(y){ s[y]=1; }); Object.keys(customNissab).forEach(function(y){ s[y]=1; });
    return Object.keys(s).map(Number).sort(function(a,b){ return b-a; }); }
  function effNissab(){ return ZU.engine.pos(ZU.state.params.nissab); }
  function nissabYears(){ return allYears(); }
  function nissabSelectableYears(){ return nissabYears().slice(0,2); }   // seules les 2 dernières années
  function hijri(y){ if(customNissab[y] && customNissab[y].hijri) return customNissab[y].hijri; return HIJRI_MAP[y] || ''; }
  function yearLabel(y){ var h=hijri(y); return h ? (y+' / '+h) : (''+y); }

  function applyNissabYear(y){
    var p=ZU.state.params; p.nissabYear=y; var v=histValue(y); if(v!=null) p.nissab=v;
    markNisabRows(); save();
    try{ document.dispatchEvent(new CustomEvent('zu:refresh')); }catch(e){}
  }
  function markNisabRows(){ document.querySelectorAll('#nisabTable .nisab-row[data-year]').forEach(function(r){
    r.classList.toggle('is-active', +r.getAttribute('data-year')===ZU.state.params.nissabYear); }); }
  function buildNisabHistory(){
    var box=byId('nisabTable'); if(!box) return; box.innerHTML='';
    var sel=nissabSelectableYears();
    nissabYears().forEach(function(y){
      var ok=(sel.indexOf(y)>=0), isCustom=(customNissab[y]!=null);
      var row=E('div','nisab-row'+(ok?'':' info')+(isCustom?' custom':''));
      if(ok){ row.setAttribute('role','button'); row.tabIndex=0; row.setAttribute('data-year',y);
        var apply=function(){ applyNissabYear(y); if(ZU.toast) ZU.toast(tr('nisab.applied').replace('{y}',yearLabel(y))); };
        row.addEventListener('click',function(e){ if(e.target.closest('.nisab-rm')) return; apply(); });
        row.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); apply(); } });
      }
      var ys=E('span','nisab-y'); ys.textContent=yearLabel(y);
      var vs=E('span','nisab-v'); vs.textContent=da(histValue(y));
      row.appendChild(ys); row.appendChild(vs);
      if(isCustom){ var rm=E('button','nisab-rm'); rm.type='button'; rm.textContent='✕'; rm.setAttribute('aria-label',tr('full.remove'));
        rm.addEventListener('click',function(e){ e.stopPropagation(); delete customNissab[y]; saveCustom();
          var p=ZU.state.params; if(p.nissabYear===y){ var s2=nissabSelectableYears(); if(s2.length){ p.nissabYear=s2[0]; p.nissab=histValue(s2[0]); } }
          buildNisabHistory(); save(); try{ document.dispatchEvent(new CustomEvent('zu:refresh')); }catch(e){} });
        row.appendChild(rm); }
      box.appendChild(row);
    });
    markNisabRows();
  }
  function openAddNissab(){
    var f=byId('addNissabForm'); if(!f) return; f.hidden=false;
    var maxY=nissabYears()[0]||2026;
    var ny=byId('newNissabYear'); if(ny && !ny.value) ny.value=String(maxY+1);
    var nh=byId('newNissabHijri'); if(nh && !nh.value){ var hg=parseInt(hijri(maxY),10); nh.value=isFinite(hg)?String(hg+1):''; }
    var nv=byId('newNissabVal'); if(nv) nv.focus();
  }
  function addNissab(){
    var y=parseInt(((byId('newNissabYear')||{}).value||'').replace(/[^0-9]/g,''),10);
    var h=((byId('newNissabHijri')||{}).value||'').trim();
    var v=parseNum((byId('newNissabVal')||{}).value);
    if(!isFinite(y) || y<1900 || y>2200 || v<=0){ if(ZU.toast) ZU.toast(tr('nisab.invalid')); return; }
    customNissab[y]={ value:v, hijri:h }; saveCustom();
    buildNisabHistory(); applyNissabYear(y);
    var f=byId('addNissabForm'); if(f) f.hidden=true;
    ['newNissabYear','newNissabHijri','newNissabVal'].forEach(function(id){ var el=byId(id); if(el) el.value=''; });
    if(ZU.toast) ZU.toast(tr('nisab.added').replace('{y}',yearLabel(y)));
  }
  function months(){ return (ZU.state.lang==='ar') ? AR_MONTHS : FR_MONTHS; }
  // Conversion hégirien -> grégorien (calendrier tabulaire, précision ± 1-2 jours)
  var GREG_FR=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  var GREG_AR=["جانفي","فيفري","مارس","أفريل","ماي","جوان","جويلية","أوت","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function hijriToGreg(y,m,d){
    var jd = Math.floor((11*y+3)/30) + 354*y + 30*m - Math.floor((m-1)/2) + d + 1948440 - 385;
    var l = jd + 68569;
    var n = Math.floor((4*l)/146097); l = l - Math.floor((146097*n+3)/4);
    var i = Math.floor((4000*(l+1))/1461001); l = l - Math.floor((1461*i)/4) + 31;
    var j = Math.floor((80*l)/2447); var gd = l - Math.floor((2447*j)/80);
    l = Math.floor(j/11); var gm = j + 2 - 12*l; var gy = 100*(n-49) + i + l;
    return { d:gd, m:gm, y:gy };
  }
  /* Conversion Hawl→grégorien : exposée via ZU.hijriToGreg pour le mode guidé (Bloc 2) */

  /* ---------- Initialisation (infra partagée : vue Nisab + helpers Hawl) ---------- */
  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    // L'année de Nisab retenue doit rester sélectionnable (2 dernières années)
    var p=ZU.state.params, sel=nissabSelectableYears();
    if(sel.indexOf(p.nissabYear)<0){ p.nissabYear=sel[0]; p.nissab=histValue(sel[0]); }
    buildNisabHistory();
    var ab=byId('addNissabBtn'); if(ab) ab.addEventListener('click', openAddNissab);
    var sb=byId('saveNissabBtn'); if(sb) sb.addEventListener('click', addNissab);
    var cb=byId('cancelNissabBtn'); if(cb) cb.addEventListener('click', function(){ var f=byId('addNissabForm'); if(f) f.hidden=true; });
    if(ZU.applyLang) ZU.applyLang(ZU.state.lang);   // applique les libellés statiques fusionnés
    document.addEventListener('zu:lang', function(){ buildNisabHistory(); });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
