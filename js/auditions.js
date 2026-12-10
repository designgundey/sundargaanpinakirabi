/* Auditions. audition.html calls SGAudition(), judge.html calls SGJudge().
   Sign-in and the server calls come from js/members.js (SGAuth); the server is server/server.js.
   Who may judge is decided by the server (its JUDGES list), never by this page. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return window.SG ? SG.esc(s == null ? '' : String(s)) : String(s == null ? '' : s); };
  var GENRES = ['Bhatiyali', 'Baul', 'Lokgeet', 'Bhawaiya', 'Lalon Geet', 'Palagaan', 'Sarigaan', 'Prakriti Geet', 'Kirtan', 'Jhumur', 'Other'];
  var STATUS = { submitted: 'Received', shortlisted: 'Shortlisted', selected: 'Selected', declined: 'Not this time' };

  function say(el, t) { if (el) el.textContent = t || ''; }
  function err(el) { return function (e) { say(el, (e && e.message) || 'Something went wrong. Please try again.'); }; }
  function show(ids, on) { ids.forEach(function (id) { var el = $(id); if (el) el.hidden = !on; }); }
  function who(u) {
    if (u.name && u.email) return u.name + ' · ' + u.email;
    return u.name || u.email || '';
  }
  var TYPES = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', amr: 'audio/amr',
    '3gp': 'video/3gpp', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };

  // Sign-in panel shared by both pages: Google, plus a sign-out link once in.
  function signIn(msg, onUser) {
    $('googleBtn').addEventListener('click', function () {
      if (SGAuth.google()) say(msg, 'Opening Google…');
      else say(msg, 'Google sign-in opens soon. Nothing has been sent or saved.');
    });
    $('signOut').addEventListener('click', function (e) {
      e.preventDefault();
      SGAuth.logout().then(function () { location.reload(); }, err(msg));
    });
    say(msg, SGAuth.result());
    SGAuth.me().then(function (r) { onUser(r.user, r.judge); }, function () { onUser(null, false); });
  }

  // ------------------------------------------------------------ artist: apply for an audition
  window.SGAudition = function () {
    var form = $('auditionForm');
    if (!form) return;
    var msg = $('signMsg'), fmsg = $('formMsg'), blocks = [];

    form.genre.innerHTML = '<option value="">Choose one</option>' + GENRES.map(function (g) { return '<option>' + g + '</option>'; }).join('');
    fetch('data/blocks.json').then(function (r) { return r.json(); }).then(function (b) {
      blocks = b;
      var by = {};
      b.forEach(function (x) { (by[x.district] = by[x.district] || []).push(x.block); });
      form.block.innerHTML = '<option value="">Choose your block</option>' + Object.keys(by).map(function (d) {
        return '<optgroup label="' + esc(d) + '">' + by[d].map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</optgroup>';
      }).join('') + '<option value="Other">Outside these blocks</option>';
      var pre = new URLSearchParams(location.search).get('block');   // arriving from the Directory
      if (pre && b.some(function (x) { return x.block === pre; })) { form.block.value = pre; form.block.dispatchEvent(new Event('change')); }
    });
    form.block.addEventListener('change', function () {
      var b = blocks.filter(function (x) { return x.block === form.block.value; })[0];
      form.panchayat.innerHTML = '<option value="">' + (b ? 'Choose your panchayat' : 'Choose your block first') + '</option>' +
        (b ? b.panchayats.map(function (p) { return '<option>' + esc(p) + '</option>'; }).join('') : '');
      form.panchayat.disabled = !b;
    });

    var user = null;
    function draw(u) {
      user = u;
      show(['stepSign'], !u); show(['who'], !!u);
      if (!u) { show(['stepForm', 'stepDone'], false); return; }
      $('whoName').textContent = who(u);
      SGAuth.api('/auditions/mine').then(function (r) {
        if (r.audition) return done(r.audition);
        if (!form.fullname.value) form.fullname.value = u.name || '';
        show(['stepForm'], true); show(['stepDone'], false);
      }, err(msg));
    }
    function done(a) {
      show(['stepForm'], false); show(['stepDone'], true);
      $('doneStatus').textContent = STATUS[a.status] || a.status;
      $('doneText').textContent = a.status === 'selected' ? 'Congratulations. The Sundargaan team will call you on ' + a.phone + '.'
        : a.status === 'declined' ? 'Thank you for singing for us. You are welcome to apply again next season.'
        : 'Our judges are listening. We will message you on WhatsApp at ' + a.phone + '.';
    }
    signIn(msg, draw);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!user) return say(fmsg, 'Please sign in first.');
      var phone = form.phone.value.replace(/[\s()-]/g, '');
      if (/^\d{10}$/.test(phone)) phone = '+91' + phone;
      var file = form.sample.files[0], link = form.link.value.trim();
      if (form.fullname.value.trim().length < 2) return say(fmsg, 'Please write your name.');
      if (!/^\+\d{10,15}$/.test(phone)) return say(fmsg, 'Please give a WhatsApp number, like +91 98765 43210.');
      if (!form.block.value) return say(fmsg, 'Please choose your block.');
      if (!form.genre.value) return say(fmsg, 'Please choose the kind of song you sing.');
      if (!file && !/^https?:\/\/\S+$/.test(link)) return say(fmsg, 'Please add a recording: a file, or a link to one.');
      if (file && file.size > 25 * 1024 * 1024) return say(fmsg, 'The recording must be under 25 MB. A shorter clip, or a link, works too.');
      if (!form.consent.checked) return say(fmsg, 'Please tick the box to agree.');

      var btn = $('sendBtn'); btn.disabled = true;
      var b = blocks.filter(function (x) { return x.block === form.block.value; })[0];
      var upload = Promise.resolve();
      if (file) {
        var type = file.type || TYPES[(file.name.split('.').pop() || '').toLowerCase()] || '';
        say(fmsg, 'Uploading your recording… Please keep this page open.');
        upload = SGAuth.api('/auditions/recording', { method: 'PUT', type: type, body: file });
      }
      upload.then(function () {
        say(fmsg, 'Sending your application…');
        return SGAuth.api('/auditions', { method: 'POST', json: {
          name: form.fullname.value.trim(), phone: phone,
          district: b ? b.district : null, block: form.block.value, panchayat: form.panchayat.value || null,
          village: form.village.value.trim(), genre: form.genre.value,
          instruments: form.instruments.value.trim(), years: form.years.value === '' ? null : +form.years.value,
          story: form.story.value.trim(), link: link, consent: form.consent.checked
        } });
      }).then(function (r) {
        say(fmsg); done(r.audition);
        scrollTo({ top: $('stepDone').getBoundingClientRect().top + scrollY - 120, behavior: 'smooth' });
      }).catch(err(fmsg)).then(function () { btn.disabled = false; });
    });
  };

  // ------------------------------------------------------------ judges: listen, score, shortlist
  window.SGJudge = function () {
    var list = $('judgeList');
    if (!list) return;
    var msg = $('signMsg'), count = $('judgeCount'), user, rows = [], scores = [], filter = 'all';

    function draw(u, judge) {
      user = u;
      show(['stepSign'], !u); show(['who'], !!u); show(['stepJudge', 'notJudge'], false);
      if (!u) return;
      $('whoName').textContent = who(u);
      if (!judge) { show(['notJudge'], true); return; }
      show(['stepJudge'], true); load();
    }
    function load() {
      say(count, 'Loading applications…');
      SGAuth.api('/judge/auditions').then(function (r) {
        rows = r.auditions; scores = r.scores; paint();
      }, err(count));
    }
    var me = function () { return (user.email || '').toLowerCase(); };
    function paint() {
      var shown = rows.filter(function (a) { return filter === 'all' || a.status === filter; });
      say(count, shown.length + (shown.length === 1 ? ' application' : ' applications') + (filter === 'all' ? '' : ' · ' + STATUS[filter]));
      list.innerHTML = shown.map(function (a) {
        var mine = scores.filter(function (s) { return s.audition_id === a.id && s.judge_email === me(); })[0] || {};
        var all = scores.filter(function (s) { return s.audition_id === a.id && s.score; });
        var avg = all.length ? (all.reduce(function (n, s) { return n + s.score; }, 0) / all.length).toFixed(1) : 'n/a';
        var others = all.filter(function (s) { return s.judge_email !== me(); });
        return '<article class="glass judge-card" data-id="' + a.id + '">' +
          '<div class="judge-top"><div>' +
            '<span class="judge-status s-' + a.status + '">' + esc(STATUS[a.status]) + '</span>' +
            '<h3>' + esc(a.name) + '</h3>' +
            '<p class="place">' + esc([a.village, a.panchayat, a.block, a.district].filter(Boolean).join(', ')) + '</p>' +
            '<p class="place">' + esc(a.genre) + (a.instruments ? ' · ' + esc(a.instruments) : '') + (a.years != null ? ' · ' + a.years + ' years singing' : '') + '</p>' +
          '</div><div class="judge-avg"><b>' + avg + '</b><small>' + all.length + (all.length === 1 ? ' judge' : ' judges') + '</small></div></div>' +
          (a.story ? '<p class="judge-story">' + esc(a.story) + '</p>' : '') +
          '<div class="judge-media" data-type="' + esc(a.sample_type || '') + '">' +
            (a.has_sample ? '<button class="btn ghost" type="button" data-listen>Play recording</button>' : '') +
            (a.sample_url ? '<a class="btn ghost" href="' + esc(a.sample_url) + '" target="_blank" rel="noopener noreferrer">Open link ↗</a>' : '') +
          '</div>' +
          '<div class="judge-contact"><a href="https://wa.me/' + esc(a.phone.replace(/\D/g, '')) + '" target="_blank" rel="noopener noreferrer">' + esc(a.phone) + '</a>' +
            (a.email ? ' · <a href="mailto:' + esc(a.email) + '">' + esc(a.email) + '</a>' : '') +
            ' · applied ' + new Date(a.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + '</div>' +
          '<div class="judge-mine">' +
            '<div class="judge-scale" aria-label="Your score out of 10">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
              return '<button type="button" class="chip" data-score="' + n + '" aria-pressed="' + (mine.score === n) + '">' + n + '</button>'; }).join('') + '</div>' +
            '<div class="chips">' + [['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']].map(function (d) {
              return '<button type="button" class="chip" data-decision="' + d[0] + '" aria-pressed="' + (mine.decision === d[0]) + '">' + d[1] + '</button>'; }).join('') + '</div>' +
            '<textarea rows="2" maxlength="1000" placeholder="Your note for the other judges">' + esc(mine.note || '') + '</textarea>' +
            '<div class="join-row"><button class="btn" type="button" data-save>Save my score</button>' +
              '<select data-status aria-label="Status">' + Object.keys(STATUS).map(function (k) {
                return '<option value="' + k + '"' + (a.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>'; }).join('') + '</select>' +
              '<span class="join-msg" data-msg></span></div>' +
          '</div>' +
          (others.length ? '<ul class="judge-others">' + others.map(function (s) {
            return '<li><b>' + esc(s.judge_name || 'Judge') + '</b> ' + s.score + '/10' + (s.decision ? ' · ' + s.decision : '') + (s.note ? ': ' + esc(s.note) : '') + '</li>'; }).join('') + '</ul>' : '') +
        '</article>';
      }).join('') || '<p class="count">Nothing here yet.</p>';
    }

    list.addEventListener('click', function (e) {
      var card = e.target.closest('.judge-card'); if (!card) return;
      var id = card.dataset.id, m = card.querySelector('[data-msg]'), t = e.target;
      if (t.dataset.score || t.dataset.decision) {
        var key = t.dataset.score ? 'score' : 'decision';
        card.querySelectorAll('[data-' + key + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
        return;
      }
      if (t.hasAttribute('data-listen')) {
        var box = t.parentNode;
        var media = document.createElement(/^video\//.test(box.dataset.type) ? 'video' : 'audio');
        media.controls = true; media.preload = 'metadata';
        media.setAttribute('controlsList', 'nodownload');
        media.src = SGAuth.url('/judge/recording/' + id);    // the server checks this is a judge
        media.onerror = function () { say(m, 'The recording could not be played.'); };
        box.replaceChild(media, t); media.play().catch(function () {});
        return;
      }
      if (t.hasAttribute('data-save')) {
        var on = function (k) { var b = card.querySelector('[data-' + k + '][aria-pressed="true"]'); return b ? b.dataset[k] : null; };
        var score = on('score');
        if (!score) return say(m, 'Choose a score first.');
        say(m, 'Saving…');
        SGAuth.api('/judge/scores/' + id, { method: 'PUT', json: {
          score: +score, decision: on('decision'), note: card.querySelector('textarea').value.trim()
        } }).then(function () { say(m, 'Saved.'); load(); }, err(m));
      }
    });
    list.addEventListener('change', function (e) {
      if (!e.target.hasAttribute('data-status')) return;
      var card = e.target.closest('.judge-card'), m = card.querySelector('[data-msg]');
      SGAuth.api('/judge/auditions/' + card.dataset.id, { method: 'PATCH', json: { status: e.target.value } })
        .then(function () { say(m, 'Status changed.'); load(); }, err(m));
    });
    $('judgeFilter').addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      filter = b.dataset.filter;
      this.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      paint();
    });
    signIn(msg, draw);
  };
})();
