/* ============================================================
   Zakat Universelle — DOMAINE B : Élevage / An'âm (Bloc 4)
   Fork sâ'ima/négoce, conditions, saisie, résultat en têtes.
   Tables : moteur ZU.engine (Sahih al-Bukhârî 1454).
   ============================================================ */
(function(){
  "use strict";
  var ZU = window.ZU || {};
  if(!ZU.state) return;


  /* Contrôleur de saisie retiré avec le Mode complet ; ne reste que l'i18n
     (réutilisé par le mode guidé et la vue Résultats). Saisie élevage = Bloc 3 du plan. */
  function init(){
    /* i18n centralisé dans src/i18n-texts.js */
    if(ZU.applyLang) ZU.applyLang(ZU.state.lang);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
