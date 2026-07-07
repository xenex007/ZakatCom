/* ============================================================
   Zakat Universelle — DOMAINE C : Agriculture / Zurû' (Bloc 5)
   Récoltes (kg), irrigation 10/5/7,5 %, Nisab 5 wasq, pas de Hawl.
   Moteur : ZU.engine.zuru (Sahih Muslim 979 ; Coran 6:141).
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.state) return;


  /* Contrôleur de saisie retiré avec le Mode complet ; ne reste que l'i18n
     (réutilisé par le mode guidé et la vue Résultats). Saisie agriculture = Bloc 4 du plan. */
  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    if(ZU.applyLang) ZU.applyLang(ZU.state.lang);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
