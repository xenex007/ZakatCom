/* ============================================================
   Zakat Universelle — JS Setup (Nouveau)
   Gestion multi-devise & Nisab adapté par pays
   ============================================================ */
(function(){
  "use strict";

  var ZU = window.ZU;

  /* ---------- Affiche le Nisab pour un pays sélectionné (MODIFIABLE) ---------- */
  function updateNisabDisplay(countryCode){
    var nisabEntry = ZU.getNisabForCountry(countryCode);
    var nisabText = document.getElementById('nisabText');
    var nisabSource = document.getElementById('nisabSource');
    var nisabInputField = document.getElementById('nisabInputField');
    var deviseLabel = document.getElementById('deviseLabel');
    var customCountryFields = document.getElementById('customCountryFields');

    if(nisabText){
      var label = ZU.state.lang === 'ar' ? nisabEntry.langAr : nisabEntry.langFr;
      nisabText.innerHTML = '<strong>' + label + ' (' + nisabEntry.devise + ')</strong>';
    }
    if(nisabSource){
      nisabSource.innerHTML = '<span style="font-weight: 500;">' + (ZU.t ? ZU.t('setup.reference') : 'Référence :') + '</span> ' + nisabEntry.source;
    }
    if(deviseLabel){
      deviseLabel.textContent = nisabEntry.devise;
    }
    if(nisabInputField){
      nisabInputField.value = nisabEntry.montant || '';
      nisabInputField.disabled = (countryCode === 'CUSTOM') ? false : false;  // Toujours activé pour modification
    }
    if(customCountryFields){
      customCountryFields.style.display = (countryCode === 'CUSTOM') ? 'block' : 'none';
    }
  }

  /* ---------- Initialisation du sélecteur de pays ---------- */
  function initSetupPage(){
    var setupSection = document.getElementById('setupSection');
    var countrySelect = document.getElementById('countrySelect');
    var setupContinueBtn = document.getElementById('setupContinueBtn');
    var nisabInputField = document.getElementById('nisabInputField');
    var customCountryFields = document.getElementById('customCountryFields');
    var customCountryName = document.getElementById('customCountryName');
    var customCurrencyCode = document.getElementById('customCurrencyCode');

    if(!setupSection || !countrySelect) return;

    // Restaure le pays sauvegardé
    countrySelect.value = ZU.state.setup.countryCode || 'DZA';
    updateNisabDisplay(countrySelect.value);

    // Mise à jour en temps réel du Nisab
    countrySelect.addEventListener('change', function(){
      ZU.state.setup.countryCode = this.value;
      updateNisabDisplay(this.value);
    });

    // Mise à jour Nisab saisie utilisateur (MODIFIABLE)
    if(nisabInputField){
      nisabInputField.addEventListener('input', function(){
        var customNisab = parseInt(this.value.replace(/[^0-9]/g,''), 10);
        if(isFinite(customNisab)){
          ZU.state.setup.customNisab = customNisab;
        }
      });
      nisabInputField.addEventListener('blur', function(){
        ZU.saveData();
      });
    }

    // Bouton continuer
    if(setupContinueBtn){
      setupContinueBtn.addEventListener('click', function(){
        var countryCode = ZU.state.setup.countryCode;
        var nisabValue = nisabInputField ? parseInt(nisabInputField.value.replace(/[^0-9]/g,''), 10) : 0;

        // Cas "Autre pays"
        if(countryCode === 'CUSTOM'){
          if(!customCountryName.value || !customCurrencyCode.value){
            alert('Merci de saisir le nom du pays et le code devise.');
            return;
          }
          ZU.state.setup.customCountry = customCountryName.value;
          ZU.state.setup.customCurrency = customCurrencyCode.value;
          ZU.state.params.currency = customCurrencyCode.value;
          ZU.state.params.nissab = nisabValue || 2800;  // Défaut Jumhûr
        } else {
          var nisabEntry = ZU.getNisabForCountry(countryCode);
          ZU.state.params.currency = nisabEntry.devise;
          // Utilise la saisie utilisateur si différente de la référence
          ZU.state.params.nissab = nisabValue || nisabEntry.montant;
        }

        // Marque setup comme complète
        ZU.state.setup.setupComplete = true;
        ZU.saveData();

        // Va à l'accueil
        ZU.navTo('home');
        ZU.toast('✅ Configuration enregistrée', 'success');
      });
    }

    // Affiche setup en premier si non complété
    if(!ZU.state.setup.setupComplete){
      ZU.navTo('setup');
    }
  }

  /* ---------- Écoute le changement de langue pour mettre à jour ---------- */
  document.addEventListener('zu:lang', function(){
    updateNisabDisplay(ZU.state.setup.countryCode);
  });

  /* ---------- Initialisation au chargement du DOM ---------- */
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', initSetupPage);
  } else {
    initSetupPage();
  }

})();
