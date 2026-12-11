/* Sundargaan: one language at a time, English or Bengali (the EN | বাংলা switch in the top bar).
   - English: every Bengali text on the site is hidden.
   - Bengali: where an English text has a Bengali twin next to it (class "bn"), only the Bengali shows;
     interface words and headings are translated from the list below; numbers turn into Bengali digits.
   The choice is remembered for the next visit (localStorage "sg-lang"). Translations: Sundargaan team to review. */
(function () {
  var KEY = 'sg-lang', root = document.documentElement;
  var BN = {
    // top bar, menu, search
    'Search': 'খুঁজুন', 'Search Sundargaan': 'সুন্দরগানে খুঁজুন', 'Sundargaan': 'সুন্দরগান', 'Artists': 'শিল্পী', 'People': 'মানুষ', 'Songs': 'গান',
    'About': 'আমাদের কথা', 'Directory': 'নির্দেশিকা', 'Donate': 'সমর্থন করুন', 'Support': 'সমর্থন করুন', 'Menu': 'মেনু', 'Close': 'বন্ধ করুন',
    'Search songs, singers, the archive and pages.': 'গান, শিল্পী আর পাতা খুঁজুন।',
    // home
    'Meet the artists': 'শিল্পীদের সঙ্গে আলাপ', 'Apply for an audition': 'অডিশনের জন্য আবেদন',
    'Know the artist': 'শিল্পীকে জানুন', 'Village': 'গ্রাম', 'Block': 'ব্লক', 'Coming soon': 'শীঘ্রই আসছে', 'Ways to support the artists of the Sundarbans are on their way. Thank you for wanting to help.': 'সুন্দরবনের শিল্পীদের পাশে দাঁড়ানোর উপায় শীঘ্রই আসছে। সাহায্য করতে চাওয়ার জন্য ধন্যবাদ।', 'Surveyed and recorded artists': 'সমীক্ষায় পাওয়া ও রেকর্ড করা শিল্পী', 'Every panchayat with two counts: the folk artists the survey found there, and the artists recorded so far.': 'প্রতিটি পঞ্চায়েতের দুটি সংখ্যা: সমীক্ষায় সেখানে পাওয়া লোকশিল্পী, আর এখন পর্যন্ত রেকর্ড করা শিল্পী।', 'Surveyed': 'সমীক্ষায় পাওয়া', 'Recorded': 'রেকর্ড করা', 'Featured artists of the day': 'আজকের বিশেষ শিল্পী', 'Surveyed artists': 'সমীক্ষায় পাওয়া শিল্পী', 'Recorded artists': 'রেকর্ড করা শিল্পী', 'Singing for': 'গাইছেন',
    'Our philosophy': 'আমাদের ভাবনা', 'The song belongs to the people who sing it.': 'গান তাঁদেরই, যাঁরা গান গেয়ে চলেন।',
    'Art': 'শিল্প', 'Livelihood': 'জীবিকা', 'Community': 'সমাজ', 'At cost': 'খরচের দামে',
    'The voices of the delta': 'বদ্বীপের কণ্ঠস্বর', 'Meet all the artists →': 'সব শিল্পীকে দেখুন →',
    'Artist Directory': 'শিল্পী নির্দেশিকা', '19 blocks, 181 panchayats': '১৯টি ব্লক, ১৮১টি পঞ্চায়েত', 'Open the directory →': 'নির্দেশিকা খুলুন →',
    'Search a block or a panchayat': 'ব্লক বা পঞ্চায়েত খুঁজুন', 'Take me to a block': 'একটি ব্লকে নিয়ে চলুন',
    // about
    'Who we are': 'আমরা কারা', 'A living archive of the delta': 'বদ্বীপের এক জীবন্ত সংগ্রহশালা', 'The people behind the mission': 'এই কাজের মানুষেরা',
    'Made together': 'একসঙ্গে গড়া', 'Co-Creators': 'সহ-নির্মাতা', 'How Sundargaan runs': 'সুন্দরগান কীভাবে চলে', 'Want to be part of this?': 'এই কাজে যুক্ত হতে চান?',
    'Mangroves in the Sundarbans, despite incessant tides, hold the soil together, creating a unique landscape. Songs rooted to life in the Sundarbans hold people together.': 'সুন্দরবনের ম্যানগ্রোভ অবিরাম জোয়ারের মধ্যেও মাটিকে ধরে রাখে, গড়ে তোলে এক অনন্য ভূদৃশ্য। সুন্দরবনের জীবনে শিকড় গাঁথা গান মানুষকে একসঙ্গে ধরে রাখে।',
    'Read full profile': 'পুরো পরিচয় পড়ুন',
    // artists
    'Voices rise from soil and everyday life, carrying memories across generations. Meet the people behind the songs.': 'মাটি আর রোজকার জীবন থেকে উঠে আসে কণ্ঠ, প্রজন্ম পেরিয়ে বয়ে আনে স্মৃতি। গানের পেছনের মানুষদের জানুন।',
    'Know their story': 'তাঁদের গল্প জানুন', 'All': 'সব', 'Their story': 'তাঁদের গল্প', 'Life in the delta': 'বদ্বীপের জীবন', 'Tradition': 'ধারা',
    '← All artists': '← সব শিল্পী', '← Directory': '← নির্দেশিকা', 'Previous artist': 'আগের শিল্পী', 'Next artist': 'পরের শিল্পী',
    // listen
    'The soul of the river: songs sung across the tidal villages of the delta. Choose a singer to hear their songs.': 'নদীর প্রাণ: বদ্বীপের জোয়ারভাটার গ্রামে গাওয়া গান। শিল্পী বেছে নিয়ে তাঁর গান শুনুন।',
    'Artist view': 'শিল্পী অনুযায়ী', 'All Songs': 'সব গান', 'Song genre': 'গানের ধারা', 'Search a song or singer': 'গান বা শিল্পী খুঁজুন',
    // directory
    'Blocks and panchayats': 'ব্লক ও পঞ্চায়েত', 'Block': 'ব্লক', 'The artists of the Sundarbans, block by block and panchayat by panchayat. Pick a block to see its panchayats on the islands below.': 'ব্লক ধরে, পঞ্চায়েত ধরে সুন্দরবনের শিল্পীরা। একটি ব্লক বেছে নিন, নিচের দ্বীপে তার পঞ্চায়েতগুলি দেখুন।', 'All blocks': 'সব ব্লক', 'Show all': 'সব দেখুন', 'No artists yet': 'এখনও কোনো শিল্পী নেই',
    'The Sundarbans block by block, and the artists, art forms and artefacts documented in each village.': 'ব্লক ধরে ধরে সুন্দরবন, আর প্রতিটি গ্রামে নথিভুক্ত শিল্পী ও শিল্পধারা।',
    'Hingalganj is the first block documented; more blocks will follow.': 'হিঙ্গলগঞ্জ প্রথম নথিভুক্ত ব্লক; আরও ব্লক আসছে।',
    'districts': 'জেলা', 'blocks': 'ব্লক', 'gram panchayats': 'গ্রাম পঞ্চায়েত',
    // footer
    'Explore': 'ঘুরে দেখুন', 'Join us': 'আমাদের সঙ্গে থাকুন', 'All songs': 'সব গান', 'Support the artists': 'শিল্পীদের পাশে দাঁড়ান',
    'Every gift goes to the folk singers of the Sundarbans: their songs, their instruments and their livelihood.': 'প্রতিটি দান যায় সুন্দরবনের লোকশিল্পীদের কাছে: তাঁদের গান, বাদ্যযন্ত্র আর জীবিকায়।',
    'singers': 'শিল্পী', 'songs': 'গান', 'blocks of the Sundarbans': 'সুন্দরবনের ব্লক', 'villages documented': 'নথিভুক্ত গ্রাম', 'of funds go to artists': 'অর্থ যায় শিল্পীদের কাছে',
    'Managed by': 'পরিচালনায়', 'Anchored by': 'পরিচালনায়', 'Cultural partner': 'সাংস্কৃতিক সহযোগী', 'Supported by': 'সহায়তায়', 'Design & Digital Infrastructure by': 'নকশা ও ডিজিটাল পরিকাঠামো', 'Reconnect with nature': 'প্রকৃতির সঙ্গে আবার যুক্ত হোন', 'Technology & digital infrastructure by': 'প্রযুক্তি ও ডিজিটাল পরিকাঠামো', 'Partnered and supported by': 'সহযোগিতা ও সমর্থনে',
    'The Eco Logical Foundation': 'দ্য ইকো লজিক্যাল ফাউন্ডেশন', 'Reconnect with nature.': 'প্রকৃতির সঙ্গে আবার যুক্ত হোন।', 'Embee and others': 'এমবি ও অন্যান্য',
    'Preserving and celebrating the living musical heritage of the Sundarbans. A digital sanctuary where memories of soil and tide rise through song.': 'সুন্দরবনের জীবন্ত সংগীত-ঐতিহ্যের সংরক্ষণ ও উদ্‌যাপন। এক ডিজিটাল আশ্রয়, যেখানে মাটি আর জোয়ারের স্মৃতি গানে জেগে ওঠে।',
    'Coming soon': 'শীঘ্রই আসছে', 'Press play': 'চালু করুন', 'Songs of the Sundarbans': 'সুন্দরবনের গান'
  };
  var RULES = [
    [/^(\d+) years of singing$/, '$1 বছর ধরে গাইছেন'], [/^(\d+) years$/, '$1 বছর'], [/^(\d+) artists?$/, '$1 জন শিল্পী'],
    [/^\{(\d+)\} artists?$/, '{$1} জন শিল্পী'], [/^(\d+) panchayats$/, '$1টি পঞ্চায়েত'], [/^(\d+) singers$/, '$1 জন শিল্পী'], [/^(\d+) artists listed$/, '$1 জন শিল্পী']
  ];
  var DIG = '০১২৩৪৫৬৭৮৯';
  function digits(t) { return t.replace(/[0-9]/g, function (d) { return DIG[d]; }); }
  function tr(t) {
    var k = t.trim(); if (!k) return null;
    if (BN[k]) return BN[k];
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(k)) return digits(k.replace(RULES[i][0], RULES[i][1]));
    if (/^[\d\s.,/%{}·+-]+$/.test(k)) return digits(k);      // plain numbers: 38, 114, 60%, 2 / 37
    return null;
  }
  var SKIP = 'script,style,svg,textarea,code,[data-no-i18n]';
  function pass(node) {
    var bn = root.dataset.lang === 'bn';
    // elements that carry their whole Bengali version (data-bn), e.g. the home heading
    node.querySelectorAll && node.querySelectorAll('[data-bn]').forEach(function (el) {
      if (bn) { if (el.dataset.en == null) { el.dataset.en = el.innerHTML; el.innerHTML = el.dataset.bn; } }
      else if (el.dataset.en != null) { el.innerHTML = el.dataset.en; delete el.dataset.en; }
    });
    // English text that sits right before its Bengali twin: mark it, so each language hides the other
    node.querySelectorAll && node.querySelectorAll('.bn, [lang="bn"]').forEach(function (b) {
      if (b.closest('[data-no-i18n]') || b === root) return;
      var pe = b.previousElementSibling;                                  // a Bengali paragraph right after its English one
      if (pe && pe.tagName === b.tagName && /^(P|H[1-6]|DIV|DD|DT|LI|UL|OL)$/.test(b.tagName) && !pe.matches('.bn,[lang="bn"]')) { pe.classList.add('i18n-en'); return; }
      var p = b.previousSibling;
      if (p && p.nodeType === 3 && p.textContent.trim()) { var s = document.createElement('span'); s.className = 'i18n-en'; p.parentNode.insertBefore(s, p); s.appendChild(p); }
      else if (p && p.nodeType === 1 && !p.matches('.bn,[lang="bn"]') && !p.classList.contains('i18n-en') && p.textContent.trim() && b.parentNode.children.length === 2) p.classList.add('i18n-en');
    });
    // translate (or restore) the other English text
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), t, list = [];
    while ((t = w.nextNode())) list.push(t);
    list.forEach(function (n) {
      var el = n.parentNode; if (!el || el.closest(SKIP) || el.closest('.bn,.i18n-en,[data-bn]') || (el.closest('[lang="bn"]') && el.closest('[lang="bn"]') !== root)) return;
      if (bn) { if (n.__en == null) { var v = tr(n.textContent); if (v != null) { n.__en = n.textContent; n.textContent = n.textContent.replace(n.textContent.trim(), v); } } }
      else if (n.__en != null) { n.textContent = n.__en; n.__en = null; }
    });
    // placeholders
    node.querySelectorAll && node.querySelectorAll('input[placeholder]').forEach(function (i) {
      if (bn) { if (!i.dataset.phEn) { var v = tr(i.placeholder); if (v) { i.dataset.phEn = i.placeholder; i.placeholder = v; } } }
      else if (i.dataset.phEn) { i.placeholder = i.dataset.phEn; delete i.dataset.phEn; }
    });
  }
  // Bengali is off for now (BN_LIVE in js/lang.js): pressing বাংলা only shows "Coming soon"
  function comingSoon() {
    var dlg = document.getElementById('langSoon');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'donate-pop support-soon'; dlg.id = 'langSoon'; dlg.setAttribute('aria-labelledby', 'langSoonTitle'); dlg.setAttribute('data-no-i18n', '');
      dlg.innerHTML = '<div class="join-card sup-card"><button class="pop-close" type="button" aria-label="Close">×</button><h2 id="langSoonTitle">Coming soon</h2></div>';
      document.body.appendChild(dlg);
      dlg.querySelector('.pop-close').addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    }
    if (!dlg.open) dlg.showModal();
  }
  function set(lang) {
    if (lang === 'bn' && !window.SG_BN_LIVE) { comingSoon(); return; }
    root.dataset.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    pass(document.body);
    document.querySelectorAll('.lang-switch button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
  }
  var saved = 'en'; try { saved = localStorage.getItem(KEY) || 'en'; } catch (e) {}
  if (!window.SG_BN_LIVE) saved = 'en';                // a Bengali choice saved earlier is ignored while Bengali is off
  root.dataset.lang = saved;
  // the switch, in the top bar beside the menu button
  function addSwitch() {
    var right = document.querySelector('.nav .right'); if (!right || right.querySelector('.lang-switch')) return;
    right.insertAdjacentHTML('afterbegin', '<div class="lang-switch" role="group" aria-label="Language" data-no-i18n><button type="button" data-lang="en" aria-pressed="false">EN</button><button type="button" data-lang="bn" aria-pressed="false" lang="bn">বাংলা</button></div>');
    right.querySelector('.lang-switch').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.lang); });
  }
  function start() { addSwitch(); set(root.dataset.lang); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // content drawn later (cards, lists, page changes): run again on what is added
  var queued = 0;
  new MutationObserver(function (ms) {
    if (ms.every(function (m) { return [].every.call(m.addedNodes, function (n) { return n.nodeName === 'CANVAS' || n.nodeType === 3; }); })) return;   // the moving water, not new content
    clearTimeout(queued); queued = setTimeout(function () { addSwitch(); pass(document.body); }, 120);
  }).observe(document.body, { childList: true, subtree: true });
})();
