/* ============================================================
   Zakat Universelle — RÉSULTATS CONSOLIDÉS + PDF (Bloc 7)
   Lit les 3 domaines depuis ZU.state via ZU.engine.
   Affiche TOUJOURS la règle qui a servi de base au calcul.
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.engine || !ZU.state) return;


  function byId(id){ return document.getElementById(id); }
  function tr(k){ return ZU.t ? ZU.t(k) : k; }
  function E(t,c){ var e=document.createElement(t); if(c) e.className=c; return e; }
  function money(n){ return ZU.ui ? ZU.ui.money(n) : String(Math.round(n||0)); }
  function cur(){ return (ZU.state.params && ZU.state.params.currency) || 'DA'; }
  function da(n){ return money(n)+' '+cur(); }
  function pos(n){ return ZU.engine.pos(n); }

  function card(title){ var c=E('div','result-card'); var h=E('h3'); h.textContent=title; c.appendChild(h); return c; }
  function rrow(label, value, big){ var r=E('div','r-row'+(big?' big':'')); var s=E('span'); s.textContent=label; var v=E('strong'); v.textContent=value; r.appendChild(s); r.appendChild(v); return r; }
  function rnote(txt){ var p=E('p','r-note'); p.textContent=txt; return p; }
  function rrule(txt){ var p=E('p','r-rule'); p.textContent=tr('res.rule')+txt; return p; }
  function rriba(txt){ var p=E('p','r-riba'); p.textContent=txt; return p; }

  /* Règle appliquée + badge de force (Volet2 §7.1) : lit RULES.badges[key]. */
  function rruleB(txt, ruleKey){
    var p=E('p','r-rule');
    var lvl=ZU.RULES.badges[ruleKey];
    if(lvl){ var b=E('span','rule-badge rule-badge-'+lvl); b.textContent=tr('badge.'+lvl); p.appendChild(b); }
    var sp=E('span'); sp.textContent=tr('res.rule')+txt; p.appendChild(sp);
    return p;
  }
  function ihtiyatNote(){ var p=E('p','r-ihtiyat'); p.textContent=tr('res.ihtiyat.applied'); return p; }

  /* Valeur zakatable des actions/parts (via le moteur, pur). */
  function sharesResult(){
    var sh=(ZU.state.tijara&&ZU.state.tijara.shares)||{has:false};
    return ZU.engine.shares({ has:sh.has, intent:sh.intent, method:sh.method,
      marketValue:sh.marketValue, zakatableAssets:sh.zakatableAssets,
      dividends:sh.dividends, companyPaysZakat:sh.companyPaysZakat });
  }

  function hasTijaraData(){ var t=ZU.state.tijara;
    return (t.stocks||[]).some(function(x){return pos(x&&x.value)>0;})
      || pos(t.production.rawMaterials)+pos(t.production.workInProgress)+pos(t.production.finishedGoods)>0
      || pos(t.cash.cashRegister)+pos(t.cash.bankAccount)+pos(t.cash.checks)>0
      || (t.receivables||[]).some(function(r){return pos(r.amount)>0;})
      || (t.debts||[]).some(function(d){return pos(d.amount)>0;})
      || pos(t.annualRentals)>0
      || propertyForSaleTotal()>0
      || pos(t.ribaIncome)>0; }
  function hasAnamData(){ var a=ZU.state.anam;
    return pos(a.camels)>0||pos(a.cattle)>0||pos(a.sheepGoats)>0
      || anamTradeValue()>0; }
  function hasZuruData(){ var z=ZU.state.zuru;
    return (z.crops||[]).some(function(c){return pos(c.quantityKg)>0;}) || perishRevenue()>0; }

  function propertyForSaleTotal(){
    var re=(ZU.state.tijara&&ZU.state.tijara.realEstateSale)||{};
    return pos(re.land)+pos(re.finished)+pos(re.wip);
  }
  function anamTradeValue(){
    var a=ZU.state.anam||{};
    if(a.mode==='trade') return pos(a.tradeValue);
    if(a.mode==='industrial') return pos(a.industrialAnimals)+pos(a.industrialProducts);
    return 0;
  }
  function perishRevenue(){
    var z=ZU.state.zuru||{};
    return (z.produceType==='perishable' && z.school==='jumhur') ? pos(z.perishableRevenue) : 0;
  }

  function addSpecies(c, label, count, arr, nisab){
    count=Math.floor(pos(count));
    var txt; if(count<=0) txt='—';
    else if(!arr||!arr.length) txt=tr('anam.belowNisab').replace('{n}',nisab);
    else txt=arr.map(function(x){ return x.count+' × '+tr('animal.'+x.type); }).join(' + ');
    c.appendChild(rrow(label+' ('+count+')', txt));
  }

  function irrigLabel(mode){
    if(mode==='machine') return tr('res.irrig.machine');
    if(mode==='mixed') return tr('res.irrig.mixed');
    return tr('res.irrig.rain');
  }

  /* Panneau repliable « Comparer les méthodes » (Volet2 §7.2). */
  function collapsible(btnLabel, rows){
    var box=E('div','r-compare');
    var btn=E('button','r-compare-btn'); btn.type='button'; btn.textContent='⚖ '+btnLabel;
    var panel=E('div','r-compare-panel'); panel.hidden=true;
    rows.forEach(function(r){ var line=E('div','r-row'+(r.active?' big':'')); var a=E('span'); a.textContent=r.label; var b=E('strong'); b.textContent=r.value; line.appendChild(a); line.appendChild(b); panel.appendChild(line); });
    btn.addEventListener('click', function(){ panel.hidden=!panel.hidden; });
    box.appendChild(btn); box.appendChild(panel); return box;
  }
  /* Compare les 3 méthodes de dettes A/B/C sur l'assiette commerce courante. */
  function compareDebts(s, p){
    var shRes=sharesResult();
    var sharePct=(s.tijara.soleOwner===false && pos(s.tijara.sharePercent)>0)?pos(s.tijara.sharePercent):100;
    function due(m){ return ZU.engine.tijara({ debtMethod:m, nissab:pos(p.nissab),
      stocks:s.tijara.stocks, production:s.tijara.production, cash:s.tijara.cash,
      receivables:s.tijara.receivables, debts:s.tijara.debts,
      tradeValue:anamTradeValue(), propertyForSale:propertyForSaleTotal(), perishableRevenue:perishRevenue(),
      annualRentals:pos(s.tijara.annualRentals), damagedStock:pos(s.tijara.deadstock?s.tijara.deadstock.damaged:0),
      sharesValue:shRes.base, sharePercent:sharePct }).zakatDue; }
    var active=(s.tijara.debtMethod==='A'||s.tijara.debtMethod==='C')?s.tijara.debtMethod:'B';
    return collapsible(tr('res.compare.debts'), [
      { label:tr('res.compare.a'), value:da(due('A')), active:active==='A' },
      { label:tr('res.compare.b'), value:da(due('B')), active:active==='B' },
      { label:tr('res.compare.c'), value:da(due('C')), active:active==='C' }
    ]);
  }
  /* Compare jumhûr (avec Nisab) vs hanafî (sans Nisab) en kg. */
  function compareZuru(z){
    function totKg(school){ return ZU.engine.zuru({ school:school, nisabKg:z.nisabKg, crops:z.crops }).totalDueKg; }
    return collapsible(tr('res.compare.zuru'), [
      { label:tr('res.compare.jumhur'), value:money(totKg('jumhur'))+' '+tr('zuru.kg'), active:z.school!=='hanafi' },
      { label:tr('res.compare.hanafi'), value:money(totKg('hanafi'))+' '+tr('zuru.kg'), active:z.school==='hanafi' }
    ]);
  }

  function buildResults(){
    var wrap=byId('resultWrap'); if(!wrap) return; wrap.innerHTML='';
    var s=ZU.state, p=s.params;

    var tradeVal=anamTradeValue();
    var propVal=propertyForSaleTotal();
    var perishVal=perishRevenue();
    var damagedVal=pos(s.tijara.deadstock ? s.tijara.deadstock.damaged : 0);

    var showT=s.domains.tijara||hasTijaraData()||tradeVal>0||perishVal>0;
    var showA=s.domains.anam||hasAnamData();
    var showZ=s.domains.zuru||hasZuruData();

    var head=E('div','result-head'); var h2=E('h2'); h2.textContent=tr('res.title'); head.appendChild(h2);
    if(showT){ var sub=E('p','res-sub'); sub.textContent=tr('res.nisab')+' '+da(pos(p.nissab))+' · '+(ZU.yearLabel?ZU.yearLabel(p.nissabYear):p.nissabYear); head.appendChild(sub); }
    wrap.appendChild(head);

    if(!showT && !showA && !showZ){ var em=E('p','result-empty'); em.textContent=tr('res.empty'); wrap.appendChild(em); return; }

    var cash=0;
    /* Équivalent numéraire des récoltes (si l'utilisateur a saisi un prix/kg,
       il compte dans le total en numéraire — PRD §9.4) */
    var zuruDueKg=0, totalEl=null;
    function zuruEst(){ var pk=pos((ZU.state.zuru||{}).pricePerKg); return (zuruDueKg>0&&pk>0)?zuruDueKg*pk:0; }
    function updateTotal(){ if(totalEl) totalEl.textContent=da(cash+zuruEst()); }
    if(showT){
      var shRes=sharesResult();
      var sharePct=(s.tijara.soleOwner===false && pos(s.tijara.sharePercent)>0) ? pos(s.tijara.sharePercent) : 100;
      var rt=ZU.engine.tijara({ debtMethod:s.tijara.debtMethod, nissab:pos(p.nissab),
        stocks:s.tijara.stocks, production:s.tijara.production, cash:s.tijara.cash,
        receivables:s.tijara.receivables, debts:s.tijara.debts,
        tradeValue:tradeVal, propertyForSale:propVal, perishableRevenue:perishVal,
        annualRentals:pos(s.tijara.annualRentals), damagedStock:damagedVal,
        sharesValue:shRes.base, sharePercent:sharePct });
      cash+=rt.zakatDue;
      var c=card(tr('res.tijara'));

      /* Détail de l'assiette */
      if(rt.stocks>0)            c.appendChild(rrow(tr('res.line.stocks'), da(rt.stocks)));
      if(rt.production>0)        c.appendChild(rrow(tr('res.line.production'), da(rt.production)));
      if(rt.cash>0)              c.appendChild(rrow(tr('res.line.cash'), da(rt.cash)));
      if(rt.receivablesCertain>0)c.appendChild(rrow(tr('res.line.recv'), da(rt.receivablesCertain)));
      if(rt.tradeValue>0)        c.appendChild(rrow(tr('res.line.trade'), da(rt.tradeValue)));
      if(rt.propertyForSale>0)   c.appendChild(rrow(tr('res.line.immo'), da(rt.propertyForSale)));
      if(rt.annualRentals>0)     c.appendChild(rrow(tr('res.line.rentals'), da(rt.annualRentals)));
      if(rt.perishableRevenue>0) c.appendChild(rrow(tr('res.line.perish'), da(rt.perishableRevenue)));
      if(rt.damagedStock>0)      c.appendChild(rrow(tr('res.line.damaged'), da(rt.damagedStock)));
      if(rt.sharesValue>0)       c.appendChild(rrow(tr('res.line.shares'), da(rt.sharesValue)));
      if(shRes.excluded)         c.appendChild(rnote(tr('res.shares.excluded')));

      c.appendChild(rrow(tr('sum.assets'), da(rt.totalAssets)));
      c.appendChild(rrow(tr('sum.debts'), da(rt.totalAssets-(rt.base*100/rt.sharePercent))));
      if(rt.sharePercent<100) c.appendChild(rrow(tr('res.line.share'), rt.sharePercent+' %'));
      c.appendChild(rrow(tr('sum.base'), da(rt.base)));
      c.appendChild(rrow(tr('sum.due'), da(rt.zakatDue), true));
      if(!rt.nissabReached) c.appendChild(rnote(tr('sum.notReached')));

      /* Règle appliquée + badge de force */
      c.appendChild(rruleB(tr('res.rule.tijara'),'tijara.rate'));
      if((s.tijara.debts||[]).length){
        var dm=(rt.method==='A')?'res.rule.debt.A':(rt.method==='C')?'res.rule.debt.C':'res.rule.debt.B';
        c.appendChild(rnote(tr(dm)));
        if(s.tijara.debtIhtiyat) c.appendChild(ihtiyatNote());
        c.appendChild(compareDebts(s, p));   /* bouton « comparer A/B/C » */
      }
      /* Précaution sur créances « je ne sais pas » */
      if((s.tijara.receivables||[]).some(function(r){return r&&r.status==='unknown';})) c.appendChild(ihtiyatNote());
      if(shRes.ihtiyat) c.appendChild(ihtiyatNote());

      /* Riba : exclu, à purifier */
      var riba=pos(s.tijara.ribaIncome);
      if(riba>0) c.appendChild(rriba(tr('res.riba').replace('{x}', da(riba))));

      wrap.appendChild(c);
    }
    if(showA){
      var c2=card(tr('res.anam'));
      if(s.anam.mode==='trade' || s.anam.mode==='industrial'){
        c2.appendChild(rrow(s.anam.mode==='industrial'?tr('anam.industrial.inResult'):tr('anam.trade.inResult'), da(tradeVal)));
        c2.appendChild(rrule(tr('res.rule.anam.trade')));
      }
      else { var ra=ZU.engine.anam(s.anam);
        if(!ra.applicable){ c2.appendChild(rnote(s.anam.grazingPercent<ZU.RULES.anam.saimaMinGrazingPercent?tr('anam.stop.graze'):tr('anam.stop.hawl'))); }
        else { addSpecies(c2, tr('anam.camels'), s.anam.camels, ra.camels, 5);
               addSpecies(c2, tr('anam.cattle'), s.anam.cattle, ra.cattle, 30);
               addSpecies(c2, tr('anam.sheep'), s.anam.sheepGoats, ra.sheepGoats, 40); }
        c2.appendChild(rrule(tr('res.rule.anam')));
      }
      wrap.appendChild(c2);
    }
    if(showZ){
      var c3=card(tr('res.zuru'));
      var z=ZU.state.zuru;
      if(perishVal>0 && !(z.crops||[]).some(function(cr){return pos(cr.quantityKg)>0;})){
        /* Cas 100 % périssable (jumhûr) : tout est déjà dans le canal financier */
        c3.appendChild(rrow(tr('res.line.perish'), da(perishVal)));
        c3.appendChild(rnote(tr('zuru.perishableNote')));
      } else {
        var rz=ZU.engine.zuru({ school:z.school, nisabKg:z.nisabKg, crops:z.crops });
        zuruDueKg=rz.totalDueKg;
        rz.perCrop.forEach(function(cp){ if(pos(cp.kg)>0){
          var val = cp.nisabReached ? (money(cp.dueKg)+' '+tr('zuru.kg'))
                  : (cp.byWeight ? tr('zuru.below') : tr('zuru.perishableShort'));
          c3.appendChild(rrow((cp.name||tr('zuru.crops.title'))+' ('+money(cp.kg)+' '+tr('zuru.kg')+' · '+irrigLabel(cp.irrigation)+')', val));
        }});
        c3.appendChild(rrow(tr('zuru.total'), rz.totalDueKg>0?(money(rz.totalDueKg)+' '+tr('zuru.kg')):'—', true));

        /* Estimation en numéraire : prix par kg saisi par l'utilisateur */
        if(rz.totalDueKg>0){
          var fld=E('div','r-pricekg');
          var lab=E('label'); lab.textContent=tr('res.zuru.pricekg');
          var inp=E('input','in-money'); inp.type='text'; inp.inputMode='decimal'; inp.placeholder='0';
          if(pos(z.pricePerKg)>0) inp.value=String(z.pricePerKg);
          var out=E('div','r-cash-est');
          function refreshEst(){
            var pk=pos(parseFloat(String(inp.value).replace(',','.')));
            z.pricePerKg=pk;
            if(pk>0){ out.textContent=tr('res.zuru.cash')+' : '+da(rz.totalDueKg*pk); out.hidden=false; }
            else { out.hidden=true; }
            updateTotal();
          }
          inp.addEventListener('input', refreshEst);
          inp.addEventListener('blur', function(){ if(ZU.saveData) ZU.saveData(); });
          fld.appendChild(lab); fld.appendChild(inp);
          c3.appendChild(fld); c3.appendChild(out);
          refreshEst();
        }
      }
      c3.appendChild(rruleB(z.school==='hanafi'?tr('res.rule.zuru.hanafi'):tr('res.rule.zuru'), z.school==='hanafi'?'zuru.hanafi':'zuru.nisab'));
      if(z.produceIhtiyat) c3.appendChild(ihtiyatNote());
      if((z.crops||[]).some(function(cr){return pos(cr.quantityKg)>0;})) c3.appendChild(compareZuru(z));
      wrap.appendChild(c3);
    }

    /* --- RIKÂZ (trésor) : carte séparée, hors réservoirs (Volet2 §4) --- */
    var rk=ZU.state.rikaz;
    if(s.domains.rikaz && rk && rk.mode==='found' && pos(rk.value)>0){
      var rr=ZU.engine.rikaz({ value:rk.value });
      cash+=rr.due;
      var cr=card(tr('res.rikaz'));
      cr.appendChild(rrow(tr('res.rikaz.value'), da(rr.value)));
      cr.appendChild(rrow(tr('res.rikaz.rate'), Math.round(rr.rate*100)+' %'));
      cr.appendChild(rrow(tr('sum.due'), da(rr.due), true));
      cr.appendChild(rruleB(tr('res.rule.rikaz'),'rikaz.rate'));
      wrap.appendChild(cr);
    }

    /* --- ZAKAT EN RETARD : carte séparée, cascade (Volet2 §5) --- */
    var arr=ZU.state.arrears;
    if(arr && arr.has && (arr.years||[]).some(function(y){return pos(y.base)>0;})){
      var hist=ZU.RULES.nisabHistory.values;
      var currentNissab=pos(p.nissab);
      var ra=ZU.engine.arrears({ years:arr.years,
        nisabFor:function(y){ return hist[y]!=null ? hist[y] : currentNissab; } });
      cash+=ra.totalDue;
      var ca=card(tr('res.arrears'));
      ra.perYear.forEach(function(row){
        var lbl=(ZU.RULES.nisabHistory.hijri[row.year] ? (row.year+' / '+ZU.RULES.nisabHistory.hijri[row.year]) : String(row.year));
        var val=row.skipped ? tr('res.arrears.below') : da(row.due);
        ca.appendChild(rrow(lbl+' ('+da(row.base)+')', val));
      });
      ca.appendChild(rrow(tr('res.arrears.total'), da(ra.totalDue), true));
      ca.appendChild(rruleB(tr('res.rule.arrears'),'arrears'));
      ca.appendChild(rnote(tr('res.arrears.note')));
      wrap.appendChild(ca);
    }

    var tot=E('div','result-total'); var ts=E('span'); ts.textContent=tr('res.totalCash');
    var tv=E('strong'); tv.textContent=da(cash+zuruEst()); totalEl=tv; tot.appendChild(ts); tot.appendChild(tv); wrap.appendChild(tot);

    wrap.appendChild(rnote(tr('res.recipients')));

    var actions=E('div','result-actions');
    var pdf=E('button','btn btn-primary'); pdf.type='button'; pdf.textContent=tr('res.pdf'); pdf.addEventListener('click', buildPrint);
    actions.appendChild(pdf); wrap.appendChild(actions);
  }

  function buildPrint(){
    var pa=byId('printArea'); if(!pa) return;
    buildResults();
    pa.innerHTML='';
    var head=E('div','print-head'); var h1=E('h1'); h1.textContent=tr('app.title');
    var dt=E('p'); dt.textContent=tr('res.date')+' '+new Date().toLocaleDateString(ZU.state.lang==='ar'?'ar-DZ':'fr-FR');
    head.appendChild(h1); head.appendChild(dt); pa.appendChild(head);
    var clone=byId('resultWrap').cloneNode(true);
    clone.querySelectorAll('.result-actions').forEach(function(n){ n.parentNode.removeChild(n); });
    pa.appendChild(clone);
    var foot=E('p','print-foot'); foot.textContent=tr('res.printFoot'); pa.appendChild(foot);
    window.print();
  }

  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    buildResults();
    document.addEventListener('zu:view', function(e){ if(e.detail==='results') buildResults(); });
    document.addEventListener('zu:refresh', buildResults);
    document.addEventListener('zu:lang', function(){ var rv=document.querySelector('[data-view-section="results"]'); if(rv && !rv.hidden) buildResults(); });
    document.addEventListener('zu:action', function(e){ if(e.detail==='pdf') buildPrint(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
