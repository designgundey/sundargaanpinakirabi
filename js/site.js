/* Shared menu, search, footer and music player for every page. Change the menu here, once. */
(function () {
  var ICON = {
    play: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 1.2v9.6a.6.6 0 0 0 .92.5l7.4-4.8a.6.6 0 0 0 0-1L3.42.7a.6.6 0 0 0-.92.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1.5 1.4v9.2a.5.5 0 0 0 .8.4L8 6.6v4a.6.6 0 0 0 .6.6h1.2a.6.6 0 0 0 .6-.6V1.4a.6.6 0 0 0-.6-.6H8.6a.6.6 0 0 0-.6.6v4L2.3 1a.5.5 0 0 0-.8.4z" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 10.6L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eq: '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>'
  };
  var MENU = [
    ['about.html', 'About', 'সুন্দরগান'],
    ['artists.html', 'Artists', 'সুন্দরগানের শিল্পী'],
    ['archive.html', 'Archive', 'আখড়া'],
    ['impact.html', 'U &amp; Impact', 'আমার গান : আপনার গান : সুন্দরগান']
  ];
  var here = location.pathname.split('/').pop() || 'index.html';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function label(g) { return g.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); }
  function clock(s) { if (!isFinite(s)) return ''; s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function photo(u, w, h) { return u.replace('/upload/', '/upload/c_fill,g_face,w_' + w + ',h_' + h + ',q_auto,f_auto/'); }

  /* ---------- Data (loaded once, when first needed) ---------- */
  var songs = null, songsP = null, peopleP = null;
  function load() {
    if (!songsP) songsP = fetch('data/songs.json').then(function (r) { return r.json(); }).then(function (d) { songs = d; return d; });
    return songsP;
  }
  function people() {
    if (!peopleP) peopleP = fetch('data/artists-public.json').then(function (r) { return r.json(); });
    return peopleP;
  }

  /* ---------- Menu and search ---------- */
  var nav = $('nav');
  if (nav) {
    nav.innerHTML =
      '<button class="find" id="searchBtn" aria-label="Search" aria-expanded="false" aria-controls="search"><span id="findIcon">' + ICON.search + '</span><span class="txt">Search <span class="word" id="findWord">Sundargaan</span></span></button>' +
      '<div class="right">' +
        '<button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span></button>' +
      '</div>' +
      '<ul id="menu">' + MENU.map(function (m) {
        return '<li><a href="' + m[0] + '"' + (m[0] === here ? ' aria-current="page"' : '') + '>' +
          m[1] + ' <span class="bn" lang="bn">' + m[2] + '</span></a></li>';
      }).join('') + '</ul>' +
      '<div class="search-panel" id="search">' +
        '<input id="sgQ" type="search" placeholder="Search Sundargaan" aria-label="Search the whole site" autocomplete="off">' +
        '<p class="count" id="sgHint">Search songs, singers, the archive and pages.</p>' +
        '<ul class="songs mini" id="sgResults"></ul>' +
      '</div>';

    // "Search" stays; the word after it blinks through what can be searched
    var WORDS = ['Sundargaan', 'Songs', 'Artists', 'People'], wi = 0, word = $('findWord');
    setInterval(function () {
      word.classList.add('off');
      setTimeout(function () { wi = (wi + 1) % WORDS.length; word.textContent = WORDS[wi]; word.classList.remove('off'); }, 380);
    }, 2400);

    var b = $('burger'), m = $('menu'), sb = $('searchBtn'), sp = $('search'), sq = $('sgQ');
    var show = function (what) {           // what: 'menu', 'search' or null
      m.classList.toggle('open', what === 'menu'); b.setAttribute('aria-expanded', what === 'menu');
      sp.classList.toggle('open', what === 'search'); sb.setAttribute('aria-expanded', what === 'search');
      document.body.style.overflow = what ? 'hidden' : '';
      document.body.classList.toggle('menu-open', what === 'menu');
      if (what === 'search') { people(); if (!sq.value.trim()) suggest(); setTimeout(function () { sq.focus(); }, 60); }
    };
    b.addEventListener('click', function () { show(m.classList.contains('open') ? null : 'menu'); });
    sb.addEventListener('click', function () { show(sp.classList.contains('open') ? null : 'search'); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) show(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(null); });

    // Search covers the whole site: pages, singers, songs and the archive
    var PAGES = [
      ['index.html', 'Home', 'Sundargaan songs of the Sundarbans mangroves rivers tide'],
      ['about.html', 'About', 'who we are living archive cultural platform team people partners Pinaki Roy Eco Logical Foundation ELF Rabiul Islam Studio 1947 Iman Chakraborty Palash Mondal Sundarbaan Unayan Bhavan Abir Chakroborty mission সুন্দরগান'],
      ['artists.html', 'Artists', 'singers musicians folk artists bhatiyali baul lokgeet palagaan voices সুন্দরগানের শিল্পী'],
      ['archive.html', 'Archive', 'art forms artefacts instruments dhol khanjani dotara villages records documentation আখড়া'],
      ['impact.html', 'U & Impact', 'money funds donate support contribution transparency 60% artist support community culture Chorcha Kendra music festival Gurukul Academy insurance health streaming YouTube booking আমার গান আপনার গান'],
      ['listen.html', 'Listen', 'songs music play player all songs গান শুনুন']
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
      Promise.all([load(), people(), archive()]).then(function (r) {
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
        var sings = {};                               // archive names that have songs get a play button too
        r[0].forEach(function (s) { sings[s.artist] = s.image; });
        group('Archive', r[2].filter(function (x) { return has(x.t + ' ' + x.s + ' ' + x.l + ' ' + x.c, term); }).map(function (x) {
          var sub = x.s + ' · ' + x.l + ' · ' + x.c;
          if (sings[x.t]) return '<li data-artist-row="' + esc(x.t) + '"><button class="play" aria-label="Play ' + esc(x.t) + '">' + ICON.play + '</button>' +
            '<img loading="lazy" src="' + esc(photo(sings[x.t], 96, 96)) + '" alt="">' +
            '<div class="what"><b>' + esc(x.t) + '</b><span>' + esc(sub) + '</span></div></li>';
          return link('archive.html?q=' + encodeURIComponent(x.t), x.t, sub);
        }), link('archive.html?q=' + encodeURIComponent(raw), 'See every match in the archive', 'Opens the archive with this search'));
        out.innerHTML = html;
        hint.textContent = total ? total + (total === 1 ? ' result' : ' results') : 'Nothing found for "' + raw + '".';
        paint();
      });
    });
    $('sgResults').addEventListener('click', function (e) { if (e.target.closest('li:not(.head)')) show(null); });
  }

  // After the first scroll the top bar becomes a pill (styled in css/pages.css)
  var pill = function () { document.body.classList.toggle('scrolled', window.scrollY > 30); };
  addEventListener('scroll', pill, { passive: true }); pill();

  /* ---------- Footer ---------- */
  var footer = $('footer');
  if (footer) {
    footer.innerHTML = '<div class="wrap">' +
      '<div class="foot-top">' +
        '<div class="foot-brand">' +
          '<a class="foot-name" href="index.html">Sundargaan <span class="bn" lang="bn">সুন্দরগান</span></a>' +
          '<p>Preserving and celebrating the living musical heritage of the Sundarbans. A digital sanctuary where memories of soil and tide rise through song.</p>' +
          '<p class="bn" lang="bn">সুন্দরবনের সংগীত ঐতিহ্য সংরক্ষণ ও উদযাপনে নিবেদিত। এক ডিজিটাল অভয়ারণ্য, যেখানে মাটি আর জোয়ারের স্মৃতি জেগে ওঠে গানের সুরে।</p>' +
        '</div>' +
        '<nav class="foot-col" aria-label="Pages"><h4>Explore</h4>' + MENU.map(function (m) {
          return '<a href="' + m[0] + '">' + m[1] + ' <span class="bn" lang="bn">' + m[2].split(' : ').pop() + '</span></a>';
        }).join('') + '</nav>' +
        '<div class="foot-col"><h4>Listen</h4>' +
          '<a href="listen.html">All songs</a>' +
          '<a href="artists.html">Singers</a>' +
          '<a href="artists.html#know">Know the artist</a>' +
        '</div>' +
        '<div class="foot-col"><h4>Archive</h4>' +
          '<a href="archive.html?cat=Art%20forms">Art forms</a>' +
          '<a href="archive.html?cat=Artists">Artists</a>' +
          '<a href="archive.html?cat=Artefacts">Artefacts</a>' +
        '</div>' +
        '<div class="foot-col"><h4>Made with</h4>' +
          '<a href="about.html">Eco Logical Foundation</a>' +
          '<a href="about.html">Sundarbaan Unayan Bhavan</a>' +
          '<a href="https://1947.io" target="_blank" rel="noopener">Studio 1947</a>' +
          '<a href="https://www.instagram.com/sundargaan2025/" target="_blank" rel="noopener">Instagram</a>' +
        '</div>' +
      '</div>' +
      '<dl class="foot-stats">' +
        '<div><dt>38</dt><dd>singers</dd></div>' +
        '<div><dt>114</dt><dd>songs</dd></div>' +
        '<div><dt>509</dt><dd>archive entries</dd></div>' +
        '<div><dt>10</dt><dd>villages documented</dd></div>' +
        '<div><dt>60%</dt><dd>of funds go to artists</dd></div>' +
      '</dl>' +
      '<a class="foot-word bn" lang="bn" href="index.html" aria-label="Sundargaan home">সুন্দরগান</a>' +
      '<div class="foot-base">' +
        '<span>© 2026 Sundargaan. All rights reserved.</span>' +
        '<span>Songs and stories from Hingalganj block, North 24 Parganas, West Bengal</span>' +
        '<span>Designed by <a href="https://1947.io" target="_blank" rel="noopener">Studio 1947</a></span>' +
        '<a href="#" id="toTop">Back to top ↑</a>' +
      '</div>' +
      '</div>';
  }

  if (footer) {
    // Galada: a Bengali brush-lettering face, used only for the big footer name
    var brush = document.createElement('link');
    brush.rel = 'stylesheet'; brush.href = 'https://fonts.googleapis.com/css2?family=Galada&display=swap';
    document.head.appendChild(brush);

    $('toTop').addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });

    // Music notes sparkle after the cursor while it moves over the footer
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var NOTES = ['♪', '♫', '♩', '♬'], last = 0;
      footer.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch' || Date.now() - last < 55) return;
        last = Date.now();
        var box = footer.getBoundingClientRect(), n = document.createElement('span');
        n.className = 'note'; n.setAttribute('aria-hidden', 'true');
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
    '<div class="meta">' +
      '<div class="line"><b id="sgTitle"></b><span id="sgArtist"></span><a id="sgMore" href="artists.html" hidden></a></div>' +
      '<div class="track"><input class="seek" id="sgSeek" type="range" min="0" max="1000" value="0" aria-label="Position in song"><span class="time" id="sgTime"></span></div>' +
    '</div>' +
    '<div class="links"><a class="go" href="listen.html">All songs<i>' + ICON.arrow + '</i></a></div>';
  document.body.appendChild(bar);
  // Always there and ready, even before anything has been played
  bar.classList.add('on');
  $('sgTitle').textContent = 'Press play';
  $('sgArtist').textContent = 'Songs of the Sundarbans';

  function playing() { return now > -1 && !audio.paused; }
  // "want" is what the listener asked for. A refresh pauses the audio by itself, and that must not count as a pause.
  var want = false, closing = false;
  function save() {
    if (closing || now < 0) return;
    try { sessionStorage.setItem('sg', JSON.stringify({ i: now, t: audio.currentTime || 0, on: want, q: queue })); } catch (e) {}
  }

  function paint() {
    var on = playing(), fi = $('findIcon');
    $('sgToggle').innerHTML = on ? ICON.pause : ICON.play;
    $('sgToggle').setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (fi) fi.innerHTML = on ? ICON.eq : ICON.search;     // moving bars in the search box while music plays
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
      if (btn) btn.innerHTML = live ? ICON.pause : ICON.play;
    });
    document.querySelectorAll('.glass-grid').forEach(function (g) {
      g.classList.toggle('has-playing', !!g.querySelector('.glass.playing'));
    });
    if (now > -1) know(songs[now].artist);
    listeners.forEach(function (fn) { fn(now, on); });
  }

  function showSong(i) {
    var s = songs[i]; now = i;
    $('sgTitle').textContent = s.title;
    $('sgArtist').textContent = s.artist;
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
  $('sgNext').addEventListener('click', function () { step(1); });
  $('sgPrev').addEventListener('click', function () { step(-1); });
  $('sgSeek').addEventListener('input', function () { if (audio.duration) audio.currentTime = this.value / 1000 * audio.duration; });
  audio.addEventListener('ended', function () { step(1); });
  ['play', 'pause'].forEach(function (ev) { audio.addEventListener(ev, function () { paint(); save(); }); });
  var tick = 0;
  audio.addEventListener('timeupdate', function () {
    if (audio.duration) $('sgSeek').value = audio.currentTime / audio.duration * 1000;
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
    var card = e.target.closest('.glass[data-artist] .play');
    if (card) { e.preventDefault(); playArtist(card.closest('.glass').dataset.artist); return; }
    var who = e.target.closest('[data-artist-row]');
    if (who) { playArtist(who.dataset.artistRow); return; }
    var li = e.target.closest('[data-song]');
    if (li) {
      var i = +li.dataset.song;
      if (i === now) { flip(); return; }
      var q = [].map.call(li.parentNode.querySelectorAll('[data-song]'), function (x) { return +x.dataset.song; });
      load().then(function () { play(i, q); });
    }
  });

  // Cards written straight into a page (the home page) take their artist from the card's name
  function adopt() {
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
      if (push) history.pushState({}, '', url);
      doc.querySelectorAll('script:not([src])').forEach(function (s) {   // run the new page's own script
        var n = document.createElement('script'); n.textContent = s.textContent;
        document.body.appendChild(n); n.remove();
      });
      var page = location.pathname.split('/').pop() || 'index.html';
      document.querySelectorAll('#menu a').forEach(function (a) {
        if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      adopt();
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

  /* ---------- Know the artist ---------- */
  function know(name) {
    var box = $('know');
    if (!box || box.dataset.name === name) return;
    box.dataset.name = name;
    Promise.all([people(), load()]).then(function (r) {
      var a = r[0].filter(function (x) { return x.name === name; })[0];
      if (!a || box.dataset.name !== name) return;
      var facts = [['Village', a.village], ['Block', a.block], ['Singing for', a.years ? a.years + ' years' : ''], ['Plays', (a.instruments || []).join(', ')]];
      var mine = '';
      songs.forEach(function (s, i) { if (s.artist === name) mine += row(s, i); });
      box.innerHTML = '<div class="wrap">' +
        '<div class="eyebrow">Know the artist</div>' +
        '<div class="know">' +
          '<img src="' + esc(photo(a.image, 720, 900)) + '" alt="' + esc(a.name) + '">' +
          '<div>' +
            '<span class="tag">' + esc(label(a.genre)) + '</span>' +
            '<h2>' + esc(a.name) + ' <span class="bn" lang="bn">' + esc(a.nameBn) + '</span></h2>' +
            '<p>' + esc(a.about) + '</p>' +
            (a.aboutBn ? '<p class="bn" lang="bn">' + esc(a.aboutBn) + '</p>' : '') +
            '<dl class="facts">' + facts.filter(function (f) { return f[1]; }).map(function (f) {
              return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>';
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

  window.SG = { load: load, people: people, row: row, card: card, label: label, photo: photo, esc: esc, icons: ICON, paint: paint,
    on: function (fn) { listeners.push(fn); } };
})();
