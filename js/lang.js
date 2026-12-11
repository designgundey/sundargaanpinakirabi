/* Loaded in the <head> of every page, before anything is drawn.
   1. Sets the language at once, so the page never shows both languages for a moment.
   2. Adds html.sg-ready after 1.8 s at the latest (js/site.js adds it sooner, once the page is ready), so a page can never stay hidden.

   BN_LIVE: Bengali is switched off for now. The EN | বাংলা switch stays in the top bar, but pressing বাংলা shows "Coming soon" and the
   site stays in English. Set BN_LIVE to true when the Bengali text has been checked. */
(function () {
  var BN_LIVE = false;
  var d = document.documentElement, lang = 'en';
  try { if (BN_LIVE && localStorage.getItem('sg-lang') === 'bn') lang = 'bn'; } catch (e) {}
  window.SG_BN_LIVE = BN_LIVE;
  d.setAttribute('data-lang', lang);
  setTimeout(function () { d.classList.add('sg-ready'); }, 1800);
})();
