/* ============================================================
   Zakat Universelle — GUIDE JURIDIQUE + ACCUEIL (Bloc 9)
   Contenu bilingue sourcé (Ahl as-Sunna) ; modale Sadaqa Jariya.
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.state) return;


  var SECTIONS=['s1','s2','s3','s4','s5','s6','s7','s8','s9'];
  function byId(id){ return document.getElementById(id); }
  function tr(k){ return ZU.t ? ZU.t(k) : k; }
  function E(t,c){ var e=document.createElement(t); if(c) e.className=c; return e; }

  function buildGuide(){
    var box=byId('guideAcc'); if(!box) return; box.innerHTML='';
    SECTIONS.forEach(function(s,idx){
      var item=E('div','acc-item'+(idx===0?' open':''));
      var head=E('button','acc-head'); head.type='button'; head.setAttribute('aria-expanded', idx===0?'true':'false');
      var ttl=E('span'); ttl.textContent=tr('g9.'+s+'.t');
      var caret=E('span','acc-caret'); caret.textContent=idx===0?'−':'+';
      head.appendChild(ttl); head.appendChild(caret);
      var body=E('div','acc-body'); body.hidden=(idx!==0);
      tr('g9.'+s+'.b').split('\n').forEach(function(para){ if(para.trim()){ var p=E('p'); p.textContent=para; body.appendChild(p); } });
      head.addEventListener('click',function(){
        var willOpen=body.hidden; body.hidden=!willOpen; item.classList.toggle('open',willOpen);
        head.setAttribute('aria-expanded',willOpen?'true':'false'); caret.textContent=willOpen?'−':'+';
      });
      item.appendChild(head); item.appendChild(body); box.appendChild(item);
    });
  }

  function welcomeNode(){
    var n=E('div','welcome-modal');
    var h=E('h3'); h.textContent=tr('w.title'); n.appendChild(h);
    var bis=E('p','w-bismillah'); bis.textContent=tr('w.bismillah'); n.appendChild(bis);
    ['w.p1','w.p2','w.p3'].forEach(function(k){ var p=E('p'); p.textContent=tr(k); n.appendChild(p); });
    if(ZU.prepBox){ n.appendChild(ZU.prepBox()); }
    else { var prep=E('p','note-box'); prep.style.textAlign='start'; prep.style.marginTop='10px'; prep.textContent=tr('w.prep'); n.appendChild(prep); }
    var jar=E('p','w-jariya'); jar.textContent=tr('w.jariya'); n.appendChild(jar);
    var chkL=E('label','chk'); chkL.style.marginTop='10px'; var chk=E('input'); chk.type='checkbox';
    var sp=E('span'); sp.textContent=tr('w.dont'); chkL.appendChild(chk); chkL.appendChild(sp);
    chk.addEventListener('change',function(){ try{ localStorage.setItem('zu_welcome_seen', chk.checked?'1':''); }catch(e){} });
    n.appendChild(chkL);
    var act=E('div','modal-actions');
    var g=E('button','btn btn-ghost'); g.type='button'; g.textContent=tr('w.guide');
    g.addEventListener('click',function(){ if(ZU.closeModal) ZU.closeModal(); if(ZU.navTo) ZU.navTo('guide'); });
    var s=E('button','btn btn-primary'); s.type='button'; s.textContent=tr('w.start');
    s.addEventListener('click',function(){ if(ZU.closeModal) ZU.closeModal(); });
    act.appendChild(g); act.appendChild(s); n.appendChild(act); return n;
  }
  function openWelcome(){ if(ZU.openModal) ZU.openModal(welcomeNode()); }

  /* ---------- Sélecteur de langue (tout premier écran, 1re visite) ----------
     Titre/sous-titre volontairement TRILINGUES : ils doivent être compris
     AVANT tout choix de langue. Chaque choix enchaîne sur l'accueil traduit. */
  var LANGS = [['fr','Français','🇫🇷'],['ar','العربية','🇸🇦'],['en','English','🇬🇧']];
  function langPickerNode(){
    var n=E('div','lang-picker');
    var h=E('h3','lang-picker-title'); h.textContent='اللغة · Language · Langue'; n.appendChild(h);
    var sub=E('p','lang-picker-sub'); sub.textContent='اختر لغتك · Choose your language · Choisissez votre langue'; n.appendChild(sub);
    var group=E('div','lang-picker-group');
    LANGS.forEach(function(l){
      var b=E('button','lang-pick-btn'); b.type='button'; b.setAttribute('lang',l[0]);
      var fl=E('span','lang-pick-flag'); fl.textContent=l[2];
      var nm=E('span','lang-pick-name'); nm.textContent=l[1];
      b.appendChild(fl); b.appendChild(nm);
      b.addEventListener('click', function(){ chooseLang(l[0]); });
      group.appendChild(b);
    });
    n.appendChild(group);
    return n;
  }
  function chooseLang(code){
    if(ZU.applyLang) ZU.applyLang(code);
    try{ localStorage.setItem('zu_lang_chosen','1'); }catch(e){}
    var seen=null; try{ seen=localStorage.getItem('zu_welcome_seen'); }catch(e){}
    if(ZU.closeModal) ZU.closeModal();
    if(!seen) setTimeout(openWelcome, 180);   // enchaîne sur l'accueil traduit
  }
  function openLangPicker(){ if(ZU.openModal) ZU.openModal(langPickerNode()); }

  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    if(ZU.applyLang) ZU.applyLang(ZU.state.lang);
    buildGuide();
    document.addEventListener('zu:view', function(e){ if(e.detail==='guide') buildGuide(); });
    document.addEventListener('zu:lang', function(){
      buildGuide();
      /* Retraduit la modale d'accueil si elle est ouverte (sinon elle resterait
         dans la langue de son rendu initial). */
      var ov=byId('modalOverlay');
      if(ov && !ov.hidden && ov.querySelector('.welcome-modal')) openWelcome();
    });
    document.addEventListener('zu:action', function(e){ if(e.detail==='help') openWelcome(); });

    /* Séquence 1re visite : 1) choix de langue → 2) accueil traduit → 3) appli. */
    var langChosen=null, seen=null;
    try{ langChosen=localStorage.getItem('zu_lang_chosen'); seen=localStorage.getItem('zu_welcome_seen'); }catch(e){}
    if(!langChosen){
      if(seen){
        /* Utilisateur antérieur à cette fonctionnalité : on garde sa langue,
           on ne réaffiche ni le sélecteur ni l'accueil. */
        try{ localStorage.setItem('zu_lang_chosen','1'); }catch(e){}
      } else {
        setTimeout(openLangPicker, 350);
      }
    } else if(!seen){
      setTimeout(openWelcome, 350);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
