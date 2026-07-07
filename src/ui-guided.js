/* ============================================================
   Zakat Universelle -- CALCUL ASSISTE (Mode Questionnaire)
   Questions progressives, bifurcation par profil d'activite,
   reponses Oui -> champs inline (pas de question repetee),
   conversions Hijri/Gregorian, FR/AR/EN.
   Regles : PRD §4-§9 + Guide de Logique Metier (matrice).
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.engine || !ZU.state) return;

  var currentStep = "intro";
  var steps = [];

  /* ==================== i18n complements (locaux au wizard) ==================== */

  /* ==================== UTILITAIRES ==================== */

  function byId(id){ return document.getElementById(id); }
  function tr(k){ return ZU.t ? ZU.t(k) : k; }
  function E(t,c){ var e = document.createElement(t); if(c) e.className = c; return e; }
  function st(){ return ZU.state; }
  function num(x){ var n = (typeof x === "number") ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(n) ? n : 0; }
  function pos(x){ return Math.max(0, num(x)); }
  function money(n){ try{ return new Intl.NumberFormat("fr-FR").format(Math.round(n || 0)); }catch(e){ return String(Math.round(n || 0)); } }
  function save(){ if(ZU.saveData) ZU.saveData(); }
  function cur(){ return st().params.currency || "DA"; }

  /* Check-list « À savoir avant de commencer » — réutilisée par l'accueil
     (modale) et par l'intro du questionnaire. Autonome (pas de dépendance
     de module) pour être appelable depuis guide.js. */
  ZU.prepBox = function(){
    var box = E("div", "prep-box");
    var t = E("h3", "prep-title"); t.textContent = tr("prep.title"); box.appendChild(t);
    var lead = E("p", "prep-lead"); lead.textContent = tr("prep.lead"); box.appendChild(lead);
    var ul = E("ul", "prep-list");
    ["prep.i.stock","prep.i.bank","prep.i.recv","prep.i.debt","prep.i.fin"].forEach(function(k){
      var li = document.createElement("li"); li.textContent = tr(k); ul.appendChild(li);
    });
    box.appendChild(ul);
    var foot = E("p", "prep-foot"); foot.textContent = tr("prep.foot"); box.appendChild(foot);
    return box;
  };

  /* ==================== SHARED UI HELPERS ==================== */

  /** Yes / No inline gateway. Stores answer in gw[key].
   *  detailRenderer (optional) is rendered below when answer is YES,
   *  so the user's fields appear on the SAME screen (no repeated question). */
  function yesNoGateway(body, questionKey, key, detailRenderer, noteKey){
    var h = E("h2");
    h.textContent = tr(questionKey);
    body.appendChild(h);

    if(noteKey){ infoBox(body, tr(noteKey)); }

    var wrap = E("div", "yn-group");
    var curV = gw[key];

    var btnY = E("button", "yn-btn" + (curV === true ? " is-active" : ""));
    btnY.type = "button";
    btnY.textContent = tr("assisted.yes");
    btnY.addEventListener("click", function(){
      gw[key] = true; save(); renderStep();
    });

    var btnN = E("button", "yn-btn" + (curV === false ? " is-active" : ""));
    btnN.type = "button";
    btnN.textContent = tr("assisted.no");
    btnN.addEventListener("click", function(){
      gw[key] = false; save(); renderStep();
    });

    wrap.appendChild(btnY);
    wrap.appendChild(btnN);
    body.appendChild(wrap);

    if(curV === true && detailRenderer){
      var detail = E("div", "g-inline-detail");
      detailRenderer(detail);
      body.appendChild(detail);
    }
  }

  /** Number input field (text + inputMode decimal for iOS). Returns wrapper div. */
  function numField(labelKey, getter, setter, onAfter){
    var wrap = E("div", "g-field");
    var lab = E("label");
    lab.textContent = tr(labelKey);
    wrap.appendChild(lab);

    var inp = E("input", "in-money");
    inp.type = "text";
    inp.inputMode = "decimal";
    inp.placeholder = "0";
    var v = getter();
    inp.value = v ? money(v) : "";
    inp.addEventListener("focus", function(){
      var raw = getter();
      inp.value = raw ? String(raw) : "";
    });
    inp.addEventListener("input", function(){
      var n = parseFloat(inp.value.replace(/[^0-9.,-]/g, "").replace(",", "."));
      if(isFinite(n) && n >= 0) setter(n);
      else if(inp.value === "") setter(0);
      if(onAfter) onAfter();
    });
    inp.addEventListener("blur", function(){
      var val = getter();
      inp.value = val ? money(val) : "";
      save();
    });
    wrap.appendChild(inp);
    wrap._input = inp;
    return wrap;
  }

  /** Renders an add/remove list block. titleKey may be null (inline usage). */
  function listBlock(body, titleKey, items, factory, newItem){
    if(titleKey){
      var title = E("h3");
      title.textContent = tr(titleKey);
      body.appendChild(title);
    }

    var list = E("div", "g-list");
    items.forEach(function(item, idx){
      var card = E("div", "g-list-card");
      factory(card, item, idx);

      var del = E("button", "btn btn-sm btn-danger");
      del.type = "button";
      del.textContent = "✕";
      del.setAttribute("aria-label", tr("full.remove"));
      del.addEventListener("click", function(){
        items.splice(idx, 1);
        save();
        renderStep();
      });
      card.appendChild(del);
      list.appendChild(card);
    });
    body.appendChild(list);

    var add = E("button", "btn btn-primary");
    add.type = "button";
    add.textContent = tr("full.add");
    add.addEventListener("click", function(){
      items.push(newItem());
      save();
      renderStep();
    });
    body.appendChild(add);
  }

  /** Creates a <select> element from an options array [{value, label}] */
  function selectEl(options, current, onChange){
    var sel = E("select", "in-select");
    options.forEach(function(opt){
      var o = E("option");
      o.value = opt.value;
      o.textContent = opt.label;
      o.selected = (String(opt.value) === String(current));
      sel.appendChild(o);
    });
    sel.addEventListener("change", function(){ onChange(sel.value); });
    return sel;
  }

  /** Radio group rendered as selectable cards. options: [{value,label,hint?,badge?}] */
  function choiceCards(name, options, current, onChange){
    var wrap = E("div", "choice-cards");
    options.forEach(function(opt){
      var card = E("button", "choice-card" + (current === opt.value ? " is-active" : ""));
      card.type = "button";
      card.setAttribute("data-value", opt.value);
      card.setAttribute("aria-pressed", current === opt.value ? "true" : "false");

      if(opt.badge){
        var bd = E("span", "choice-badge");
        bd.textContent = opt.badge;
        card.appendChild(bd);
      }
      var strong = E("strong");
      strong.textContent = opt.label;
      card.appendChild(strong);
      if(opt.hint){
        var sm = E("small", "choice-hint");
        sm.textContent = opt.hint;
        card.appendChild(sm);
      }
      card.addEventListener("click", function(){
        onChange(opt.value);
        wrap.querySelectorAll(".choice-card").forEach(function(c){
          var on = (c === card);
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
      wrap.appendChild(card);
    });
    return wrap;
  }

  /** Info box (pedagogical note) */
  function infoBox(body, text){
    var box = E("div", "info-box");
    box.textContent = text;
    body.appendChild(box);
  }

  /** Warning box */
  function warnBox(body, text){
    var box = E("div", "warn-box");
    box.textContent = text;
    body.appendChild(box);
  }

  /** Error box (conformity) */
  function errorBox(body, text){
    var box = E("div", "error-box");
    box.textContent = text;
    body.appendChild(box);
  }

  /* ==================== STATE HELPERS ==================== */

  function ensureTijara(){
    var t = st().tijara;
    if(!t.profile) t.profile = "commerce";
    if(!t.stocks) t.stocks = [];
    if(!t.production) t.production = {rawMaterials:0, workInProgress:0, finishedGoods:0};
    if(!t.cash) t.cash = {cashRegister:0, bankAccount:0, checks:0};
    if(!t.receivables) t.receivables = [];
    if(!t.debts) t.debts = [];
    if(!t.crypto) t.crypto = [];
    if(!t.fixedAssets) t.fixedAssets = [];
    if(t.ribaIncome == null) t.ribaIncome = 0;
    if(t.annualRentals == null) t.annualRentals = 0;
    if(!t.realEstateSale) t.realEstateSale = {land:0, finished:0, wip:0};
    if(!t.deadstock) t.deadstock = {healthy:0, damaged:0, dead:0};
    if(!t.realEstateIntent) t.realEstateIntent = "non";
    if(t.soleOwner == null) t.soleOwner = true;
    if(t.sharePercent == null) t.sharePercent = ZU.RULES.partnership.defaultSharePercent;
    if(!t.shares) t.shares = { has:false, intent:null, method:null,
      marketValue:0, zakatableAssets:0, dividends:0, companyPaysZakat:false };
    return t;
  }

  function ensureRikaz(){
    var r = st().rikaz || (st().rikaz = {});
    if(!r.mode) r.mode = null;      /* 'found' | 'mining' | 'unknown' */
    if(r.value == null) r.value = 0;
    return r;
  }

  function ensureArrears(){
    var a = st().arrears || (st().arrears = {});
    if(a.has == null) a.has = false;
    if(!a.years) a.years = [];       /* [{year, base}] */
    return a;
  }

  function ensureAnam(){
    var a = st().anam;
    if(!a.mode) a.mode = "saima";
    if(a.grazingPercent == null) a.grazingPercent = 100;
    if(a.hawlComplete == null) a.hawlComplete = true;
    if(a.tradeHeads == null) a.tradeHeads = 0;
    if(a.tradePricePerHead == null) a.tradePricePerHead = 0;
    if(a.industrialAnimals == null) a.industrialAnimals = 0;
    if(a.industrialProducts == null) a.industrialProducts = 0;
    return a;
  }

  function ensureZuru(){
    var z = st().zuru;
    if(!z.school) z.school = "jumhur";
    if(!z.crops) z.crops = [];
    if(z.nisabKg == null) z.nisabKg = ZU.RULES.zuru.nisabKg;
    if(!z.produceType) z.produceType = "staple";
    if(z.perishableRevenue == null) z.perishableRevenue = 0;
    return z;
  }

  /* guided-local state for yes/no gateway answers.
     Initialized lazily from saved data so a reload keeps coherent answers. */
  var gw = {};
  function initGateways(){
    var t = ensureTijara(), z = ensureZuru();
    if(gw["tij.stock"] == null && (t.stocks||[]).length) gw["tij.stock"] = true;
    if(gw["tij.prod"] == null){
      var p = t.production;
      if(pos(p.rawMaterials)+pos(p.workInProgress)+pos(p.finishedGoods) > 0) gw["tij.prod"] = true;
    }
    if(gw["tij.recv"] == null && (t.receivables||[]).length) gw["tij.recv"] = true;
    if(gw["tij.debt"] == null && (t.debts||[]).length) gw["tij.debt"] = true;
    if(gw["tij.crypto"] == null && (t.crypto||[]).length) gw["tij.crypto"] = true;
    if(gw["tij.riba"] == null && pos(t.ribaIncome) > 0) gw["tij.riba"] = true;
    if(gw["tij.deadstock"] == null){
      var ds = t.deadstock;
      if(pos(ds.healthy)+pos(ds.damaged)+pos(ds.dead) > 0) gw["tij.deadstock"] = true;
    }
    if(gw["zuru.sold"] == null && z.harvestedBeforeSale) gw["zuru.sold"] = true;
  }

  /* ==================== BUILD DYNAMIC STEP LIST ==================== */

  function buildSteps(){
    var s = ["intro", "domain"];
    var d = st().domains;

    /* --- COMMERCE / INDUSTRIE / SERVICES / IMMOBILIER --- */
    if(d.tijara){
      var t = ensureTijara();
      var prof = t.profile;

      s.push("tij.profile");         /* bifurcation precoce + rappel actifs fixes */
      s.push("tij.partner");         /* quote-part d'associe (Volet2 §2) */
      s.push("tij.hawl");
      /* Nisab deja renseigne a la configuration (pays/devise) : ne pas le redemander */
      if(!pos(st().params.nissab)) s.push("tij.nisab");

      if(prof === "commerce" || prof === "industry"){
        s.push("tij.stock.q");       /* Oui -> champs inline */
      }
      if(prof === "industry"){
        s.push("tij.prod.q");        /* Oui -> champs inline + rappel machines exclues */
      }
      if(prof === "immopromo"){
        s.push("tij.immo");          /* valeur marchande des biens a revendre */
      }
      if(prof === "immorental"){
        s.push("tij.rentals");       /* loyers percus et epargnes */
      }

      s.push("tij.cash");
      s.push("tij.recv.q");
      s.push("tij.debt.q");
      if(gw["tij.debt"] === true){
        s.push("tij.debt.method");
        s.push("tij.debt.list");
      }
      s.push("tij.crypto.q");
      s.push("tij.shares.q");        /* actions / parts / fonds (Volet2 §3) */
      if(t.shares && t.shares.has === true && t.shares.intent === "longterm"){
        s.push("tij.shares.method");
      }
      s.push("tij.riba.q");

      /* Question immobilier residuelle : seulement si le profil n'est pas deja immobilier */
      if(prof === "commerce" || prof === "industry" || prof === "services"){
        s.push("tij.realestate");
        if(t.realEstateIntent === "revente") s.push("tij.immo");
        if(t.realEstateIntent === "location") s.push("tij.rentals");
      }

      if(prof === "commerce" || prof === "industry"){
        s.push("tij.deadstock.q");
      }
    }

    /* --- ELEVAGE --- */
    if(d.anam){
      s.push("anam.fork");
      var a = ensureAnam();
      if(a.mode === "saima"){
        s.push("anam.grazing");
        s.push("anam.cond");
        s.push("anam.camels");
        s.push("anam.cattle");
        s.push("anam.sheep");
      } else if(a.mode === "trade"){
        s.push("anam.trade");
      } else if(a.mode === "industrial"){
        s.push("anam.industrial");
      }
    }

    /* --- AGRICULTURE --- */
    if(d.zuru){
      s.push("zuru.type");
      s.push("zuru.school");
      var z = ensureZuru();
      if(z.produceType === "perishable" && z.school === "jumhur"){
        s.push("zuru.perish");       /* revenus de vente -> canal financier */
      } else {
        s.push("zuru.crops");
        s.push("zuru.sold.q");
        if(gw["zuru.sold"] === true) s.push("zuru.buyer");
      }
    }

    /* --- RIKAZ / EXTRACTION (domaine « Autre ») --- */
    if(d.rikaz){
      var r = ensureRikaz();
      s.push("rikaz.fork");
      if(r.mode === "found") s.push("rikaz.value");
    }

    /* --- ZAKAT EN RETARD (transversal, avant le recap) --- */
    s.push("arrears.q");

    s.push("done");
    return s;
  }

  /* ==================== STEP RENDERERS ==================== */

  /* --- INTRO --- */
  function rIntro(body){
    var h = E("h2");
    h.textContent = tr("assisted.welcome");
    body.appendChild(h);
    var p = E("p");
    p.textContent = tr("assisted.welcome.text");
    body.appendChild(p);
    infoBox(body, tr("home.hero.text"));
    body.appendChild(ZU.prepBox());
  }

  /* --- DOMAIN SELECTION --- */
  function rDomain(body){
    var h = E("h2");
    h.textContent = tr("assisted.domain.q");
    body.appendChild(h);
    var hint = E("p");
    hint.textContent = tr("home.domains.hint");
    body.appendChild(hint);

    var grid = E("div", "domain-grid");
    var items = [
      ["tijara", "assisted.domain.commerce", "assisted.domain.commerce.hint"],
      ["anam",   "assisted.domain.livestock", "assisted.domain.livestock.hint"],
      ["zuru",   "assisted.domain.agriculture", "assisted.domain.agriculture.hint"],
      ["rikaz",  "assisted.domain.rikaz", "assisted.domain.rikaz.hint"]
    ];

    items.forEach(function(d){
      var card = E("button", "domain-card");
      card.type = "button";
      card.setAttribute("aria-pressed", st().domains[d[0]] ? "true" : "false");

      var bd = E("span", "domain-body");
      var strong = E("strong");
      strong.textContent = tr(d[1]);
      var small = E("small");
      small.textContent = tr(d[2]);
      bd.appendChild(strong);
      bd.appendChild(small);
      card.appendChild(bd);

      card.addEventListener("click", function(){
        st().domains[d[0]] = !st().domains[d[0]];
        card.setAttribute("aria-pressed", st().domains[d[0]] ? "true" : "false");
        save();
      });
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }

  /* ==================== COMMERCE STEPS ==================== */

  /* Routage par mots-cles de la description libre -> profil suggere */
  var PROFILE_KEYWORDS = [
    ["immorental", ["locatif","location d","loyer","louer","rental","landlord","تأجير","كراء","إيجار","ايجار"]],
    ["immopromo",  ["promotion immo","promoteur","immobili","lotissement","terrain a revendre","real estate","property","عقار","ترقية عقارية"]],
    ["services",   ["service","publicit","conseil","avocat","medec","médec","transport","develop","développ","traduct","consult","cabinet","clinique","design","photograph","advertising","marketing","freelance","خدمات","إشهار","اشهار","دعاية","محام","طبيب","نقل","استشار","مترجم"]],
    ["industry",   ["usine","industri","fabri","manufactur","atelier","artisan","production","factory","workshop","craft","مصنع","صناع","ورشة","إنتاج","انتاج","حرف"]],
    ["commerce",   ["commerc","vente","boutique","magasin","negoce","négoce","gros","detail","détail","e-commerce","ecommerce","import","export","shop","store","retail","wholesale","dropshipping","تجار","بيع","متجر","محل","جملة","تجزئة"]]
  ];
  function detectProfile(text){
    var low = String(text||"").toLowerCase();
    if(!low.trim()) return null;
    for(var i = 0; i < PROFILE_KEYWORDS.length; i++){
      var kws = PROFILE_KEYWORDS[i][1];
      for(var k = 0; k < kws.length; k++){
        if(low.indexOf(kws[k]) !== -1) return PROFILE_KEYWORDS[i][0];
      }
    }
    return null;
  }

  /* tij.profile - secteur d'activite + description libre + rappel qunya */
  function rTijProfile(body){
    var t = ensureTijara();

    var h = E("h2");
    h.textContent = tr("assisted.profile.q");
    body.appendChild(h);
    var p = E("p");
    p.textContent = tr("assisted.profile.hint");
    body.appendChild(p);

    /* Description libre -> suggestion automatique + filtre de conformite */
    var fld = E("div", "g-field");
    var lab = E("label");
    lab.textContent = tr("assisted.profile.free.label");
    fld.appendChild(lab);
    var inp = E("input", "in-text");
    inp.type = "text";
    inp.placeholder = tr("assisted.profile.free.ph");
    inp.value = t.activityDesc || "";
    fld.appendChild(inp);
    var sug = E("p", "profile-suggest");
    sug.hidden = true;
    fld.appendChild(sug);
    var errBox = E("div", "error-box");
    errBox.hidden = true;
    errBox.textContent = tr("assisted.conformity.error");
    fld.appendChild(errBox);
    body.appendChild(fld);

    var cardsWrap;

    function applySuggestion(){
      t.activityDesc = inp.value;
      /* Filtre haram (blocage strict, cf. Guide de Logique Metier) */
      var conf = ZU.engine.validateConformity({ businessType: inp.value });
      gw.conformityBlocked = !conf.compliant;
      errBox.hidden = conf.compliant;
      var next = byId("guidedNext");
      if(next) next.disabled = !conf.compliant;
      if(!conf.compliant){ sug.hidden = true; return; }

      var det = detectProfile(inp.value);
      if(det && det !== t.profile){
        sug.hidden = false;
        sug.textContent = tr("assisted.profile.suggest") + " " + tr("assisted.profile." + det);
        t.profile = det;
        refreshCards();
      } else if(det){
        sug.hidden = false;
        sug.textContent = tr("assisted.profile.suggest") + " " + tr("assisted.profile." + det);
      } else {
        sug.hidden = true;
      }
      save();
    }
    inp.addEventListener("input", applySuggestion);
    inp.addEventListener("blur", function(){ save(); });

    var options = [
      {value:"commerce",   label: tr("assisted.profile.commerce"),   hint: tr("assisted.profile.commerce.hint")},
      {value:"industry",   label: tr("assisted.profile.industry"),   hint: tr("assisted.profile.industry.hint")},
      {value:"services",   label: tr("assisted.profile.services"),   hint: tr("assisted.profile.services.hint")},
      {value:"immopromo",  label: tr("assisted.profile.immopromo"),  hint: tr("assisted.profile.immopromo.hint")},
      {value:"immorental", label: tr("assisted.profile.immorental"), hint: tr("assisted.profile.immorental.hint")}
    ];
    cardsWrap = choiceCards("tij_profile", options, t.profile, function(v){
      t.profile = v;
      save();
    });
    body.appendChild(cardsWrap);

    function refreshCards(){
      cardsWrap.querySelectorAll(".choice-card").forEach(function(c){
        var on = (c.getAttribute("data-value") === t.profile);
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    /* Rappel des le debut : actifs fixes (qunya) non soumis */
    var fx = E("div", "info-box qunya-note");
    var fxT = E("strong");
    fxT.textContent = tr("assisted.fixed.early.title");
    var fxP = E("span");
    fxP.textContent = " " + tr("assisted.fixed.early.text");
    fx.appendChild(fxT);
    fx.appendChild(fxP);
    body.appendChild(fx);

    /* re-applique le blocage si deja en erreur */
    if(t.activityDesc) applySuggestion();
  }

  /* tij.hawl - Hijri date selectors */
  function rTijHawl(body){
    var h = E("h2");
    h.textContent = tr("assisted.hawl.q");
    body.appendChild(h);

    var p = st().params;
    if(!p.hawl) p.hawl = {day:1, month:1, year:1447};
    var hawl = p.hawl;

    var box = E("div", "g-fields");

    var dayOpts = [];
    for(var i = 1; i <= 30; i++) dayOpts.push({value:i, label:String(i)});

    var lang = st().lang || "fr";
    var hm = ZU.engine.HIJRI_MONTHS;
    var monthNames = (hm && hm[lang]) ? hm[lang] : (hm ? hm.fr : []);
    var monthOpts = [];
    for(var m = 0; m < 12; m++){
      monthOpts.push({value: m + 1, label: monthNames[m] || ("Mois " + (m + 1))});
    }

    var yearOpts = [];
    for(var y = 1440; y <= 1460; y++) yearOpts.push({value:y, label:String(y)});

    var gregDisplay = E("div", "greg-display");
    gregDisplay.id = "gregDisplayGuided";

    function updateGreg(){
      if(ZU.engine.hijriToGregorian){
        var g = ZU.engine.hijriToGregorian(hawl.day, hawl.month, hawl.year);
        gregDisplay.innerHTML = "<strong>" + tr("assisted.hawl.corresponds") + "</strong> " + g.label;
      }
    }

    var row = E("div", "inline-fields");

    var daySel = selectEl(dayOpts, hawl.day, function(v){
      hawl.day = +v; updateGreg(); save();
    });
    var monthSel = selectEl(monthOpts, hawl.month, function(v){
      hawl.month = +v; updateGreg(); save();
    });
    var yearSel = selectEl(yearOpts, hawl.year, function(v){
      hawl.year = +v; updateGreg(); save();
    });

    row.appendChild(daySel);
    row.appendChild(monthSel);
    row.appendChild(yearSel);

    var fld = E("div", "field");
    var lab = E("label");
    lab.textContent = tr("assisted.hawl.hijri");
    fld.appendChild(lab);
    fld.appendChild(row);
    box.appendChild(fld);

    updateGreg();
    box.appendChild(gregDisplay);
    body.appendChild(box);
  }

  /* tij.nisab - Show and allow editing of nisab */
  function rTijNisab(body){
    var h = E("h2");
    h.textContent = tr("assisted.nisab.label");
    body.appendChild(h);

    var p = st().params;
    var c = cur();
    var nissab = p.nissab || 0;

    var display = E("div", "nisab-display");
    display.innerHTML = "<strong>" + money(nissab) + " " + ZU.escHtml(c) + "</strong>";
    body.appendChild(display);

    infoBox(body, tr("setup.nisab.info")
      .replace("{nisab}", money(nissab))
      .replace("{devise}", c));
    infoBox(body, tr("setup.nisab.hint"));

    body.appendChild(numField("assisted.nisab.empty",
      function(){ return st().params.nissab; },
      function(v){
        st().params.nissab = v;
        display.innerHTML = "<strong>" + money(v) + " " + ZU.escHtml(c) + "</strong>";
      }
    ));
  }

  /* --- Stock : question + champs inline --- */
  function rTijStockQ(body){
    yesNoGateway(body, "assisted.stock.q", "tij.stock", function(detail){
      infoBox(detail, tr("assisted.stock.note"));
      infoBox(detail, tr("assisted.fixed.early.text"));
      var t = ensureTijara();
      listBlock(detail, null, t.stocks,
        function(card, item){
          var nameWrap = E("div", "g-field");
          var nameLab = E("label");
          nameLab.textContent = tr("assisted.stock.cat");
          nameWrap.appendChild(nameLab);
          var nameInp = E("input", "in-text");
          nameInp.type = "text";
          nameInp.value = item.name || "";
          nameInp.placeholder = tr("assisted.stock.cat");
          nameInp.addEventListener("input", function(){ item.name = nameInp.value; save(); });
          nameWrap.appendChild(nameInp);
          card.appendChild(nameWrap);

          card.appendChild(numField("assisted.stock.val",
            function(){ return item.value || 0; },
            function(v){ item.value = v; }
          ));
        },
        function(){ return {name:"", value:0}; }
      );
    });
  }

  /* --- Production : question + champs inline (machines exclues) --- */
  function rTijProdQ(body){
    yesNoGateway(body, "assisted.prod.q", "tij.prod", function(detail){
      infoBox(detail, tr("assisted.prod.note"));
      var t = ensureTijara();
      var p = t.production;
      detail.appendChild(numField("assisted.prod.raw",
        function(){ return p.rawMaterials; },
        function(v){ p.rawMaterials = v; }
      ));
      detail.appendChild(numField("assisted.prod.wip",
        function(){ return p.workInProgress; },
        function(v){ p.workInProgress = v; }
      ));
      detail.appendChild(numField("assisted.prod.fin",
        function(){ return p.finishedGoods; },
        function(v){ p.finishedGoods = v; }
      ));
    });
  }

  /* tij.immo - promotion immobiliere / bien a revendre */
  function rTijImmo(body){
    var t = ensureTijara();
    var re = t.realEstateSale;

    var h = E("h2");
    h.textContent = tr("assisted.immo.title");
    body.appendChild(h);

    infoBox(body, tr("assisted.immo.note"));

    body.appendChild(numField("assisted.immo.land",
      function(){ return re.land; },
      function(v){ re.land = v; }
    ));
    body.appendChild(numField("assisted.immo.finished",
      function(){ return re.finished; },
      function(v){ re.finished = v; }
    ));
    body.appendChild(numField("assisted.immo.wip",
      function(){ return re.wip; },
      function(v){ re.wip = v; }
    ));
  }

  /* tij.cash - 3 fields (always shown) */
  function rTijCash(body){
    var t = ensureTijara();
    var c = t.cash;

    var h = E("h2");
    h.textContent = tr("assisted.cash.q");
    body.appendChild(h);

    body.appendChild(numField("assisted.cash.reg",
      function(){ return c.cashRegister; },
      function(v){ c.cashRegister = v; }
    ));
    body.appendChild(numField("assisted.cash.bank",
      function(){ return c.bankAccount; },
      function(v){ c.bankAccount = v; }
    ));
    body.appendChild(numField("assisted.cash.checks",
      function(){ return c.checks; },
      function(v){ c.checks = v; }
    ));
  }

  /* --- Creances : question + liste inline --- */
  function rTijRecvQ(body){
    yesNoGateway(body, "assisted.recv.q", "tij.recv", function(detail){
      var t = ensureTijara();
      listBlock(detail, null, t.receivables,
        function(card, item){
          var nameWrap = E("div", "g-field");
          var nameLab = E("label");
          nameLab.textContent = tr("assisted.recv.client");
          nameWrap.appendChild(nameLab);
          var nameInp = E("input", "in-text");
          nameInp.type = "text";
          nameInp.value = item.client || "";
          nameInp.placeholder = tr("assisted.recv.client");
          nameInp.addEventListener("input", function(){ item.client = nameInp.value; save(); });
          nameWrap.appendChild(nameInp);
          card.appendChild(nameWrap);

          card.appendChild(numField("assisted.stock.val",
            function(){ return item.amount || 0; },
            function(v){ item.amount = v; }
          ));

          var statusWrap = E("div", "g-field");
          var statusLab = E("label");
          statusLab.textContent = tr("assisted.recv.status");
          statusWrap.appendChild(statusLab);
          var statusSel = selectEl([
            {value:"certain", label: tr("assisted.recv.certain")},
            {value:"hopeful", label: tr("assisted.recv.hopeful")},
            {value:"doubtful", label: tr("assisted.recv.doubtful")},
            {value:"unknown", label: tr("assisted.recv.unknown")}
          ], item.status || "certain", function(v){
            item.status = v;
            save();
            renderStep();   /* affiche/masque la note ihtiyât */
          });
          statusWrap.appendChild(statusSel);
          card.appendChild(statusWrap);
          if(item.status === "unknown") infoBox(card, tr("assisted.ihtiyat.note"));
        },
        function(){ return {client:"", amount:0, status:"certain"}; }
      );
    });
  }

  /* --- Dettes : question simple (details aux etapes suivantes) --- */
  function rTijDebtQ(body){
    yesNoGateway(body, "assisted.debt.q", "tij.debt", null);
  }

  /* tij.debt.method - Choix A/B/C avec preuves, avis majoritaire en tete */
  function rTijDebtMethod(body){
    var t = ensureTijara();
    var h = E("h2");
    h.textContent = tr("assisted.debt.method.title");
    body.appendChild(h);
    var p = E("p");
    p.textContent = tr("assisted.debt.method.hint");
    body.appendChild(p);

    var methods = [
      {value:"A", label: tr("assisted.debt.method.a"), badge: tr("assisted.debt.method.a.badge"), proof: tr("assisted.debt.method.a.proof")},
      {value:"B", label: tr("assisted.debt.method.b"), badge: tr("assisted.debt.method.b.badge"), proof: tr("assisted.debt.method.b.proof")},
      {value:"C", label: tr("assisted.debt.method.c"), badge: tr("assisted.debt.method.c.badge"), proof: tr("assisted.debt.method.c.proof")},
      {value: ZU.RULES.ihtiyat.debtMethod, label: tr("assisted.debt.method.unknown"), badge: tr("assisted.badge.ihtiyat"), proof: tr("assisted.ihtiyat.note"), ihtiyat:true}
    ];

    /* La carte « je ne sais pas » partage la valeur B mais se distingue par
       le drapeau debtIhtiyat (précaution assumée). */
    function isSel(m){ return t.debtMethod === m.value && (!!t.debtIhtiyat === !!m.ihtiyat); }

    var wrap = E("div", "method-cards");
    methods.forEach(function(m, idx){
      var card = E("button", "method-card" + (isSel(m) ? " is-active" : "") + (idx === 0 ? " is-primary-opinion" : ""));
      card.type = "button";
      card.setAttribute("aria-pressed", isSel(m) ? "true" : "false");

      var badge = E("span", "choice-badge" + (idx === 0 ? " badge-consensus" : "") + (m.ihtiyat ? " badge-ihtiyat" : ""));
      badge.textContent = m.badge;
      card.appendChild(badge);

      var title = E("strong");
      title.textContent = m.label;
      card.appendChild(title);

      var proof = E("small", "method-proof");
      proof.textContent = m.proof;
      card.appendChild(proof);

      card.addEventListener("click", function(){
        t.debtMethod = m.value;
        t.debtIhtiyat = !!m.ihtiyat;
        save();
        wrap.querySelectorAll(".method-card").forEach(function(c){
          var on = (c === card);
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
      wrap.appendChild(card);
    });
    body.appendChild(wrap);
  }

  /* tij.debt.list - Liste des dettes (titre propre, pas de question repetee) */
  function rTijDebtList(body){
    var t = ensureTijara();
    var h = E("h2");
    h.textContent = tr("assisted.debt.list.title");
    body.appendChild(h);

    listBlock(body, null, t.debts,
      function(card, item){
        var nameWrap = E("div", "g-field");
        var nameLab = E("label");
        nameLab.textContent = tr("assisted.debt.creditor");
        nameWrap.appendChild(nameLab);
        var nameInp = E("input", "in-text");
        nameInp.type = "text";
        nameInp.value = item.creditor || "";
        nameInp.placeholder = tr("assisted.debt.creditor");
        nameInp.addEventListener("input", function(){ item.creditor = nameInp.value; save(); });
        nameWrap.appendChild(nameInp);
        card.appendChild(nameWrap);

        card.appendChild(numField("assisted.stock.val",
          function(){ return item.amount || 0; },
          function(v){ item.amount = v; }
        ));

        var termWrap = E("div", "g-field");
        var termLab = E("label");
        termLab.textContent = tr("assisted.debt.term");
        termWrap.appendChild(termLab);
        var termSel = selectEl([
          {value:"court", label: tr("assisted.debt.short")},
          {value:"long",  label: tr("assisted.debt.long")}
        ], item.term || "court", function(v){
          item.term = v;
          save();
          renderStep();
        });
        termWrap.appendChild(termSel);
        card.appendChild(termWrap);

        if(item.term === "long"){
          card.appendChild(numField("assisted.debt.annual",
            function(){ return item.annualInstallment || 0; },
            function(v){ item.annualInstallment = v; }
          ));
        }
      },
      function(){ return {creditor:"", amount:0, term:"court", annualInstallment:0}; }
    );
  }

  /* --- Crypto : question + liste inline --- */
  function rTijCryptoQ(body){
    yesNoGateway(body, "assisted.crypto.q", "tij.crypto", function(detail){
      var t = ensureTijara();
      listBlock(detail, null, t.crypto,
        function(card, item){
          var nameWrap = E("div", "g-field");
          var nameLab = E("label");
          nameLab.textContent = tr("assisted.crypto.type");
          nameWrap.appendChild(nameLab);
          var nameInp = E("input", "in-text");
          nameInp.type = "text";
          nameInp.value = item.type || "";
          nameInp.placeholder = tr("assisted.crypto.type");
          nameInp.addEventListener("input", function(){ item.type = nameInp.value; save(); });
          nameWrap.appendChild(nameInp);
          card.appendChild(nameWrap);

          card.appendChild(numField("assisted.crypto.val",
            function(){ return item.value || 0; },
            function(v){ item.value = v; }
          ));
        },
        function(){ return {type:"", value:0}; }
      );
    }, "assisted.crypto.hint");
  }

  /* --- Riba : question + champ inline + avertissement --- */
  function rTijRibaQ(body){
    yesNoGateway(body, "assisted.riba.q", "tij.riba", function(detail){
      warnBox(detail, tr("assisted.riba.warn"));
      var t = ensureTijara();
      detail.appendChild(numField("assisted.riba.amount",
        function(){ return t.ribaIncome || 0; },
        function(v){ t.ribaIncome = v; }
      ));
    });
  }

  /* tij.realestate - avec explications pour novices */
  function rTijRealEstate(body){
    var t = ensureTijara();
    var h = E("h2");
    h.textContent = tr("assisted.realestate.q");
    body.appendChild(h);

    body.appendChild(choiceCards("realestate", [
      {value:"non",       label: tr("assisted.realestate.non")},
      {value:"revente",   label: tr("assisted.realestate.sale"),     hint: tr("assisted.realestate.sale.hint")},
      {value:"location",  label: tr("assisted.realestate.rental"),   hint: tr("assisted.realestate.rental.hint")},
      {value:"personnel", label: tr("assisted.realestate.personal"), hint: tr("assisted.realestate.personal.hint")}
    ], t.realEstateIntent || "non", function(v){
      t.realEstateIntent = v;
      save();
    }));
  }

  /* tij.rentals - loyers percus et epargnes */
  function rTijRentals(body){
    var h = E("h2");
    h.textContent = tr("assisted.rentals.q");
    body.appendChild(h);

    infoBox(body, tr("assisted.rentals.note"));

    var t = ensureTijara();
    body.appendChild(numField("assisted.rentals.annual",
      function(){ return t.annualRentals || 0; },
      function(v){ t.annualRentals = v; }
    ));
  }

  /* --- Stock invendable : question + champs inline + pedagogie --- */
  function rTijDeadstockQ(body){
    yesNoGateway(body, "assisted.deadstock.q", "tij.deadstock", function(detail){
      infoBox(detail, tr("assisted.deadstock.note"));
      var t = ensureTijara();
      var ds = t.deadstock;
      detail.appendChild(numField("assisted.deadstock.damaged",
        function(){ return ds.damaged || 0; },
        function(v){ ds.damaged = v; }
      ));
      detail.appendChild(numField("assisted.deadstock.dead",
        function(){ return ds.dead || 0; },
        function(v){ ds.dead = v; }
      ));
    });
  }

  /* ==================== LIVESTOCK STEPS ==================== */

  /* anam.fork - Saima / Negoce / Hors-sol */
  function rAnamFork(body){
    var a = ensureAnam();
    var h = E("h2");
    h.textContent = tr("assisted.anam.fork");
    body.appendChild(h);

    body.appendChild(choiceCards("anam_mode", [
      {value:"saima",      label: tr("assisted.anam.saima"),      hint: tr("assisted.anam.saima.hint")},
      {value:"trade",      label: tr("assisted.anam.trade"),      hint: tr("assisted.anam.trade.hint")},
      {value:"industrial", label: tr("assisted.anam.industrial"), hint: tr("assisted.anam.industrial.hint")}
    ], a.mode, function(v){
      a.mode = v;
      save();
      renderStep();
    }));
  }

  /* anam.trade - negoce : tetes x prix moyen -> valeur totale (2,5 %) */
  function rAnamTrade(body){
    var a = ensureAnam();

    var h = E("h2");
    h.textContent = tr("assisted.anam.trade.title");
    body.appendChild(h);

    infoBox(body, tr("assisted.anam.trade.note"));
    infoBox(body, tr("assisted.anam.trade.example"));

    var totalField;
    function refreshTotal(){
      var heads = Math.floor(pos(a.tradeHeads));
      var price = pos(a.tradePricePerHead);
      if(heads > 0 && price > 0){
        a.tradeValue = heads * price;
        if(totalField && totalField._input){
          totalField._input.value = money(a.tradeValue);
        }
      }
    }

    body.appendChild(numField("assisted.anam.heads",
      function(){ return a.tradeHeads || 0; },
      function(v){ a.tradeHeads = Math.floor(v); },
      refreshTotal
    ));
    body.appendChild(numField("assisted.anam.avgprice",
      function(){ return a.tradePricePerHead || 0; },
      function(v){ a.tradePricePerHead = v; },
      refreshTotal
    ));

    totalField = numField("assisted.anam.total",
      function(){ return a.tradeValue || 0; },
      function(v){ a.tradeValue = v; }
    );
    body.appendChild(totalField);

    var note = E("p", "field-hint");
    note.textContent = tr("assisted.anam.total.auto");
    body.appendChild(note);
  }

  /* anam.industrial - aviculture, cuniculture, apiculture, aquaculture */
  function rAnamIndustrial(body){
    var a = ensureAnam();

    var h = E("h2");
    h.textContent = tr("assisted.anam.industrial.title");
    body.appendChild(h);

    infoBox(body, tr("assisted.anam.industrial.note"));
    infoBox(body, tr("assisted.anam.industrial.howto"));

    body.appendChild(numField("assisted.anam.industrial.animals",
      function(){ return a.industrialAnimals || 0; },
      function(v){ a.industrialAnimals = v; }
    ));
    body.appendChild(numField("assisted.anam.industrial.products",
      function(){ return a.industrialProducts || 0; },
      function(v){ a.industrialProducts = v; }
    ));
  }

  /* anam.grazing - Slider 0-100% */
  function rAnamGrazing(body){
    var a = ensureAnam();
    var h = E("h2");
    h.textContent = tr("assisted.anam.grazing.q");
    body.appendChild(h);

    var pct = a.grazingPercent != null ? a.grazingPercent : 100;

    var wrap = E("div", "slider-wrap");

    var display = E("div", "slider-value");
    display.textContent = pct + " %";

    var slider = E("input", "slider");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.step = "5";
    slider.value = String(pct);

    var classify = E("div", "grazing-class");
    function updateClass(){
      var v = +slider.value;
      a.grazingPercent = v;
      display.textContent = v + " %";
      if(v >= ZU.RULES.anam.saimaMinGrazingPercent){
        classify.textContent = tr("assisted.anam.grazing.saima");
        classify.className = "grazing-class saima";
      } else {
        classify.textContent = tr("assisted.anam.grazing.commercial");
        classify.className = "grazing-class commercial";
      }
    }

    slider.addEventListener("input", function(){
      updateClass();
      save();
    });

    updateClass();
    wrap.appendChild(display);
    wrap.appendChild(slider);
    wrap.appendChild(classify);
    body.appendChild(wrap);
  }

  /* anam.cond - Conditions checkboxes */
  function rAnamCond(body){
    var a = ensureAnam();
    var h = E("h2");
    h.textContent = tr("assisted.anam.cond.title");
    body.appendChild(h);

    var grazWrap = E("label", "cond-check");
    var grazInp = E("input");
    grazInp.type = "checkbox";
    grazInp.checked = (a.grazingPercent >= ZU.RULES.anam.saimaMinGrazingPercent);
    grazInp.addEventListener("change", function(){
      if(!grazInp.checked) a.grazingPercent = 30;
      else a.grazingPercent = 100;
      save();
    });
    var grazSpan = E("span");
    grazSpan.textContent = tr("assisted.anam.cond.grazing");
    grazWrap.appendChild(grazInp);
    grazWrap.appendChild(grazSpan);
    body.appendChild(grazWrap);

    var hawlWrap = E("label", "cond-check");
    var hawlInp = E("input");
    hawlInp.type = "checkbox";
    hawlInp.checked = a.hawlComplete !== false;
    hawlInp.addEventListener("change", function(){
      a.hawlComplete = hawlInp.checked;
      save();
    });
    var hawlSpan = E("span");
    hawlSpan.textContent = tr("assisted.anam.cond.hawl");
    hawlWrap.appendChild(hawlInp);
    hawlWrap.appendChild(hawlSpan);
    body.appendChild(hawlWrap);
  }

  /* anam.camels / cattle / sheep */
  function rAnamCamels(body){
    var a = ensureAnam();
    var h = E("h2");
    h.textContent = tr("assisted.anam.camels");
    body.appendChild(h);

    infoBox(body, tr("assisted.anam.nisab.note"));

    body.appendChild(numField("assisted.anam.camels",
      function(){ return a.camels || 0; },
      function(v){ a.camels = Math.floor(v); }
    ));
  }

  function rAnamCattle(body){
    var a = ensureAnam();
    var h = E("h2");
    h.textContent = tr("assisted.anam.cattle");
    body.appendChild(h);

    body.appendChild(numField("assisted.anam.cattle",
      function(){ return a.cattle || 0; },
      function(v){ a.cattle = Math.floor(v); }
    ));
  }

  function rAnamSheep(body){
    var a = ensureAnam();
    var h = E("h2");
    h.textContent = tr("assisted.anam.sheep");
    body.appendChild(h);

    body.appendChild(numField("assisted.anam.sheep",
      function(){ return a.sheepGoats || 0; },
      function(v){ a.sheepGoats = Math.floor(v); }
    ));
  }

  /* ==================== AGRICULTURE STEPS ==================== */

  /* zuru.type - Cereales stockables / Fruits frais */
  function rZuruType(body){
    var z = ensureZuru();
    var h = E("h2");
    h.textContent = tr("assisted.zuru.type.q");
    body.appendChild(h);

    body.appendChild(choiceCards("zuru_type", [
      {value:"staple",     label: tr("assisted.produce.staple"),  hint: tr("assisted.produce.staple.hint")},
      {value:"perishable", label: tr("assisted.produce.fresh"),   hint: tr("assisted.produce.fresh.hint")},
      {value:"unknown",    label: tr("assisted.produce.unknown"), hint: tr("assisted.ihtiyat.note"), badge: tr("assisted.badge.ihtiyat")}
    ], z.produceIhtiyat ? "unknown" : (z.produceType || "staple"), function(v){
      /* « Je ne sais pas » → précaution : traité comme stockable (au poids). */
      z.produceIhtiyat = (v === "unknown");
      z.produceType = (v === "unknown") ? "staple" : v;
      z.vegetables = (z.produceType === "perishable");
      save();
      renderStep();
    }));
  }

  /* zuru.school - Jumhur / Hanafi */
  function rZuruSchool(body){
    var z = ensureZuru();
    var h = E("h2");
    h.textContent = tr("assisted.zuru.school.q");
    body.appendChild(h);

    body.appendChild(choiceCards("zuru_school", [
      {value:"jumhur", label: tr("assisted.zuru.jumhur"), hint: tr("assisted.zuru.jumhur.hint")},
      {value:"hanafi", label: tr("assisted.zuru.hanafi"), hint: tr("assisted.zuru.hanafi.hint")}
    ], z.school, function(v){
      z.school = v;
      save();
      renderStep();
    }));
  }

  /* zuru.perish - perissable + jumhur : revenus de vente -> canal financier */
  function rZuruPerish(body){
    var z = ensureZuru();
    var h = E("h2");
    h.textContent = tr("assisted.zuru.perish.title");
    body.appendChild(h);

    infoBox(body, tr("assisted.zuru.perish.note"));

    body.appendChild(numField("assisted.zuru.perish.amount",
      function(){ return z.perishableRevenue || 0; },
      function(v){ z.perishableRevenue = v; }
    ));
  }

  /* zuru.crops - List with name, quantity, irrigation */
  function rZuruCrops(body){
    var z = ensureZuru();
    var h = E("h2");
    h.textContent = tr("assisted.zuru.crop.q");
    body.appendChild(h);

    listBlock(body, null, z.crops,
      function(card, item){
        var nameWrap = E("div", "g-field");
        var nameLab = E("label");
        nameLab.textContent = tr("assisted.zuru.crop.name");
        nameWrap.appendChild(nameLab);
        var nameInp = E("input", "in-text");
        nameInp.type = "text";
        nameInp.value = item.name || "";
        nameInp.placeholder = tr("assisted.zuru.crop.name");
        nameInp.addEventListener("input", function(){ item.name = nameInp.value; save(); });
        nameWrap.appendChild(nameInp);
        card.appendChild(nameWrap);

        card.appendChild(numField("assisted.zuru.crop.qty",
          function(){ return item.quantityKg || 0; },
          function(v){ item.quantityKg = v; }
        ));

        var irrigWrap = E("div", "g-field");
        var irrigLab = E("label");
        irrigLab.textContent = tr("assisted.zuru.irrig.q");
        irrigWrap.appendChild(irrigLab);
        var irrigSel = selectEl([
          {value:"rain",    label: tr("assisted.zuru.irrig.rain")},
          {value:"machine", label: tr("assisted.zuru.irrig.machine")},
          {value:"mixed",   label: tr("assisted.zuru.irrig.mixed")}
        ], item.irrigation || "rain", function(v){
          item.irrigation = v;
          save();
        });
        irrigWrap.appendChild(irrigSel);
        card.appendChild(irrigWrap);
      },
      function(){
        var z2 = ensureZuru();
        return {name:"", quantityKg:0, irrigation:"rain", kind: z2.produceType || "staple"};
      }
    );
  }

  /* zuru.sold.q - vente sur pied */
  function rZuruSoldQ(body){
    yesNoGateway(body, "assisted.zuru.sold.q", "zuru.sold", function(detail){
      infoBox(detail, tr("assisted.zuru.sold.note"));
      var z = ensureZuru();
      z.harvestedBeforeSale = true;
    });
    if(gw["zuru.sold"] === false){
      ensureZuru().harvestedBeforeSale = false;
    }
  }

  /* zuru.buyer */
  function rZuruBuyer(body){
    var h = E("h2");
    h.textContent = tr("assisted.zuru.buyer.q");
    body.appendChild(h);

    var z = ensureZuru();
    if(!z.buyerType) z.buyerType = "merchant";

    body.appendChild(choiceCards("zuru_buyer", [
      {value:"merchant", label: tr("assisted.zuru.merchant"), hint: tr("assisted.zuru.merchant.hint")},
      {value:"consumer", label: tr("assisted.zuru.consumer"), hint: tr("assisted.zuru.consumer.hint")}
    ], z.buyerType, function(v){
      z.buyerType = v;
      save();
    }));
  }

  /* ==================== EXTENSIONS (Volet 3) ==================== */

  /* tij.partner - Quote-part d'associe (Volet2 §2) */
  function rTijPartner(body){
    var t = ensureTijara();
    var h = E("h2");
    h.textContent = tr("assisted.partner.q");
    body.appendChild(h);

    var wrap = E("div", "yn-group");
    function mkBtn(val, key){
      var b = E("button", "yn-btn" + (t.soleOwner === val ? " is-active" : ""));
      b.type = "button";
      b.textContent = tr(key);
      b.addEventListener("click", function(){
        t.soleOwner = val;
        if(val) t.sharePercent = 100;
        save(); renderStep();
      });
      return b;
    }
    wrap.appendChild(mkBtn(true, "assisted.yes"));
    wrap.appendChild(mkBtn(false, "assisted.no"));
    body.appendChild(wrap);

    if(t.soleOwner === false){
      var detail = E("div", "g-inline-detail");
      infoBox(detail, tr("assisted.partner.note"));
      detail.appendChild(numField("assisted.partner.pct",
        function(){ return t.sharePercent; },
        function(v){ t.sharePercent = Math.max(0, Math.min(100, v)); }
      ));
      body.appendChild(detail);
    }
  }

  /* tij.shares.q - Actions / parts / fonds : gateway + intention (Volet2 §3) */
  function rTijSharesQ(body){
    var t = ensureTijara();
    yesNoGateway(body, "assisted.shares.q", "tij.shares.has", function(detail){
      t.shares.has = true;
      infoBox(detail, tr("assisted.shares.intro"));
      detail.appendChild(choiceCards("shares_intent", [
        {value:"trading",  label: tr("assisted.shares.trading"),  hint: tr("assisted.shares.trading.hint")},
        {value:"longterm", label: tr("assisted.shares.longterm"), hint: tr("assisted.shares.longterm.hint")},
        {value:"unknown",  label: tr("assisted.shares.unknown"),  hint: tr("assisted.ihtiyat.note"), badge: tr("assisted.badge.ihtiyat")}
      ], t.shares.intent, function(v){
        t.shares.intent = v;
        save(); renderStep();
      }));

      if(t.shares.intent === "trading" || t.shares.intent === "unknown"){
        detail.appendChild(numField("assisted.shares.marketValue",
          function(){ return t.shares.marketValue || 0; },
          function(v){ t.shares.marketValue = v; }
        ));
      }
      /* Question anti-double-zakat (Volet2 §3.1) */
      var chk = E("label", "cond-check");
      var ci = E("input"); ci.type = "checkbox"; ci.checked = !!t.shares.companyPaysZakat;
      ci.addEventListener("change", function(){ t.shares.companyPaysZakat = ci.checked; save(); renderStep(); });
      var cs = E("span"); cs.textContent = tr("assisted.shares.company.q");
      chk.appendChild(ci); chk.appendChild(cs);
      detail.appendChild(chk);
      if(t.shares.companyPaysZakat) infoBox(detail, tr("assisted.shares.company.note"));
    });
    /* Si la reponse passe a Non, on desactive la detention de titres */
    if(gw["tij.shares.has"] === false) t.shares.has = false;
  }

  /* tij.shares.method - 3 methodes long terme (format « methode dettes ») */
  function rTijSharesMethod(body){
    var t = ensureTijara();
    var h = E("h2");
    h.textContent = tr("assisted.shares.method.title");
    body.appendChild(h);
    infoBox(body, tr("assisted.shares.method.hint"));

    var methods = [
      {value:"zakatableAssets", label: tr("assisted.shares.m.assets"),   badge: tr("assisted.badge.contemporain"), proof: tr("assisted.shares.m.assets.proof"),   field:"zakatableAssets"},
      {value:"dividends",       label: tr("assisted.shares.m.dividends"),badge: tr("assisted.badge.contemporain"), proof: tr("assisted.shares.m.dividends.proof"),field:"dividends"},
      {value:"fullValue",       label: tr("assisted.shares.m.full"),     badge: tr("assisted.badge.ihtiyat"),      proof: tr("assisted.shares.m.full.proof"),     field:"marketValue"}
    ];
    var wrap = E("div", "method-cards");
    methods.forEach(function(m, idx){
      var card = E("button", "method-card" + (t.shares.method === m.value ? " is-active" : "") + (idx === 0 ? " is-primary-opinion" : ""));
      card.type = "button";
      var badge = E("span", "choice-badge"); badge.textContent = m.badge; card.appendChild(badge);
      var title = E("strong"); title.textContent = m.label; card.appendChild(title);
      var proof = E("small", "method-proof"); proof.textContent = m.proof; card.appendChild(proof);
      card.addEventListener("click", function(){ t.shares.method = m.value; save(); renderStep(); });
      wrap.appendChild(card);
    });
    body.appendChild(wrap);

    /* Champ de saisie correspondant a la methode choisie */
    var chosen = methods.filter(function(m){ return m.value === t.shares.method; })[0];
    if(chosen){
      var fld = chosen.field;
      body.appendChild(numField("assisted.shares.amount",
        function(){ return t.shares[fld] || 0; },
        function(v){ t.shares[fld] = v; }
      ));
    }
  }

  /* rikaz.fork - Tresor decouvert vs extraction commerciale (Volet2 §4) */
  function rRikazFork(body){
    var r = ensureRikaz();
    var h = E("h2");
    h.textContent = tr("assisted.rikaz.q");
    body.appendChild(h);

    body.appendChild(choiceCards("rikaz_mode", [
      {value:"found",   label: tr("assisted.rikaz.found"),   hint: tr("assisted.rikaz.found.hint")},
      {value:"mining",  label: tr("assisted.rikaz.mining"),  hint: tr("assisted.rikaz.mining.hint")},
      {value:"unknown", label: tr("assisted.rikaz.unknown"), hint: tr("assisted.rikaz.unknown.hint")}
    ], r.mode, function(v){
      r.mode = v;
      /* Extraction = commerce : on active le domaine tijara si besoin */
      if(v === "mining") st().domains.tijara = true;
      save(); renderStep();
    }));

    if(r.mode === "mining") infoBox(body, tr("assisted.rikaz.mining.note"));
    if(r.mode === "unknown") warnBox(body, tr("assisted.rikaz.unknown.note"));
  }

  /* rikaz.value - Valeur du tresor -> 20 % immediat */
  function rRikazValue(body){
    var r = ensureRikaz();
    var h = E("h2");
    h.textContent = tr("assisted.rikaz.value.title");
    body.appendChild(h);
    infoBox(body, tr("assisted.rikaz.value.note"));
    body.appendChild(numField("assisted.rikaz.value.amount",
      function(){ return r.value || 0; },
      function(v){ r.value = v; }
    ));
  }

  /* arrears.q - Zakat en retard : annee par annee (Volet2 §5) */
  function rArrearsQ(body){
    var a = ensureArrears();
    yesNoGateway(body, "assisted.arrears.q", "arrears.has", function(detail){
      a.has = true;
      infoBox(detail, tr("assisted.arrears.note"));

      /* Annees selectionnables : de l'annee courante -1 vers le passe */
      var nowY = new Date().getFullYear();
      var years = [];
      for(var y = nowY - 1; y >= nowY - 20; y--){ years.push(y); }
      var hij = ZU.RULES.nisabHistory.hijri;

      listBlock(detail, null, a.years,
        function(card, item){
          var yWrap = E("div", "g-field");
          var yLab = E("label"); yLab.textContent = tr("assisted.arrears.year");
          yWrap.appendChild(yLab);
          var opts = years.map(function(y){ return {value:String(y), label: hij[y] ? (y + " / " + hij[y]) : String(y)}; });
          var ySel = selectEl(opts, String(item.year || years[0]), function(v){ item.year = +v; save(); });
          yWrap.appendChild(ySel);
          card.appendChild(yWrap);

          card.appendChild(numField("assisted.arrears.base",
            function(){ return item.base || 0; },
            function(v){ item.base = v; }
          ));
        },
        function(){ return {year: years[0], base: 0}; }
      );
    });
    if(gw["arrears.has"] === false) a.has = false;
  }

  /* ==================== RECAPITULATIF ==================== */

  function rDone(body){
    var h = E("h2");
    h.textContent = tr("assisted.done.title");
    body.appendChild(h);

    var p = E("p");
    p.textContent = tr("assisted.done.text");
    body.appendChild(p);

    var d = st().domains;
    var summary = E("div", "done-summary");
    var c = " " + cur();

    if(d.tijara){
      var t = ensureTijara();
      var stocks = (t.stocks || []).reduce(function(s,x){ return s + pos(x && x.value); }, 0);
      var prod = t.production || {};
      var production = pos(prod.rawMaterials) + pos(prod.workInProgress) + pos(prod.finishedGoods);
      var cash = t.cash || {};
      var cashTotal = pos(cash.cashRegister) + pos(cash.bankAccount) + pos(cash.checks);
      var re = t.realEstateSale || {};
      var immo = pos(re.land) + pos(re.finished) + pos(re.wip);

      var sec = E("div", "done-section");
      var sh = E("h3");
      sh.textContent = tr("assisted.domain.commerce");
      sec.appendChild(sh);
      if(stocks > 0)        sec.appendChild(summaryLine(tr("assisted.done.stock"), money(stocks) + c));
      if(production > 0)    sec.appendChild(summaryLine(tr("assisted.done.prod"), money(production) + c));
      sec.appendChild(summaryLine(tr("assisted.done.cash"), money(cashTotal) + c));
      if(immo > 0)          sec.appendChild(summaryLine(tr("assisted.done.immo"), money(immo) + c));
      if(pos(t.annualRentals) > 0) sec.appendChild(summaryLine(tr("assisted.done.rentals"), money(t.annualRentals) + c));
      if(t.shares && t.shares.has){
        var sv = ZU.engine.shares({ has:true, intent:t.shares.intent, method:t.shares.method,
          marketValue:t.shares.marketValue, zakatableAssets:t.shares.zakatableAssets,
          dividends:t.shares.dividends, companyPaysZakat:t.shares.companyPaysZakat });
        if(sv.excluded) sec.appendChild(summaryLine(tr("assisted.done.shares"), tr("assisted.shares.excluded")));
        else if(sv.base > 0) sec.appendChild(summaryLine(tr("assisted.done.shares"), money(sv.base) + c));
      }
      if(t.soleOwner === false && pos(t.sharePercent) < 100)
        sec.appendChild(summaryLine(tr("assisted.done.share"), pos(t.sharePercent) + " %"));
      summary.appendChild(sec);
    }

    if(d.anam){
      var a = ensureAnam();
      var sec2 = E("div", "done-section");
      var sh2 = E("h3");
      sh2.textContent = tr("assisted.domain.livestock");
      sec2.appendChild(sh2);
      if(a.mode === "saima"){
        sec2.appendChild(summaryLine(tr("anam.camels"), String(Math.floor(pos(a.camels)))));
        sec2.appendChild(summaryLine(tr("anam.cattle"), String(Math.floor(pos(a.cattle)))));
        sec2.appendChild(summaryLine(tr("anam.sheep"), String(Math.floor(pos(a.sheepGoats)))));
      } else if(a.mode === "trade"){
        sec2.appendChild(summaryLine(tr("assisted.done.trade"), money(a.tradeValue || 0) + c));
      } else {
        var indTotal = pos(a.industrialAnimals) + pos(a.industrialProducts);
        sec2.appendChild(summaryLine(tr("assisted.done.trade"), money(indTotal) + c));
      }
      summary.appendChild(sec2);
    }

    if(d.zuru){
      var z = ensureZuru();
      var sec3 = E("div", "done-section");
      var sh3 = E("h3");
      sh3.textContent = tr("assisted.domain.agriculture");
      sec3.appendChild(sh3);
      if(z.produceType === "perishable" && z.school === "jumhur"){
        sec3.appendChild(summaryLine(tr("assisted.done.perish"), money(z.perishableRevenue || 0) + c));
      } else {
        var totalKg = (z.crops || []).reduce(function(s,cr){ return s + pos(cr.quantityKg); }, 0);
        sec3.appendChild(summaryLine(tr("assisted.done.crops"), money(totalKg) + " " + tr("zuru.kg")));
      }
      sec3.appendChild(summaryLine(tr("assisted.done.school"), z.school === "hanafi" ? tr("assisted.zuru.hanafi") : tr("assisted.zuru.jumhur")));
      summary.appendChild(sec3);
    }

    if(d.rikaz){
      var r = ensureRikaz();
      if(r.mode === "found"){
        var sec4 = E("div", "done-section");
        var sh4 = E("h3"); sh4.textContent = tr("assisted.domain.rikaz"); sec4.appendChild(sh4);
        sec4.appendChild(summaryLine(tr("assisted.rikaz.value.title"), money(r.value || 0) + c));
        summary.appendChild(sec4);
      }
    }

    var ar = ensureArrears();
    if(ar.has && (ar.years || []).length){
      var sec5 = E("div", "done-section");
      var sh5 = E("h3"); sh5.textContent = tr("assisted.arrears.q"); sec5.appendChild(sh5);
      sec5.appendChild(summaryLine(tr("assisted.arrears.count"), String(ar.years.length)));
      summary.appendChild(sec5);
    }

    body.appendChild(summary);
    /* Pas de bouton ici : le bouton de navigation "Voir mes résultats"
       (assisted.finish) joue déjà ce rôle — évite le doublon. */
  }

  function summaryLine(label, value){
    var row = E("div", "summary-line");
    var lbl = E("span", "summary-label");
    lbl.textContent = label;
    var val = E("span", "summary-value");
    val.textContent = String(value);
    row.appendChild(lbl);
    row.appendChild(val);
    return row;
  }

  /* ==================== RENDERER MAP ==================== */

  var RENDERERS = {
    "intro":            rIntro,
    "domain":           rDomain,
    "tij.profile":      rTijProfile,
    "tij.hawl":         rTijHawl,
    "tij.nisab":        rTijNisab,
    "tij.stock.q":      rTijStockQ,
    "tij.prod.q":       rTijProdQ,
    "tij.immo":         rTijImmo,
    "tij.cash":         rTijCash,
    "tij.recv.q":       rTijRecvQ,
    "tij.debt.q":       rTijDebtQ,
    "tij.debt.method":  rTijDebtMethod,
    "tij.debt.list":    rTijDebtList,
    "tij.crypto.q":     rTijCryptoQ,
    "tij.riba.q":       rTijRibaQ,
    "tij.realestate":   rTijRealEstate,
    "tij.rentals":      rTijRentals,
    "tij.deadstock.q":  rTijDeadstockQ,
    "anam.fork":        rAnamFork,
    "anam.trade":       rAnamTrade,
    "anam.industrial":  rAnamIndustrial,
    "anam.grazing":     rAnamGrazing,
    "anam.cond":        rAnamCond,
    "anam.camels":      rAnamCamels,
    "anam.cattle":      rAnamCattle,
    "anam.sheep":       rAnamSheep,
    "zuru.type":        rZuruType,
    "zuru.school":      rZuruSchool,
    "zuru.perish":      rZuruPerish,
    "zuru.crops":       rZuruCrops,
    "zuru.sold.q":      rZuruSoldQ,
    "zuru.buyer":       rZuruBuyer,
    "tij.partner":      rTijPartner,
    "tij.shares.q":     rTijSharesQ,
    "tij.shares.method":rTijSharesMethod,
    "rikaz.fork":       rRikazFork,
    "rikaz.value":      rRikazValue,
    "arrears.q":        rArrearsQ,
    "done":             rDone
  };

  /* ==================== MAIN RENDER ==================== */

  function renderStep(){
    steps = buildSteps();
    if(steps.indexOf(currentStep) < 0) currentStep = steps[0];

    var body = byId("guidedBody");
    if(!body) return;
    body.innerHTML = "";

    var renderer = RENDERERS[currentStep] || rIntro;
    try {
      renderer(body);
    } catch(e) {
      console.error("Erreur rendu etape " + currentStep + ":", e);
      var err = E("p");
      err.textContent = "Erreur: " + e.message;
      body.appendChild(err);
    }

    var i = steps.indexOf(currentStep);
    var bar = byId("guidedBar");
    if(bar) bar.style.width = Math.round((i + 1) / steps.length * 100) + "%";

    var stepNum = byId("guidedStepNum");
    if(stepNum) stepNum.textContent = (i + 1) + " / " + steps.length;

    var back = byId("guidedBack");
    if(back){
      back.textContent = tr("assisted.prev");
      back.disabled = (i === 0);
    }

    var next = byId("guidedNext");
    if(next){
      next.textContent = (currentStep === "done") ? tr("assisted.finish") : tr("assisted.next");
      next.disabled = (currentStep === "tij.profile" && gw.conformityBlocked === true);
    }
  }

  /* ==================== NAVIGATION ==================== */

  function go(dir){
    steps = buildSteps();
    var i = steps.indexOf(currentStep);

    if(currentStep === "done" && dir > 0){
      if(ZU.navTo) ZU.navTo("results");
      return;
    }

    if(dir > 0){
      /* au moins un domaine choisi */
      if(currentStep === "domain"){
        var d = st().domains;
        if(!d.tijara && !d.anam && !d.zuru && !d.rikaz){
          if(ZU.toast) ZU.toast(tr("assisted.domain.need"));
          return;
        }
      }
      /* filtre de conformite (mots-cles haram) */
      if(currentStep === "tij.profile" && gw.conformityBlocked === true){
        if(ZU.toast) ZU.toast(tr("assisted.conformity.error"));
        return;
      }
      /* la methode de traitement des dettes DOIT etre choisie (PRD §4.4) */
      if(currentStep === "tij.debt.method"){
        var t = ensureTijara();
        if(t.debtMethod !== "A" && t.debtMethod !== "B" && t.debtMethod !== "C"){
          if(ZU.toast) ZU.toast(tr("assisted.debt.method.need"));
          return;
        }
      }
      /* actions long terme : la methode de calcul DOIT etre choisie (Volet2 §3) */
      if(currentStep === "tij.shares.method"){
        var ts = ensureTijara();
        var mm = ts.shares && ts.shares.method;
        if(mm !== "zakatableAssets" && mm !== "dividends" && mm !== "fullValue"){
          if(ZU.toast) ZU.toast(tr("assisted.shares.method.need"));
          return;
        }
      }
      /* rikaz : une option doit etre choisie */
      if(currentStep === "rikaz.fork"){
        var rr = ensureRikaz();
        if(!rr.mode){ if(ZU.toast) ZU.toast(tr("assisted.rikaz.need")); return; }
      }
    }

    i = Math.max(0, Math.min(steps.length - 1, i + dir));
    currentStep = steps[i];
    renderStep();
    var body = byId("guidedBody");
    if(body) body.scrollIntoView({behavior:"smooth", block:"start"});
  }

  /* ==================== INIT ==================== */

  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    initGateways();

    var back = byId("guidedBack");
    var next = byId("guidedNext");

    if(back) back.addEventListener("click", function(){ go(-1); });
    if(next) next.addEventListener("click", function(){ go(1); });

    renderStep();

    document.addEventListener("zu:view", function(e){
      if(e.detail === "guided") renderStep();
    });
    document.addEventListener("zu:lang", function(){
      var gv = document.querySelector("[data-view-section=\"guided\"]");
      if(gv && !gv.hidden) renderStep();
    });
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
