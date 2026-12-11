/* Shared menu, search, footer and music player for every page. Change the menu here, once. */
(function () {
  var ICON = {
    play: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 1.2v9.6a.6.6 0 0 0 .92.5l7.4-4.8a.6.6 0 0 0 0-1L3.42.7a.6.6 0 0 0-.92.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1.5 1.4v9.2a.5.5 0 0 0 .8.4L8 6.6v4a.6.6 0 0 0 .6.6h1.2a.6.6 0 0 0 .6-.6V1.4a.6.6 0 0 0-.6-.6H8.6a.6.6 0 0 0-.6.6v4L2.3 1a.5.5 0 0 0-.8.4z" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 10.6L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M13.5 8h-11M7 3.5L2.5 8 7 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    full: '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M5 1.5H1.5V5M9 1.5h3.5V5M5 12.5H1.5V9M9 12.5h3.5V9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    up: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 7.5L6 4l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eq: '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>'
  };
  /* Where to follow and listen. Paste each page's address; an empty one shows just the name, not a link. */
  var SOCIAL = [
    ['Instagram', 'https://www.instagram.com/sundargaan2025/', 'social'],
    ['YouTube', '', 'social'],
    ['Facebook', '', 'social'],
    ['LinkedIn', '', 'social'],
    ['Bluesky', '', 'social'],
    ['Spotify', '', 'music'],
    ['Apple Music', '', 'music'],
    ['YouTube Music', '', 'music'],
    ['JioSaavn', '', 'music'],
    ['Amazon Music', '', 'music']
  ];
  // Small line icons for each platform (drawn in currentColor)
  var SOCIAL_ICON = {
    'Instagram': 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01',
    'YouTube': 'M2.5 8.5c0-2 1.2-3.3 3.2-3.4C7.5 5 9.700 5 12 5s4.500 0 6.300.1c2 .1 3.200 1.400 3.200 3.400v7c0 2-1.200 3.300-3.200 3.400-1.800.1-4 .1-6.300.1s-4.500 0-6.300-.1c-2-.1-3.200-1.400-3.200-3.400zM10 9v6l5-3z',
    'LinkedIn': 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 10.500V16M8 7.700v.01M11.500 16v-5.500M11.500 13a2.500 2.500 0 0 1 5 0v3',
    'Bluesky': 'M12 11.200C10.600 8.400 7 5.200 4.700 4.800 3.300 4.600 3 5.900 3.300 7.900c.400 2.400 2.400 3.200 4.500 3-2.400.500-3.400 1.900-2 3.500 2.300 2.500 4.900.600 6.200-2.300 1.300 2.900 3.900 4.800 6.200 2.300 1.400-1.600.400-3-2-3.500 2.100.200 4.100-.600 4.500-3 .300-2 0-3.300-1.400-3.100C17 5.200 13.400 8.400 12 11.200z',
    'Facebook': 'M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8z',
    'Spotify': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM7 9.5c3.500-1 7-.700 10 1M7.500 12.800c3-.800 6-.500 8.500.900M8 15.800c2.300-.600 4.600-.400 6.600.700',
    'Apple Music': 'M9 18V6l11-2.500v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 15.500a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM9 9.500l11-2.500',
    'YouTube Music': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM10.800 10v4l3.200-2z',
    'JioSaavn': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 13v-2M10.700 15V9M13.300 14v-4M16 12.500v-1',
    'Amazon Music': 'M10 14V5l8-1.500V12M10 14a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM18 12a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM4 18.500c4.500 2.300 11 2.300 16-.500M18 16.800l2 1.200-1.300 2'
  };
  function socialIcon(name) {
    return '<svg class="soc-ic" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="' + (SOCIAL_ICON[name] || '') +
      '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function socialLinks(cls, kind, only) {      // kind: 'social' or 'music' for one group only, nothing for all; only: a single entry
    return (only ? [only] : SOCIAL).filter(function (x) { return !kind || x[2] === kind; }).map(function (x) {
      return x[1] ? '<a class="' + cls + ' soc" href="' + x[1] + '" target="_blank" rel="noopener">' + socialIcon(x[0]) + x[0] + '</a>'
                  : '<span class="' + cls + ' soc unlinked" tabindex="0" data-tip="Coming soon">' + socialIcon(x[0]) + x[0] + '</span>';
    }).join('');
  }

  var MENU = [
    ['about.html', 'About', 'সুন্দরগান'],
    ['archive.html', 'Directory', 'আখড়া']
    // Hidden for now (user, 2026-12-10). Put it back to show U & Impact in the menu and footer again:
    // ['impact.html', 'U &amp; Impact', 'আমার গান : আপনার গান : সুন্দরগান']
  ];
  var here = location.pathname.split('/').pop() || 'index.html';
  // "away" = any page other than home; with "scrolled" it decides when the Home button shows
  function whereAmI() { document.body.classList.toggle('away', !/^(index\.html|2(\.html)?)?$/.test(location.pathname.split('/').pop())); }
  whereAmI();
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function label(g) { return g.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); }
  function clock(s) { if (!isFinite(s)) return ''; s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  // Portraits in img/artists have a small copy in img/artists/thumb for cards and lists; older online photos are resized by their host
  function photo(u, w, h) {
    if (u.indexOf('img/artists/') === 0) return w <= 320 ? u.replace('img/artists/', 'img/artists/thumb/') : u;
    return u.replace('/upload/', '/upload/c_fill,g_face,w_' + w + ',h_' + h + ',q_auto,f_auto/');
  }

  /* ---------- Data (loaded once, when first needed) ---------- */
  var songs = null, songsP = null, peopleP = null;
  // The full songs (songs/ folder) exist only where that folder is served, i.e. on the studio Mac.
  // On the deployed site they are not there, so the player falls back to the recordings that are
  // already hosted online for each artist (the "works" in artists-public.json).
  function load() {
    if (!songsP) songsP = fetch('data/songs.json').then(function (r) { return r.json(); }).then(function (d) {
      return fetch(d[0].file, { method: 'HEAD' }).then(function (r) {
        if (!r.ok || !/audio/.test(r.headers.get('content-type') || '')) throw 0;
        return d;
      }).catch(function () {
        return people().then(function (list) {
          var out = [];
          list.forEach(function (a) {
            (a.works || []).forEach(function (w) {
              out.push({ title: w.title, artist: a.name, artistBn: a.nameBn, genre: a.genre, village: a.village, image: a.image, file: w.url });
            });
          });
          return out.length ? out : d;
        });
      });
    }).then(function (d) { songs = d; return d; });
    return songsP;
  }
  function people() {
    if (!peopleP) peopleP = fetch('data/artists-public.json').then(function (r) { return r.json(); });
    return peopleP;
  }

  /* ---------- Menu and search ---------- */
  // The site has one colour theme: Kalo charcoal (css/pages.css, html[data-theme="kalo"]).
  function theme() {
    var root = document.documentElement;
    root.dataset.theme = 'kalo';
    root.classList.add('theme-alt');
  }
  theme();

  var nav = $('nav');
  if (nav) {
    nav.innerHTML =
      '<div class="left">' +
        // Home button (the Sundargaan logo): appears once you are away from the top of the home page (styled in css/pages.css)
        '<a class="home" href="index.html" aria-label="Sundargaan home" title="Home"><img class="home-mark" src="img/favicon.svg" alt="" width="64" height="64"><img class="home-full" src="img/sundargaan-logo.svg" alt="" width="395" height="302"></a>' +
        '<button class="find" id="searchBtn" aria-label="Search" aria-expanded="false" aria-controls="search"><span id="findIcon">' + ICON.search + '</span><span class="txt">Search</span></button>' +
      '</div>' +
      '<div class="right">' +
        '<button class="now-min" id="nowMin">Minimise' + ICON.back + '</button>' +
        '<button class="login" type="button" id="donateTop" aria-haspopup="dialog">Support</button>' +   // opens the donate popup; Log in is inside the menu
        '<button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span></button>' +
      '</div>' +
      '<ul id="menu">' + MENU.map(function (m) {
        return '<li><a href="' + m[0] + '"' + (m[0] === here ? ' aria-current="page"' : '') + '>' +
          m[1] + ' <span class="bn" lang="bn">' + m[2] + '</span></a></li>';
      }).join('') +
        // One menu item for both; it opens the Sign in window (js/members.js)
        '<li class="menu-donate"><a href="#" id="donateMenu">Support <span class="bn" lang="bn">সমর্থন করুন</span></a></li>' +   // opens the donate popup
        '<li class="menu-login" hidden><a href="archive.html#join">Login &amp; Signup <span class="bn" lang="bn">লগইন ও সাইন আপ</span></a></li>' +
      '</ul>' +
      '<div class="search-panel" id="search">' +
        '<input id="sgQ" type="search" placeholder="Search Sundargaan" aria-label="Search the whole site" autocomplete="off">' +
        '<button type="button" class="search-close" id="searchClose" aria-label="Close search"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>Close</span></button>' +
        '<p class="count" id="sgHint">Search songs, singers, the archive and pages.</p>' +
        '<ul class="songs mini" id="sgResults"></ul>' +
      '</div>';

    // The search box just says "Search" (no changing word)

    // "Log in" and "Sign up" in the menu open the Sign in window from js/members.js (its top-bar button is hidden)
    nav.querySelectorAll('.menu-login a').forEach(function (ml) { ml.addEventListener('click', function (e) {
      var acc = document.getElementById('accountBtn');
      if (!acc) return;                                   // no sign-in script on this page: follow the link
      e.preventDefault();
      if ($('burger').getAttribute('aria-expanded') === 'true') $('burger').click();
      acc.click();
    }); });

    // Donate now lives in the menu: close the menu, then open the same popup
    $('donateMenu').addEventListener('click', function (e) {
      e.preventDefault();
      if ($('burger').getAttribute('aria-expanded') === 'true') $('burger').click();
      $('donateTop').click();
    });
    // Donate popup from the top bar. The payment part comes from js/members.js (SGDonate), loaded on first use.
    // Support is not open yet: every Support button (top bar, menu, footer) shows "Coming soon".
    // Set SUPPORT_LIVE to true to open the real Support pop-up below.
    var SUPPORT_LIVE = false;
    $('donateTop').addEventListener('click', function () {
      if (!SUPPORT_LIVE) {
        var soon = $('supportSoon');
        if (!soon) {
          soon = document.createElement('dialog');
          soon.className = 'donate-pop support-soon'; soon.id = 'supportSoon'; soon.setAttribute('aria-labelledby', 'supportSoonTitle');
          soon.innerHTML = '<div class="join-card sup-card"><button class="pop-close" type="button" aria-label="Close">×</button>' +
            '<h2 id="supportSoonTitle">Coming soon</h2></div>';
          document.body.appendChild(soon);
          soon.querySelector('.pop-close').addEventListener('click', function () { soon.close(); });
          soon.addEventListener('click', function (e) { if (e.target === soon) soon.close(); });   // a click on the dim area closes it
        }
        if (!soon.open) soon.showModal();
        return;
      }
      var dlg = $('donatePop');
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.className = 'donate-pop'; dlg.id = 'donatePop'; dlg.setAttribute('aria-labelledby', 'donatePopTitle');
        // First the choice (an event, an artist, an initiative, or becoming a member); then the amount for that choice
        var OPT = [
          ['event', 'Support an event', 'A gathering, a performance or a festival in the villages', 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 13l2 2 4-4'],
          ['artist', 'Support an artist', 'Help a folk singer keep singing: their songs, instruments and livelihood', 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6'],
          ['initiative', 'Support an initiative', 'Such as a panchayat gurukul, where young people learn from the masters', 'M3 10l9-6 9 6M5 9.5V20h14V9.5M10 20v-5h4v5']
        ];
        dlg.innerHTML =
          '<div class="join-card sup-card">' +
            '<button class="pop-close" type="button" aria-label="Close">×</button>' +
            '<div class="sup-step sup-choose">' +
              '<div class="eyebrow">Support</div>' +
              '<h2 id="donatePopTitle">How would you like to support?</h2>' +
              '<div class="sup-options">' + OPT.map(function (o) {
                return '<button type="button" class="sup-opt" data-for="' + o[0] + '"><span class="sup-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="' + o[3] + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
                  '<span class="sup-txt"><b>' + o[1] + '</b><small>' + o[2] + '</small></span><i aria-hidden="true">↗</i></button>';
              }).join('') + '</div>' +
              '<div class="sup-member"><p>Or stay with Sundargaan all year round.</p><button type="button" class="btn sup-join">Become a member</button></div>' +
            '</div>' +
          '</div>' +
          '<form class="join-card sup-step sup-pay" novalidate hidden>' +
            '<button class="pop-close" type="button" aria-label="Close">×</button>' +
            '<button type="button" class="sup-back">← All ways to support</button>' +
            '<div class="eyebrow">Support</div>' +
            '<h2 class="sup-title">Support</h2>' +
            '<input type="hidden" name="purpose" value="">' +
            '<p class="join-lede">Your gift goes to the artists of the Sundarbans.</p>' +
            '<div class="chips join-amounts" aria-label="Amount in rupees">' +
              [500, 1000, 2500, 5000].map(function (n) {
                return '<button type="button" class="chip" aria-pressed="' + (n === 1000) + '" data-amount="' + n + '">₹' + n.toLocaleString('en-IN') + '</button>';
              }).join('') +
            '</div>' +
            '<label>Or another amount (₹)<input type="number" name="amount" min="50" step="50" inputmode="numeric" placeholder="1000"></label>' +
            '<div class="join-row"><button class="btn" type="submit">Support ₹1,000</button></div>' +
            '<p class="join-msg" role="status"></p>' +
          '</form>';
        document.body.appendChild(dlg);
        var choose = dlg.querySelector('.sup-card'), pay = dlg.querySelector('.sup-pay');
        dlg.querySelectorAll('.pop-close').forEach(function (x) { x.addEventListener('click', function () { dlg.close(); }); });
        dlg.addEventListener('close', function () { choose.hidden = false; pay.hidden = true; });          // next time, start at the choice again
        dlg.querySelectorAll('.sup-opt').forEach(function (o) {
          o.addEventListener('click', function () {
            pay.querySelector('.sup-title').textContent = o.querySelector('b').textContent;
            pay.querySelector('[name="purpose"]').value = o.dataset.for;
            choose.hidden = true; pay.hidden = false;
          });
        });
        dlg.querySelector('.sup-back').addEventListener('click', function () { choose.hidden = false; pay.hidden = true; });
        // Become a member: the sign-in window where there is one, otherwise the members' section of the Directory
        dlg.querySelector('.sup-join').addEventListener('click', function () {
          dlg.close();
          var acc = document.getElementById('accountBtn');
          if (acc) acc.click(); else location.href = 'archive.html#join';
        });
        dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // click outside the card closes it
        var wire = function () { SGDonate(pay); };
        if (window.SGDonate) wire();
        else { var sc = document.createElement('script'); sc.src = 'js/members.js'; sc.onload = wire; document.head.appendChild(sc); }
      }
      dlg.showModal();
    });

    var b = $('burger'), m = $('menu'), sb = $('searchBtn'), sp = $('search'), sq = $('sgQ');
    var show = function (what) {           // what: 'menu', 'search' or null
      m.classList.toggle('open', what === 'menu'); b.setAttribute('aria-expanded', what === 'menu');
      sp.classList.toggle('open', what === 'search'); sb.setAttribute('aria-expanded', what === 'search');
      document.body.style.overflow = what ? 'hidden' : '';
      document.body.classList.toggle('menu-open', what === 'menu');
      document.body.classList.toggle('search-open', what === 'search');
      if (what === 'search') { people(); if (!sq.value.trim()) suggest(); setTimeout(function () { sq.focus(); }, 60); }
    };
    b.addEventListener('click', function () { show(m.classList.contains('open') ? null : 'menu'); });
    sb.addEventListener('click', function () { show(sp.classList.contains('open') ? null : 'search'); });
    $('searchClose').addEventListener('click', function () { show(null); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) show(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(null); });

    // Search covers the whole site: pages, singers, songs and the archive
    var PAGES = [
      ['index.html', 'Home', 'Sundargaan songs of the Sundarbans mangroves rivers tide philosophy art livelihood community at cost'],
      ['about.html', 'About', 'who we are living archive cultural platform team people partners Pinaki Roy Eco Logical Foundation ELF Rabiul Islam Studio 1947 Iman Chakraborty Palash Mondal Sundarbaan Unayan Bhavan Abir Chakroborty mission Embee partners supporters hosted managed team সুন্দরগান'],
      ['archive.html', 'Artist Directory', 'directory blocks panchayats gram panchayat GP districts North South 24 Parganas map art forms artefacts instruments dhol khanjani dotara villages records documentation voices know the artist follow join us member login sign in donate donation আখড়া'],
      // ['impact.html', 'U & Impact', 'money funds donate support contribution transparency CSR corporate social responsibility emergency fund learning space panchayat festival artist retreat dotara voting awards pin code donor circle membership rates at cost overheads 60% artist support community culture Chorcha Kendra music festival Gurukul Academy insurance health streaming YouTube booking আমার গান আপনার গান'],
      ['listen.html', 'Listen', 'songs music play player all songs গান শুনুন'],
      ['audition.html', 'Audition', 'apply audition join new artist singer sign up register Google judges selection গান শোনান']
    ];
    var archiveP = null;
    function archive() {
      if (!archiveP) archiveP = fetch('data/archive-public.json').then(function (r) { return r.json(); });
      return archiveP;
    }
    function has(text, term) { return String(text || '').toLowerCase().indexOf(term) > -1; }
    function link(href, title, sub) {
      return '<li class="link"><a href="' + esc(href) + '"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></a></li>';
    }

    // Before anything is typed: something to listen to straight away
    function suggest() {
      load().then(function () {
        if (sq.value.trim()) return;
        var picks = songs.map(function (_, i) { return i; }).sort(function () { return Math.random() - .5; }).slice(0, 6);
        $('sgResults').innerHTML = '<li class="head">Listen now</li>' +
          '<li data-shuffle><button class="play" aria-label="Play all songs">' + ICON.play + '</button><span class="all-art">' + ICON.eq + '</span>' +
          '<div class="what"><b>Play all songs</b><span>' + songs.length + ' songs from the delta, in a random order</span></div></li>' +
          picks.map(function (i) { return row(songs[i], i); }).join('');
        $('sgHint').textContent = 'Search songs, singers, the archive and pages.';
        paint();
      });
    }

    sq.addEventListener('input', function () {
      var raw = sq.value.trim(), term = raw.toLowerCase(), out = $('sgResults'), hint = $('sgHint');
      if (!term) { suggest(); return; }
      Promise.all([load(), people(), archive(), fetch('data/blocks.json').then(function (x) { return x.json(); })]).then(function (r) {
        if (sq.value.trim() !== raw) return;          // a newer keystroke is already being handled
        var html = '', total = 0;
        function group(name, rows, extra) {
          if (!rows.length) return;
          total += rows.length;
          html += '<li class="head">' + name + ' · ' + rows.length + '</li>' + rows.slice(0, extra ? 6 : 8).join('') + (extra && rows.length > 6 ? extra : '');
        }
        group('Pages', PAGES.filter(function (p) { return has(p[1] + ' ' + p[2], term); }).map(function (p) {
          return link(p[0], p[1], 'Page');
        }));
        group('Singers', r[1].filter(function (a) {
          return has([a.name, a.nameBn, a.genre, a.village, a.villageBn, a.block, (a.instruments || []).join(' '), a.about].join(' '), term);
        }).map(function (a) {
          return '<li data-artist-row="' + esc(a.name) + '"><button class="play" aria-label="Play ' + esc(a.name) + '">' + ICON.play + '</button>' +
            '<img loading="lazy" src="' + esc(photo(a.image, 96, 96)) + '" alt="">' +
            '<div class="what"><b>' + esc(a.name) + '</b><span>' + esc(label(a.genre)) + ' · ' + esc(a.village) + ' <span class="bn" lang="bn">' + esc(a.nameBn) + '</span></span></div></li>';
        }));
        var found = [];
        r[0].forEach(function (s, i) { if (has(s.title + ' ' + s.artist + ' ' + s.artistBn + ' ' + s.genre, term)) found.push(row(s, i)); });
        group('Songs', found);
        // Directory: blocks and gram panchayats, with how many artists the survey found and how many are recorded, shown right here
        var places = [], surveyed = {};
        r[2].forEach(function (x) { surveyed[x.l] = (surveyed[x.l] || 0) + 1; });
        function recorded(gp) { return r[1].filter(function (a) { return a.gp === gp; }).length; }
        function info(title, sub) { return '<li class="rec"><div class="what"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></div></li>'; }
        r[3].forEach(function (b) {
          if (has(b.block, term)) places.push(info(b.block + ' block', b.district + ' \u00b7 ' + b.panchayats.length + ' gram panchayats'));
          b.panchayats.forEach(function (p) {
            if (!has(p, term)) return;
            var sv = surveyed[p] || 0, rc = recorded(p);
            places.push(info(p, 'Panchayat \u00b7 ' + b.block + ' block \u00b7 ' + sv + ' surveyed \u00b7 ' + rc + ' recorded'));
          });
        });
        // Archive: the people, art forms and artefacts documented in the survey (data/archive-public.json), by name, art form or place
        var rec = [];
        r[2].forEach(function (x) { if (has([x.t, x.s, x.l, x.c].join(' '), term)) rec.push(info(x.t, [x.c, x.s, x.l].filter(Boolean).join(' \u00b7 '))); });
        group('Archive', rec);
        group('Directory', places);
        out.innerHTML = html;
        hint.textContent = total ? total + (total === 1 ? ' result' : ' results') : 'Nothing found for "' + raw + '".';
        paint();
      });
    });
    $('sgResults').addEventListener('click', function (e) { if (e.target.closest('li:not(.head):not(.rec)')) show(null); });   // information rows stay open
  }

  // After the first scroll the top bar becomes a pill (styled in css/pages.css)
  var pill = function () { document.body.classList.toggle('scrolled', window.scrollY > 30); };
  addEventListener('scroll', pill, { passive: true }); pill();

  /* ---------- Footer ---------- */
  var footer = $('footer');
  // One footer partner: logo (or lettered badge), then role and name on two lines
  function credit(href, logo, letters, role, name, tagline) {
    var out = /^https?:/.test(href);
    return '<a class="credit" href="' + href + '"' + (out ? ' target="_blank" rel="noopener"' : '') + '>' +
      '<span class="credit-logo">' + (logo ? '<img src="' + logo + '" alt="">' : '<span>' + letters + '</span>') + '</span>' +
      '<span class="credit-text"><small>' + role + '</small><b>' + name + '</b>' + (tagline ? '<em class="credit-tag">' + tagline + '</em>' : '') + '</span></a>';
  }

  if (footer) {
    // River video behind the footer at 20% opacity. It only loads when the footer comes near the screen.
    footer.innerHTML = '<video class="foot-video" muted loop playsinline preload="none" poster="media/hero-water.jpg" aria-hidden="true" tabindex="-1"></video>' +
      '<div class="foot-faces" id="footFaces"></div>' +          // the artists, small round portraits in a row along the footer's top edge
      '<div class="wrap">' +
      '<div class="foot-top">' +
        '<div class="foot-brand">' +
          '<a class="foot-logo" href="index.html"><img src="img/sundargaan-logo.svg" alt="Sundargaan সুন্দরগান" width="395" height="302"></a>' +
          '<p class="foot-copy">© 2026 Sundargaan</p>' +
        '</div>' +
        // One "Explore" list: the menu pages, then all songs
        '<nav class="foot-col foot-links" aria-label="Explore"><h4>Explore</h4>' + MENU.map(function (m) {
          return '<a href="' + m[0] + '">' + m[1] + '</a>';
        }).join('') +
          '<a href="listen.html?view=songs">All songs</a>' +      // "Singers" and "Know the artists" went to the same page as Artists, so they are not repeated
        '</nav>' +
        '<div class="foot-col foot-join"><h4>Join us</h4>' +
          // the links (not LinkedIn) in three even columns
          '<div class="foot-join-cols">' + (function () {
            var all = SOCIAL.filter(function (x) { return x[0] !== 'LinkedIn'; }).map(function (x) { return socialLinks('', null, x); }), cut = [0, Math.ceil(all.length / 3), Math.ceil(all.length / 3) + Math.floor((all.length - Math.ceil(all.length / 3)) / 2), all.length];
            return [0, 1, 2].map(function (i) { return '<div>' + all.slice(cut[i], cut[i + 1]).join('') + '</div>'; }).join('');
          })() + '</div>' +
        '</div>' +
        // Just the Support button (it opens the same support pop-up as the menu)
        '<div class="foot-support"><button type="button" class="foot-donate-btn" id="footDonate">Support <span class="btn-arr" aria-hidden="true"><svg viewBox="0 0 12 12" width="12" height="12"><path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button></div>' +
      '</div>' +
      // The three partners: logo on the left; their role on the first line, the name on the second.
      // ELF and Embee show a lettered badge until their logo files are added to img/partners/.
      '<div class="foot-cta" id="footCta" hidden></div>' +           // a page can put its closing call here (the Impact page does)
      // All four partners in one row: Cultural partner, Managed by, Technology, Partnered and supported by
      '<div class="foot-credits foot-credits4">' +
        credit('about.html#team', 'img/partners/tridhara.png', '', 'Cultural partner', 'Tridhara', 'Kalitala, Sundarbans') +
        credit('about.html#team', 'img/partners/elf-light.svg', '', 'Anchored by', 'The Eco Logical Foundation') +
        credit('https://1947.io', 'img/partners/studio-1947.svg', '', 'Design &amp; Digital Infrastructure by', 'Studio 1947') +
        credit('about.html#team', 'img/partners/embee.svg', '', 'Supported by', 'Embee') +
      '</div>' +
      // While music plays and the footer is in view: one play/pause button in the centre, the spectrum edge to edge behind it
      '<div class="foot-music" aria-hidden="false"><canvas class="foot-wave" id="footWave" aria-hidden="true"></canvas>' +
        '<span class="foot-boat" aria-hidden="true"></span>' +       // the country boat sails on top of the water as the song goes on
        '<div class="foot-ctl">' +
          '<button type="button" class="foot-step flip" id="footPrev" aria-label="Previous song">' + ICON.next + '</button>' +
          '<button type="button" class="foot-play" id="footPlay" aria-label="Play">' + ICON.play + '</button>' +
          '<button type="button" class="foot-step" id="footNext" aria-label="Next song">' + ICON.next + '</button>' +
        '</div></div>' +
      '<div class="foot-base">' +                                   // bottom line: copyright and back to top
        '<span aria-hidden="true"></span>' +                         // (the © line now sits under the footer description)
        '<a href="#" id="toTop" class="to-top" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
      '</div>' +
      '</div>';
  }

  if (footer) {
    var fp = $('footPlay'); if (fp) { footer.appendChild(fp.closest('.foot-music'));
      // the controls sit in the copyright line itself: © on the left, controls in the centre, Back to top on the right
      // (the controls stay on the water, centred on the dotted song line; Back to top joins them at the right)
      var tt = $('toTop'); if (tt) fp.closest('.foot-music').appendChild(tt);
      // The footer controls always run through the whole collection, whichever list the song was started from
      var whole = function (d) { load().then(function () {
        var all = songs.map(function (_, n) { return n; });
        if (now < 0) { play(d > 0 ? 0 : all.length - 1, all); return; }
        play((now + d + all.length) % all.length, all);
      }); };
      // The song's progress: a gradient line along the very bottom edge of the footer (press it to jump)
      var fpr = document.createElement('div'); fpr.className = 'foot-prog'; fpr.innerHTML = '<b></b>'; footer.appendChild(fpr);
      fpr.addEventListener('click', function (ev) {
        var r = fpr.getBoundingClientRect();
        if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * audio.duration;
      });
      // Drag the boat along the water to move through the song
      var boat = footer.querySelector('.foot-boat'), lane = footer.querySelector('.foot-music');   // (not called "water": that is the drawing function)
      if (boat && lane) {
        var at = function (ev) { var r = lane.getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); };
        boat.addEventListener('pointerdown', function (ev) {
          if (!audio.duration) return;
          ev.preventDefault(); try { boat.setPointerCapture(ev.pointerId); } catch (e) {} dragging = true; boat.classList.add('dragging');
        });
        boat.addEventListener('pointermove', function (ev) {
          if (!dragging) return;
          document.documentElement.style.setProperty('--sg-p', at(ev).toFixed(4));
        });
        var drop = function (ev) {
          if (!dragging) return;
          dragging = false; boat.classList.remove('dragging');
          if (audio.duration) audio.currentTime = at(ev) * audio.duration;
        };
        boat.addEventListener('pointerup', drop); boat.addEventListener('pointercancel', drop);
      }
      $('footPrev').addEventListener('click', function () { whole(-1); });
      $('footNext').addEventListener('click', function () { whole(1); }); fp.addEventListener('click', function () { toggle(); }); }   // sits on the footer itself, full width
    var fd = $('footDonate'); if (fd) fd.addEventListener('click', function () { var t = $('donateTop'); if (t) t.click(); });
    // Fill the row of artist faces at the top of the footer (monochrome; each opens that artist's story)
    people().then(function (list) {
      var row = $('footFaces'); if (!row) return;
      var faces = list.filter(function (a) { return a.image; });
      // Repeat the faces so the chain runs from the left edge of the screen to the right on any width
      var face = function (a, copy) {
        return '<a class="foot-face" href="artists.html?artist=' + encodeURIComponent(a.name) + '" data-name="' + esc(a.name) + '"' +
          (copy ? ' aria-hidden="true" tabindex="-1"' : ' aria-label="' + esc(a.name) + '"') + '>' +
          '<img loading="lazy" src="' + esc(photo(a.image, 120, 120)) + '" alt=""></a>';
      };
      row.innerHTML = faces.map(function (a) { return face(a, true); }).join('') + faces.map(function (a) { return face(a, false); }).join('') + faces.map(function (a) { return face(a, true); }).join('');
      // Biggest in the middle of the screen, getting smaller towards both edges
      var all = row.children, sizeFaces = function () {
        if (!row.isConnected) { removeEventListener('resize', sizeFaces); return; }
        var big = innerWidth > 600 ? 56 : 42, small = innerWidth > 600 ? 22 : 18, half = innerWidth / 2;
        var c = (all.length - 1) / 2, step = (big + small) / 2 - 10, reach = half / step;   // how many faces fit from the centre to an edge
        for (var i = 0; i < all.length; i++) {
          var t = Math.min(1, Math.abs(i - c) / reach), sz = Math.round(big - (big - small) * t * t * (3 - 2 * t));
          all[i].style.width = all[i].style.height = sz + 'px';
          all[i].style.marginLeft = i ? -Math.round(sz * .2) + 'px' : '0';
          all[i].style.zIndex = Math.round(100 - t * 100);
        }
      };
      sizeFaces(); addEventListener('resize', sizeFaces);
    }).catch(function () {});
    var fv = footer.querySelector('.foot-video');
    if (fv && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            if (!fv.src) fv.src = 'media/hero-water.mp4';   // the same moving water as the home page hero
            fv.play().catch(function () {});
          } else fv.pause();
        });
      }, { rootMargin: '300px 0px' });
      seen.observe(footer);
    }
  }

  if (footer) {
    // Ink-spread texture for the big Bengali name: roughens the edges like old hand-set metal type
    var ink = document.createElement('div');
    ink.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ink" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
    document.body.appendChild(ink.firstChild);

    $('toTop').addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });

    // Music notes sparkle after the cursor while it moves over the footer
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var NOTES = ['♪', '♫', '♩', '♬'], last = 0;
      footer.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch' || Date.now() - last < 55) return;
        last = Date.now();
        var box = footer.getBoundingClientRect(), n = document.createElement('span');
        n.className = 'spark-note'; n.setAttribute('aria-hidden', 'true');
        n.textContent = NOTES[Math.floor(Math.random() * NOTES.length)];
        n.style.left = (e.clientX - box.left + (Math.random() * 24 - 12)) + 'px';
        n.style.top = (e.clientY - box.top + (Math.random() * 24 - 12)) + 'px';
        n.style.setProperty('--o', (0.1 + Math.random() * 0.4).toFixed(2));   // all white, 10% to 50% strong
        n.style.fontSize = (14 + Math.random() * 16) + 'px';
        n.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
        n.style.setProperty('--turn', (Math.random() * 60 - 30) + 'deg');
        n.addEventListener('animationend', function () { n.remove(); });
        footer.appendChild(n);
      });
    }
  }

  /* ---------- Music player ----------
     One player for the whole site. Anything with data-song="index" or a .glass card with
     data-artist="Name" plays when pressed. The song and position are remembered, so music
     carries on from page to page. */
  var audio = new Audio(), queue = [], now = -1, listeners = [];

  function row(s, i) {     // one song line, used by the Listen page, search and "Know the artist"
    return '<li data-song="' + i + '"><button class="play" aria-label="Play ' + esc(s.title) + '">' + ICON.play + '</button>' +
      '<img loading="lazy" src="' + esc(photo(s.image, 96, 96)) + '" alt="">' +
      '<div class="what"><b>' + esc(s.title) + '</b><span>' + esc(s.artist) + ' <span class="bn" lang="bn">' + esc(s.artistBn) + '</span></span></div>' +
      '<span class="sub">' + esc(label(s.genre)) + '</span><span class="loc">' + esc(s.village) + '</span></li>';
  }

  function card(s, i) {    // one song as a glass thumbnail card, used by the Listen page
    return '<article class="glass" data-song="' + i + '">' +
      '<div class="thumb"><img loading="lazy" src="' + esc(photo(s.image, 480, 480)) + '" alt="' + esc(s.artist) + '">' +
      '<button class="play" aria-label="Play ' + esc(s.title) + '">' + ICON.play + '</button></div>' +
      '<span class="tag">' + esc(label(s.genre)) + '</span>' +
      '<h3>' + esc(s.title) + '</h3>' +
      '<span class="place">' + esc(s.artist) + '</span>' +
      '<span class="bn" lang="bn">' + esc(s.artistBn) + '</span>' +
      '</article>';
  }

  var bar = document.createElement('div');
  bar.className = 'player top'; bar.id = 'player';   // sits in the top bar, between the search box and the burger
  bar.innerHTML =
    '<button class="next flip" id="sgPrev" aria-label="Previous song">' + ICON.next + '</button>' +
    '<button id="sgToggle" aria-label="Play">' + ICON.play + '</button>' +
    '<button class="next" id="sgNext" aria-label="Next song">' + ICON.next + '</button>' +
    '<img class="cover" id="sgCover" src="img/favicon.svg" alt="">' +     // square after the three buttons: the artist's photo (the brand mark until a song is chosen)
    '<div class="meta">' +
      '<div class="line"><b id="sgTitle"></b><span id="sgArtist"></span><a id="sgMore" href="archive.html#artists" hidden></a></div>' +
      '<div class="track"><input class="seek" id="sgSeek" type="range" min="0" max="1000" value="0" aria-label="Position in song"><span class="time" id="sgTime"></span></div>' +
    '</div>' +
    '<div class="links"><a class="go" href="listen.html?view=songs">All songs<i>' + ICON.arrow + '</i></a>' +
      '<button class="grow" id="sgExpand" aria-label="Open the full player" title="Open the full player">' + ICON.full + '</button></div>';
  document.body.appendChild(bar);
  // Always there and ready, even before anything has been played
  bar.classList.add('on');
  $('sgTitle').textContent = 'Press play';
  $('sgArtist').textContent = 'Songs of the Sundarbans';

  function playing() { return now > -1 && !audio.paused; }
  // "want" is what the listener asked for. A refresh pauses the audio by itself, and that must not count as a pause.
  var want = false, closing = false, cardRaf = 0, dragging = false;   // dragging: the footer boat is being moved by hand    // cardRaf: the water drawing over the playing card (see cardWave)
  function save() {
    if (closing || now < 0) return;
    try { sessionStorage.setItem('sg', JSON.stringify({ i: now, t: audio.currentTime || 0, on: want, q: queue })); } catch (e) {}
  }

  function paint() {
    // The play button belongs to the card, not the photo: move it out of the photo frame so it can sit at the card's bottom right
    document.querySelectorAll('.glass .thumb > .play').forEach(function (p) { p.closest('.glass').appendChild(p); });
    var on = playing(), fi = $('findIcon');
    document.body.classList.toggle('sg-has', now > -1);     // a song has been chosen: the top bar may show the player once scrolled
    document.body.classList.toggle('sg-on', on);            // music is playing right now
    if (now > -1 && !cardRaf) cardRaf = requestAnimationFrame(cardWave);
    cardSeen(); if (typeof atFoot === 'function') atFoot();   // water and progress on the card in play (frozen while paused)
    $('sgToggle').innerHTML = on ? ICON.pause : ICON.play;
    var fpb = $('footPlay'); if (fpb) { fpb.innerHTML = on ? ICON.pause : ICON.play; fpb.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
    $('sgToggle').setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (fi) fi.innerHTML = ICON.search;                    // the search box keeps its magnifier, even while music plays
    // Song lines
    document.querySelectorAll('[data-song]').forEach(function (li) {
      var cur = +li.dataset.song === now, btn = li.querySelector('.play');
      li.classList.toggle('current', cur);
      if (li.classList.contains('glass')) li.classList.toggle('playing', cur && on);
      if (btn) btn.innerHTML = cur && on ? ICON.pause : ICON.play;
    });
    // Artist cards: the one that is playing grows, the rest step back
    var singer = on ? songs[now].artist : null;
    document.querySelectorAll('.glass[data-artist]').forEach(function (el) {
      var live = el.dataset.artist === singer, btn = el.querySelector('.play');
      el.classList.toggle('playing', live);
      el.classList.toggle('current', now > -1 && el.dataset.artist === songs[now].artist);   // stays marked while paused, so it is clear where play resumes
      if (btn) btn.innerHTML = live ? ICON.pause : ICON.play;
    });
    // An artist's big profile photo is marked while one of their songs is in play (it gets the same water and progress as the cards)
    document.querySelectorAll('[data-artist-photo]').forEach(function (el) { el.classList.toggle('current', now > -1 && el.dataset.artistPhoto === songs[now].artist); });
    document.querySelectorAll('.glass-grid').forEach(function (g) {
      g.classList.toggle('has-playing', !!g.querySelector('.glass.playing'));
    });
    if (now > -1) know(songs[now].artist);
    $('nowToggle').innerHTML = on ? ICON.pause : ICON.play;
    $('nowToggle').setAttribute('aria-label', on ? 'Pause' : 'Play');
    renderNow();
    listeners.forEach(function (fn) { fn(now, on); });
  }

  function showSong(i) {
    var s = songs[i]; now = i;
    $('sgTitle').textContent = s.title;
    $('sgArtist').textContent = s.artist;
    $('sgCover').src = photo(s.image, 160, 160); $('sgCover').alt = s.artist; $('sgCover').classList.add('photo');
    var more = $('sgMore');
    more.innerHTML = 'More Songs from the Same Artist<i>' + ICON.arrow + '</i>';
    more.href = 'listen.html?singer=' + encodeURIComponent(s.artist);
    more.hidden = false;
    bar.classList.add('on'); document.body.classList.add('has-player');
  }
  function play(i, q) {
    if (q) queue = q.slice();
    if (queue.indexOf(i) < 0) queue = songs.map(function (_, n) { return n; });
    showSong(i); audio.src = songs[i].file; want = true;
    audio.play().catch(function () {}); paint();
  }
  function flip() {
    want = audio.paused;
    if (want) audio.play().catch(function () {}); else audio.pause();
  }
  function step(d) {
    if (now < 0 || !queue.length) { toggle(); return; }
    play(queue[(queue.indexOf(now) + d + queue.length) % queue.length]);
  }
  function toggle() {
    load().then(function () {
      if (now < 0) play(Math.floor(Math.random() * songs.length));   // first press: start somewhere in the collection
      else flip();
    });
  }
  function playArtist(name) {
    load().then(function () {
      var q = [];
      songs.forEach(function (s, i) { if (s.artist === name) q.push(i); });
      if (!q.length) return;
      if (now > -1 && songs[now].artist === name) flip(); else play(q[0], q);
    });
  }

  $('sgToggle').addEventListener('click', toggle);
  // Micro-interaction: a pressed player button dips, springs back and sends out a ring (styled in css/pages.css)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.player button, .now-ctl button');
    if (!b) return;
    b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap');      // restart the animation on quick repeat presses
    setTimeout(function () { b.classList.remove('tap'); }, 520);
  });
  $('sgNext').addEventListener('click', function () { step(1); });
  $('sgPrev').addEventListener('click', function () { step(-1); });
  $('sgSeek').addEventListener('input', function () { if (audio.duration) audio.currentTime = this.value / 1000 * audio.duration; });
  audio.addEventListener('ended', function () {
    document.body.classList.add('sg-ended');        // the song has finished: its card lets go of the water, progress line and outline
    step(1);
  });
  audio.addEventListener('playing', function () { document.body.classList.remove('sg-ended'); });
  ['play', 'pause'].forEach(function (ev) { audio.addEventListener(ev, function () { paint(); save(); }); });
  var tick = 0;
  audio.addEventListener('timeupdate', function () {
    if (audio.duration) $('sgSeek').value = audio.currentTime / audio.duration * 1000;
    if (audio.duration && !dragging) document.documentElement.style.setProperty('--sg-p', (audio.currentTime / audio.duration).toFixed(4));
    // a song can end a little early (songs.json "trimEnd": seconds to leave out at the end), fading out over the last moment
    var cut = now > -1 && songs[now] && songs[now].trimEnd;
    if (cut && audio.duration) {
      var left = audio.duration - cut - audio.currentTime;
      audio.volume = left < .8 ? Math.max(0, left / .8) : 1;
      if (left <= 0) { audio.pause(); audio.volume = 1; audio.dispatchEvent(new Event('ended')); }
    } else if (audio.volume !== 1) audio.volume = 1;   // progress for the bar on the playing card
    $('sgTime').textContent = clock(audio.currentTime) + (audio.duration ? ' / ' + clock(audio.duration) : '');
    if (Date.now() - tick > 1000) { tick = Date.now(); save(); }
  });
  // Leaving or refreshing: note the exact second, then stop saving so the browser's own pause is ignored
  var leave = function () { save(); closing = true; };
  addEventListener('pagehide', leave); addEventListener('beforeunload', leave);
  addEventListener('pageshow', function () { closing = false; });

  function nudge(sec) { if (audio.duration) audio.currentTime = Math.max(0, Math.min(audio.duration - 1, audio.currentTime + sec)); }

  // Keyboard: space plays or pauses, arrows move 10 seconds, shift + arrows change song
  document.addEventListener('keydown', function (e) {
    if (e.target.closest('input, textarea, select, button, a') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ') { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (e.shiftKey) step(1); else nudge(10); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (e.shiftKey) step(-1); else nudge(-10); }
  });

  // Headphone buttons, keyboard media keys and the phone lock screen
  if ('mediaSession' in navigator) {
    var ms = navigator.mediaSession, act = function (name, fn) { try { ms.setActionHandler(name, fn); } catch (e) {} };
    act('play', toggle); act('pause', function () { want = false; audio.pause(); });
    act('nexttrack', function () { step(1); }); act('previoustrack', function () { step(-1); });
    act('seekforward', function () { nudge(10); }); act('seekbackward', function () { nudge(-10); });
    act('seekto', function (d) { if (d.seekTime != null) audio.currentTime = d.seekTime; });
    audio.addEventListener('play', function () {
      var s = songs[now]; if (!s || !window.MediaMetadata) return;
      ms.metadata = new MediaMetadata({ title: s.title, artist: s.artist, album: 'Sundargaan', artwork: [{ src: photo(s.image, 512, 512), sizes: '512x512' }] });
    });
  }

  // Press any song line or artist card to play it
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-shuffle]')) {
      load().then(function () { play(Math.floor(Math.random() * songs.length), songs.map(function (_, n) { return n; })); });
      return;
    }
    // On the Listen page, playing from a card opens the full player
    var full = /listen\.html$/.test(location.pathname) && e.target.closest('main');
    var card = e.target.closest('.glass[data-artist] .play');
    if (card) { e.preventDefault(); playArtist(card.closest('.glass').dataset.artist); if (full) expand(); return; }
    var who = e.target.closest('[data-artist-row]');
    if (who) { e.preventDefault(); playArtist(who.dataset.artistRow); return; }   // preventDefault: a play button inside a link must not follow the link
    var li = e.target.closest('[data-song]');
    if (li) {
      var i = +li.dataset.song;
      if (i === now) { if (full) { if (audio.paused) flip(); expand(); } else flip(); return; }
      var q = [].map.call(li.parentNode.querySelectorAll('[data-song]'), function (x) { return +x.dataset.song; });
      load().then(function () { play(i, q); if (full) expand(); });
    }
  });

  // Cards written straight into a page (the home page) take their artist from the card's name
  function adopt() {
    document.querySelectorAll('.glass .thumb > .play').forEach(function (p) { p.closest('.glass').appendChild(p); });   // see paint()
    document.querySelectorAll('.glass:not([data-artist])').forEach(function (el) {
      var h = el.querySelector('h3');
      if (h && el.querySelector('.play')) el.dataset.artist = h.textContent.trim();
    });
  }
  adopt();

  /* ---------- Moving between pages without stopping the music ----------
     A normal page load would cut the song. So internal links fetch the next page and swap in
     its header and main content, while the top bar, player, audio and footer stay as they are. */
  function go(url, push) {
    minimise();
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var head = doc.querySelector('header'), body = doc.querySelector('main');
      if (!head || !body) throw 0;
      head = document.adoptNode(head); body = document.adoptNode(body);
      var slot = head.querySelector('#nav');
      if (slot) slot.replaceWith($('nav'));                       // keep the live top bar, with the menu and search
      document.querySelector('header').replaceWith(head);
      document.querySelector('main').replaceWith(body);
      document.title = doc.title;
      doc.querySelectorAll('link[rel="stylesheet"]').forEach(function (l) {      // a stylesheet only the new page uses (css/pins.css)
        var href = l.getAttribute('href');
        if (!document.querySelector('link[rel="stylesheet"][href="' + href + '"]')) {
          var n = document.createElement('link'); n.rel = 'stylesheet'; n.href = href; document.head.appendChild(n);
        }
      });
      if (push) history.pushState({}, '', url);
      var fc = $('footCta'); if (fc) { fc.innerHTML = ''; fc.hidden = true; }   // the new page fills the footer slot itself, if it wants to
      // Run the new page's own script. If that page uses a script file this page never loaded
      // (js/hero.js, say), fetch that file first, then run.
      var runInline = function () {
        doc.querySelectorAll('script:not([src])').forEach(function (s) {
          var n = document.createElement('script'); n.textContent = s.textContent;
          document.body.appendChild(n); n.remove();
        });
      };
      var need = [].filter.call(doc.querySelectorAll('script[src]'), function (s) {
        return !document.querySelector('script[src="' + s.getAttribute('src') + '"]');
      });
      if (!need.length) runInline();
      else {
        var left = need.length;
        need.forEach(function (s) {
          var n = document.createElement('script'); n.src = s.getAttribute('src');
          n.onload = n.onerror = function () { if (--left === 0) { runInline(); adopt(); paint(); } };
          document.head.appendChild(n);
        });
      }
      var page = location.pathname.split('/').pop() || 'index.html';
      document.querySelectorAll('#menu a').forEach(function (a) {
        if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      adopt(); whereAmI();
      var box = $('know');
      if (box && now < 0 && box.dataset.first) know(box.dataset.first);
      paint();
      var hash = new URL(url, location.href).hash, target = null;
      try { target = hash && document.querySelector(hash); } catch (e) {}
      if (target) target.scrollIntoView(); else scrollTo(0, 0);
      pill();
    }).catch(function () { location.href = url; });               // anything unexpected: fall back to a normal load
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search) {
      if (!u.hash) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
      return;                                                      // same page: let the browser handle #links
    }
    e.preventDefault();
    go(u.href, true);
  });
  addEventListener('popstate', function () { go(location.href, false); });   // back and forward buttons

  /* ---------- Expanded player ----------
     Full view of what is playing: photo, details, a live sound spectrum, controls and the
     ongoing playlist. Minimise folds it back into the player in the top bar. */
  var panel = document.createElement('div');
  panel.className = 'now'; panel.id = 'now'; panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML =
    '' +
    '<div class="now-in">' +
      '<div class="now-art"><img id="nowImg" alt="">' +
        '<p class="now-about" id="nowAbout"></p>' +            // the artist's description, under their photo
      '</div>' +
      '<div class="now-main">' +
        '<span class="tag" id="nowTag"></span>' +
        '<h2 id="nowTitle"></h2>' +
        '<p class="now-who"><span id="nowArtist"></span> <span class="bn" lang="bn" id="nowBn"></span></p>' +
        '<p class="now-place" id="nowPlace"></p>' +
        '<canvas id="nowWave" aria-hidden="true"></canvas>' +
        '<div class="now-track"><span id="nowAt">0:00</span><input class="seek" id="nowSeek" type="range" min="0" max="1000" value="0" aria-label="Position in song"><span id="nowDur"></span></div>' +
        '<div class="now-ctl">' +
          '<button class="next flip" id="nowPrev" aria-label="Previous song">' + ICON.next + '</button>' +
          '<button id="nowToggle" aria-label="Play">' + ICON.play + '</button>' +
          '<button class="next" id="nowNext" aria-label="Next song">' + ICON.next + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="now-queue"><div class="eyebrow">Ongoing playlist</div><ul class="songs mini" id="nowList"></ul></div>' +
    '</div>';
  document.body.appendChild(panel);

  var open = false, shown = -2, shownQueue = '', actx = null, analyser = null, freq = null;

  // Real spectrum through Web Audio. Only for songs served from this site: a song from another
  // host without CORS headers would go silent if wired in, so those get drawn bars instead.
  function wire() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (analyser || !AC || !audio.src) return;
    try {
      if (new URL(audio.src, location.href).origin !== location.origin) return;
      actx = new AC();
      var src = actx.createMediaElementSource(audio);
      analyser = actx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = .84;
      src.connect(analyser); analyser.connect(actx.destination);
      freq = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) { analyser = null; }
  }
  audio.addEventListener('play', function () { wire(); if (actx && actx.state === 'suspended') actx.resume(); });   // the card water follows the real sound too

  // The spectrum is drawn as flowing water: layered tide lines that travel left to right.
  // Low notes raise the big swells, the middle of the voice moves the lilac current, and
  // high notes ripple the pale surface line. When paused the water settles but keeps moving gently.
  var lvl = [0, 0, 0], flow = [0, 0, 0, 0], lastT = 0, lvlT = 0;
  function band(a, b) { var s = 0; for (var i = a; i < b; i++) s += freq[i]; return s / (b - a) / 255; }
  // How loud the lows, the voice and the highs are right now (worked out once per frame, shared by every drawing)
  function levels(t) {
    if (t === lvlT) return; lvlT = t;
    var on = playing(), want3;
    if (analyser) { analyser.getByteFrequencyData(freq); want3 = [band(1, 6), band(6, 28), band(28, 90)]; }
    else want3 = on ? [.5 + .25 * Math.sin(t * 2.1), .4 + .2 * Math.sin(t * 3.3 + 1), .25 + .15 * Math.sin(t * 5.1 + 2)] : [0, 0, 0];
    for (var k = 0; k < 3; k++) lvl[k] += (want3[k] - lvl[k]) * .1;      // ease, so the water swells rather than jumps
  }
  // Draw the water into one canvas. "fl" is that canvas's own current, so several drawings can flow side by side.
  function water(c, fl, dt, strong) {
    var dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    var g = c.getContext('2d'), W = c.width, H = c.height, f = strong ? 1.9 : 1;
    var layers = [
      { rgb: '127,208,200', base: .50, amp: .04 + lvl[0] * .34, len: 1.1, speed: .5 + lvl[0] * 1.6, fill: .16 },
      { rgb: '205,188,242', base: .62, amp: .035 + lvl[1] * .42, len: 1.7, speed: .7 + lvl[1] * 2, fill: .18 },
      { rgb: '214,138,79', base: .74, amp: .03 + (lvl[0] + lvl[1]) * .2, len: 2.4, speed: .9 + lvl[0] * 2.2, fill: .22 },
      { rgb: '244,237,226', base: .56, amp: .015 + lvl[2] * .5, len: 4.2, speed: 1.4 + lvl[2] * 3, fill: 0 }
    ];
    // On the cards the water is monochrome: frosted-glass greys instead of teal, lilac and clay
    if (strong) ['236,236,236', '205,205,205', '170,170,170', '255,255,255'].forEach(function (g2, n) { layers[n].rgb = g2; });
    g.clearRect(0, 0, W, H);
    layers.forEach(function (l, n) {
      fl[n] += dt * l.speed;
      g.beginPath();
      for (var x = 0; x <= W + 6 * dpr; x += 6 * dpr) {
        var u = x / W * Math.PI * 2 * l.len;
        var y = H * l.base - H * l.amp * (Math.sin(u - fl[n]) * .62 + Math.sin(u * 2.3 - fl[n] * 1.7 + n) * .28 + Math.sin(u * 5.1 + fl[n] * .9) * .1);
        if (x) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.strokeStyle = 'rgba(' + l.rgb + ',' + (l.fill ? .9 : .6) + ')'; g.lineWidth = 1.6 * dpr; g.stroke();
      if (l.fill) { g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = 'rgba(' + l.rgb + ',' + Math.min(.6, l.fill * f) + ')'; g.fill(); }
    });
  }
  function wave() {
    if (!open) return;
    var t = performance.now() / 1000, dt = Math.min(.05, t - lastT || .016); lastT = t;
    levels(t); water($('nowWave'), flow, dt, false);
    requestAnimationFrame(wave);
  }

  // The same water over the photo of the card that is playing (home hero cards, song cards, artist cards)
  // Is the card (or profile photo) of the song in play on screen? Then it shows the playing state itself and the
  // top bar player stays away; scroll it out of view, or go to another page, and the top bar player appears.
  function cardSeen() {
    var seen = false;
    if (now > -1) document.querySelectorAll('.bento-tile.current, .glass.current, [data-artist-photo].current').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.bottom > 70 && r.top < innerHeight) seen = true;
    });
    document.body.classList.toggle('sg-card-seen', seen);
  }
  addEventListener('scroll', cardSeen, { passive: true });
  // Reached the footer while music plays: the player moves down and sits in the footer instead of the top bar
  function atFoot() {
    var f = document.querySelector('footer');
    var on = !!f && f.getBoundingClientRect().top < innerHeight * .75;
    document.body.classList.toggle('at-foot', on);
    if (on && !cardRaf) cardRaf = requestAnimationFrame(cardWave);   // draw the footer water (still, until something plays)
    // pinned to the very bottom centre of the footer (a place in the page, so it scrolls with the footer)
    bar.style.setProperty('--foot-y', on ? (window.scrollY + f.getBoundingClientRect().bottom - 76) + 'px' : '');
  }
  addEventListener('scroll', atFoot, { passive: true });
  addEventListener('load', atFoot); setTimeout(atFoot, 0);   // also on arrival (a short page may already show its footer)
  addEventListener('resize', atFoot);
  addEventListener('resize', cardSeen);
  var cardT = 0;
  function cardWave() {
    cardRaf = 0;
    var els = now > -1 ? Array.prototype.slice.call(document.querySelectorAll('.bento-tile.current, .glass.current, [data-artist-photo].current'), 0, 6) : [];
    document.querySelectorAll('canvas.card-wave, .card-prog').forEach(function (c) { if (!els.some(function (e) { return e.contains(c); })) c.remove(); });
    var t = performance.now() / 1000, dt = Math.min(.05, t - cardT || .016); cardT = t;
    // In the footer: the spectrum runs edge to edge along the bottom
    var fw = document.getElementById('footWave');
    if (fw && document.body.classList.contains('at-foot')) { levels(t); if (!fw.fl) fw.fl = [0, 0, 0, 0]; water(fw, fw.fl, dt, true); }
    if (!els.length) { if (playing() && fw) cardRaf = requestAnimationFrame(cardWave); return; }
    levels(t);
    els.forEach(function (el) {
      var host = el.querySelector('.thumb') || el, img = host.querySelector('img');
      if (!img) return;
      var c = host.querySelector(':scope > canvas.card-wave');
      if (!c) { c = document.createElement('canvas'); c.className = 'card-wave'; c.setAttribute('aria-hidden', 'true'); c.fl = [0, 0, 0, 0]; host.appendChild(c); }
      // cover the lower half of the photo
      var hh = img.offsetHeight * .5;
      c.style.left = img.offsetLeft + 'px'; c.style.width = img.offsetWidth + 'px';
      c.style.top = (img.offsetTop + img.offsetHeight - hh) + 'px'; c.style.height = hh + 'px';
      water(c, c.fl, dt, true);
      // the song's progress line, right where the photo meets the text below it (press it to jump)
      var pr = host.querySelector(':scope > .card-prog');
      if (!pr) {
        pr = document.createElement('div'); pr.className = 'card-prog'; pr.innerHTML = '<b></b>';
        pr.addEventListener('click', function (ev) {
          ev.stopPropagation(); ev.preventDefault();
          var r = pr.getBoundingClientRect();
          if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * audio.duration;
        });
        host.appendChild(pr);
      }
      pr.style.left = img.offsetLeft + 'px'; pr.style.width = img.offsetWidth + 'px';
      pr.style.top = (img.offsetTop + img.offsetHeight) + 'px';
    });
    if (playing()) cardRaf = requestAnimationFrame(cardWave);   // paused: the last frame stays, with the progress line where the song will resume
  }

  function renderNow() {
    if (!open || now < 0) return;
    var s = songs[now], q = queue.join(',');
    if (shown !== now) {
      shown = now;
      $('nowImg').src = photo(s.image, 720, 900); $('nowImg').alt = s.artist;
      $('nowTag').textContent = label(s.genre);
      $('nowTitle').textContent = s.title;
      $('nowArtist').textContent = s.artist; $('nowBn').textContent = s.artistBn;
      $('nowPlace').textContent = s.village; $('nowAbout').textContent = '';
      people().then(function (list) {
        var a = list.filter(function (x) { return x.name === s.artist; })[0];
        if (!a || shown !== now) return;
        $('nowPlace').textContent = [a.village, a.block, a.years ? a.years + ' years of singing' : '', (a.instruments || []).join(', ')].filter(Boolean).join(' · ');
        $('nowAbout').textContent = a.about || '';
      });
    }
    if (shownQueue !== q) { shownQueue = q; $('nowList').innerHTML = queue.map(function (i) { return row(songs[i], i); }).join(''); }
  }
  function expand() {
    load().then(function () {
      if (now < 0) return;
      open = true; wire(); if (actx) actx.resume();
      // the full player sits in the page between the top bar and the footer (both stay), not over them
      var ft = document.querySelector('body > footer'); if (ft && panel.nextElementSibling !== ft) ft.parentNode.insertBefore(panel, ft);
      backTo = scrollY;
      panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); document.body.classList.add('expanded');
      scrollTo(0, 0);
      renderNow(); paint(); requestAnimationFrame(wave);
      var cur = $('nowList').querySelector('.current'); if (cur) cur.scrollIntoView({ block: 'nearest' });
    });
  }
  function minimise() {
    open = false; panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); document.body.classList.remove('expanded');
    scrollTo(0, backTo || 0);                                   // back where the visitor was on the page
  }
  var backTo = 0;
  $('nowMin').addEventListener('click', minimise);
  $('nowToggle').addEventListener('click', toggle);
  $('nowNext').addEventListener('click', function () { step(1); });
  $('nowPrev').addEventListener('click', function () { step(-1); });
  $('nowSeek').addEventListener('input', function () { if (audio.duration) audio.currentTime = this.value / 1000 * audio.duration; });
  $('sgExpand').addEventListener('click', function () { if (now < 0) toggle(); expand(); });
  bar.querySelector('.line').addEventListener('click', function (e) { if (!e.target.closest('a') && now > -1) expand(); });
  $('sgCover').addEventListener('click', function () { if (now > -1) expand(); });   // the photo also opens the full player
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) minimise(); });
  audio.addEventListener('timeupdate', function () {
    if (!open) return;
    if (audio.duration) $('nowSeek').value = audio.currentTime / audio.duration * 1000;
    $('nowAt').textContent = clock(audio.currentTime); $('nowDur').textContent = clock(audio.duration);
  });

  /* ---------- Know the artist ---------- */
  function know(name) {
    var box = $('know');
    if (!box || box.dataset.name === name) return;
    box.dataset.name = name;
    Promise.all([people(), load()]).then(function (r) {
      var a = r[0].filter(function (x) { return x.name === name; })[0];
      if (!a || box.dataset.name !== name) return;
      var facts = [['Village', a.village, 'pin'], ['Block', a.block, 'grid'], ['Singing for', a.years ? a.years + ' years' : '', 'note']];   // instruments ("Plays") left out for now
      var mine = '';
      songs.forEach(function (s, i) { if (s.artist === name) mine += row(s, i); });
      box.innerHTML = '<div class="wrap">' +
        '<div class="eyebrow">Know the artist</div>' +
        '<div class="know">' +
          '<div class="glass know-photo"><div class="thumb"><img src="' + esc(photo(a.image, 720, 900)) + '" alt="' + esc(a.name) + '"></div></div>' +   // portrait inside a glass card, like the artist cards
          '<div>' +
            '<span class="tag">' + esc(label(a.genre)) + '</span>' +
            '<h2>' + esc(a.name) + ' <span class="bn" lang="bn">' + esc(a.nameBn) + '</span></h2>' +
            '<p>' + esc(a.about) + '</p>' +
            (a.aboutBn ? '<p class="bn" lang="bn">' + esc(a.aboutBn) + '</p>' : '') +
            '<dl class="facts">' + facts.filter(function (f) { return f[1]; }).map(function (f) {
              return '<div' + (f[2] ? ' data-ic="' + f[2] + '"' : '') + '><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>';
            }).join('') + '</dl>' +
            (mine ? '<ul class="songs mini">' + mine + '</ul>' : '') +
          '</div>' +
        '</div></div>';
      box.hidden = false;
      paint();
    });
  }

  // Carry on from the previous page
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('sg')); } catch (e) {}
  if (saved && saved.i > -1) {
    load().then(function () {
      if (!songs[saved.i]) return;
      queue = saved.q && saved.q.length ? saved.q : songs.map(function (_, n) { return n; });
      var at = saved.t || 0;
      showSong(saved.i);
      audio.src = songs[saved.i].file + (at > 1 ? '#t=' + at.toFixed(1) : '');     // start from the same second
      audio.addEventListener('loadedmetadata', function () { if (Math.abs(audio.currentTime - at) > 1) audio.currentTime = at; }, { once: true });
      if (saved.on) {
        want = true;
        audio.play().catch(function () {
          // The browser would not start sound by itself after a refresh: carry on at the first touch, click or key
          bar.classList.add('waiting');
          var events = ['pointerdown', 'keydown', 'touchstart'];
          var resume = function (e) {
            events.forEach(function (ev) { removeEventListener(ev, resume, true); });
            bar.classList.remove('waiting');
            var own = e.key === ' ' || (e.target.closest && e.target.closest('#player, [data-song], [data-shuffle], [data-artist-row], .glass .play'));
            if (!own && want && audio.paused) audio.play().catch(function () {});   // a press on a play control does its own job
          };
          events.forEach(function (ev) { addEventListener(ev, resume, true); });
        });
      }
      paint();
    });
  } else if ($('know') && $('know').dataset.first) {
    know($('know').dataset.first);
  }

  // One language at a time (English or Bengali): js/i18n.js adds the switch to the top bar
  if (!document.querySelector('script[src$="js/i18n.js"]')) { var i18n = document.createElement('script'); i18n.src = 'js/i18n.js'; document.head.appendChild(i18n); }
  // About page: "Read full profile" opens the person's full profile in a pop-up window
  document.addEventListener('click', function (e) {
    var sm = e.target.closest('.person .read-more'); if (!sm) return;
    e.preventDefault();
    var card = sm.closest('.person'), dlg = $('bioPop');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'bioPop'; dlg.className = 'bio-pop';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (ev) { if (ev.target === dlg || ev.target.closest('.bio-close')) dlg.close(); });
    }
    var img = card.querySelector('.thumb img'), q = function (sel) { var x = card.querySelector(sel); return x ? x.innerHTML : ''; };
    dlg.innerHTML = '<button type="button" class="bio-close" aria-label="Close">✕</button>' +
      '<div class="bio-head">' + (img ? '<img src="' + img.getAttribute('src') + '" alt="">' : '') +
      '<div><span class="tag">' + q('.tag') + '</span><h3>' + (card.querySelector('h3').dataset.full || q('h3')) + '</h3><div class="org">' + q('.org') + '</div></div></div>' +
      '<div class="bio-text">' + ([].map.call(card.querySelectorAll('.bio-full > p'), function (p) { return '<p>' + p.innerHTML + '</p>'; }).join('') || '<p>' + q(':scope > p') + '</p>') + '</div>';
    dlg.showModal();
  });

  window.SG = { social: socialLinks, load: load, people: people, row: row, card: card, label: label, photo: photo, esc: esc, icons: ICON, paint: paint,
    pause: function () { if (!audio.paused) { audio.pause(); paint(); } },   // stop the music (when a film starts)
    on: function (fn) { listeners.push(fn); } };

  // The page is ready to be seen: the menu and footer are built, the language is set and the fonts have loaded (at most a short wait).
  // Until then the page stays hidden (see css/site.css), so nothing flashes or jumps on a refresh.
  (function () {
    var root = document.documentElement; if (root.classList.contains('sg-ready')) return;
    var fonts = (document.fonts && document.fonts.ready) ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 700); })]) : Promise.resolve();
    var tr = document.querySelector('script[src$="js/i18n.js"]');
    var lang = new Promise(function (r) { if (!tr || window.__sgLang) return r(); tr.addEventListener('load', r); tr.addEventListener('error', r); setTimeout(r, 900); });
    Promise.all([fonts, lang]).then(function () { setTimeout(function () { root.classList.add('sg-ready'); }, 30); });
  })();
})();
