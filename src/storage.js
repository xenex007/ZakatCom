/* ============================================================
   Zakat Universelle — SAUVEGARDE / PARTAGE / MODALES (Bloc 8)
   Export/Import JSON, réinitialisation, partage, modale générique.
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.state) return;


  function byId(id){ return document.getElementById(id); }
  function tr(k){ return ZU.t ? ZU.t(k) : k; }
  function E(t,c){ var e=document.createElement(t); if(c) e.className=c; return e; }
  function toast(m){ if(ZU.toast) ZU.toast(m); }
  function ymd(){ var d=new Date(); function z(n){return (n<10?'0':'')+n;} return d.getFullYear()+z(d.getMonth()+1)+z(d.getDate()); }

  /* ---------- Modale générique ---------- */
  var lastFocused=null;
  function focusables(box){ return box ? box.querySelectorAll('button, [href], input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])') : []; }
  function openModal(node){ var ov=byId('modalOverlay'), box=byId('modalBox'); if(!ov||!box) return;
    lastFocused=document.activeElement; box.innerHTML=''; box.appendChild(node); ov.hidden=false;
    var f=focusables(box); if(f.length) try{ f[0].focus(); }catch(e){} }
  function closeModal(){ var ov=byId('modalOverlay'), box=byId('modalBox'); if(ov) ov.hidden=true; if(box) box.innerHTML='';
    if(lastFocused && lastFocused.focus){ try{ lastFocused.focus(); }catch(e){} } lastFocused=null; }
  ZU.openModal=openModal; ZU.closeModal=closeModal;

  function confirmModal(title, text, yesLabel, noLabel, onYes, danger){
    var n=E('div'); var h=E('h3'); h.textContent=title; var p=E('p'); p.textContent=text;
    var act=E('div','modal-actions');
    var no=E('button','btn btn-ghost'); no.type='button'; no.textContent=noLabel; no.addEventListener('click', closeModal);
    var yes=E('button','btn '+(danger?'btn-danger':'btn-primary')); yes.type='button'; yes.textContent=yesLabel;
    yes.addEventListener('click', function(){ closeModal(); onYes(); });
    act.appendChild(no); act.appendChild(yes);
    n.appendChild(h); n.appendChild(p); n.appendChild(act); return n;
  }

  /* ---------- Bouton ⓘ information (langage simple) ---------- */
  function infoBtn(titleKey, textKey){
    var b=E('button','info-btn'); b.type='button'; b.textContent='ⓘ'; b.setAttribute('aria-label', tr('info.aria'));
    b.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation();
      var n=E('div'); var h=E('h3'); h.textContent=tr(titleKey); n.appendChild(h);
      tr(textKey).split('\n').forEach(function(line){ if(line.trim()){ var p=E('p'); p.textContent=line; n.appendChild(p); } });
      var act=E('div','modal-actions'); var ok=E('button','btn btn-primary'); ok.type='button'; ok.textContent=tr('info.ok');
      ok.addEventListener('click', closeModal); act.appendChild(ok); n.appendChild(act);
      openModal(n);
    });
    return b;
  }
  // Place un ⓘ à côté d'un libellé sans casser la traduction (data-i18n reste intact)
  function attachInfo(selectorOrEl, titleKey, textKey){
    var el=(typeof selectorOrEl==='string') ? document.querySelector(selectorOrEl) : selectorOrEl;
    if(!el || !el.parentNode) return;
    if(el.parentNode.classList && el.parentNode.classList.contains('with-info')) return; // déjà fait
    var wrap=E('span','with-info'); el.parentNode.insertBefore(wrap, el); wrap.appendChild(el); wrap.appendChild(infoBtn(titleKey,textKey));
  }
  ZU.infoBtn=infoBtn; ZU.attachInfo=attachInfo;

  /* ---------- Export JSON ---------- */
  function exportJSON(){
    var custom={}; try{ custom=JSON.parse(localStorage.getItem('zu_nissab_custom')||'{}'); }catch(e){}
    var data={ app:'zakat-universelle', version:'1.0', exported:new Date().toISOString(),
      lang:ZU.state.lang, theme:ZU.state.theme, domains:ZU.state.domains,
      params:ZU.state.params, tijara:ZU.state.tijara, anam:ZU.state.anam, zuru:ZU.state.zuru, customNissab:custom };
    try{
      var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
      var url=URL.createObjectURL(blob); var a=document.createElement('a');
      a.href=url; a.download='zakat-universelle-'+ymd()+'.json'; document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 120);
      toast(tr('io.exported'));
    }catch(e){ toast(tr('io.importError')); }
  }

  /* ---------- Import JSON ---------- */
  function importJSON(file){
    var rd=new FileReader();
    rd.onload=function(){
      try{
        var d=JSON.parse(rd.result);
        if(!d || typeof d!=='object') throw 0;
        function put(k,v){ if(v!=null && typeof v==='object') localStorage.setItem(k, JSON.stringify(v)); }
        put('zu_params', d.params); put('zu_tijara', d.tijara); put('zu_anam', d.anam);
        put('zu_zuru', d.zuru); put('zu_domains', d.domains); put('zu_nissab_custom', d.customNissab);
        if(d.lang==='fr'||d.lang==='ar') localStorage.setItem('zu_lang', d.lang);
        if(d.theme==='light'||d.theme==='dark') localStorage.setItem('zu_theme', d.theme);
        location.reload();
      }catch(e){ toast(tr('io.importError')); }
    };
    rd.onerror=function(){ toast(tr('io.importError')); };
    rd.readAsText(file);
  }
  function pickFile(){
    var inp=document.createElement('input'); inp.type='file'; inp.accept='application/json,.json';
    inp.addEventListener('change', function(){ if(inp.files && inp.files[0]) importJSON(inp.files[0]); });
    inp.click();
  }

  /* ---------- Partage ---------- */
  function share(){
    var payload={ title:(ZU.t?ZU.t('app.title'):'Zakat Universelle'), text:tr('share.text') };
    if(navigator.share){ navigator.share(payload).catch(function(){}); }
    else if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(payload.text).then(function(){ toast(tr('share.copied')); }, function(){ toast(payload.text); });
    } else { toast(payload.text); }
  }

  /* ---------- Réinitialisation ---------- */
  function reset(){
    openModal(confirmModal(tr('reset.title'), tr('reset.text'), tr('reset.yes'), tr('reset.no'), function(){
      try{ var ks=[]; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k && k.indexOf('zu_')===0) ks.push(k); }
        ks.forEach(function(k){ localStorage.removeItem(k); }); }catch(e){}
      location.reload();
    }, true));
  }

  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    if(ZU.applyLang) ZU.applyLang(ZU.state.lang);
    // Les ⓘ « langage simple » sont désormais posés par le mode guidé (Bloc 6, infoMap).
    var ov=byId('modalOverlay');
    if(ov) ov.addEventListener('click', function(e){ if(e.target===ov) closeModal(); });
    document.addEventListener('keydown', function(e){
      var ov=byId('modalOverlay'); if(!ov || ov.hidden) return;
      if(e.key==='Escape'){ closeModal(); return; }
      if(e.key==='Tab'){
        var f=focusables(byId('modalBox')); if(!f.length) return;
        var first=f[0], last=f[f.length-1];
        if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
    });
    document.addEventListener('zu:action', function(e){
      var a=e.detail;
      if(a==='save') exportJSON();
      else if(a==='import') pickFile();
      else if(a==='share') share();
      else if(a==='reset') reset();
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
