/* Members and donations (#join, now on the Archive page). archive.html calls SGMembers() on every arrival.

   Sign-in runs on Sundargaan's own server (server/ in this folder, deployed to the VPS).
   CONFIG.apiUrl is that server's address. While it is empty, sign-in shows an "opens soon" message
   and nothing is sent anywhere. On this computer it points at the local test server (node server/server.js).

   Google is the way in for now. Email and WhatsApp sign-in stay as "opens soon" until a mail and
   WhatsApp sender are chosen.

   Donations: a UPI ID opens the payer's UPI app on phones; a payment page link (Razorpay, Instamojo…)
   is used on computers, or everywhere when there is no UPI ID. The amount is passed to both. */
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var CONFIG = {
    apiUrl: local ? 'http://localhost:8787' : '',   // live: e.g. https://api.sundargaan.in, once the VPS is set up
    upiId: '',                                      // e.g. sundargaan@okaxis
    upiName: 'Sundargaan',
    donateLink: ''                                  // e.g. https://rzp.io/l/sundargaan
  };

  // Calls to the Sundargaan server. Rejects with a readable message.
  function api(path, opts) {
    opts = opts || {};
    if (!CONFIG.apiUrl) return Promise.reject(new Error('off'));
    var headers = {};
    if (opts.json) headers['Content-Type'] = 'application/json';
    if (opts.type) headers['Content-Type'] = opts.type;
    return fetch(CONFIG.apiUrl + path, {
      method: opts.method || 'GET', credentials: 'include', headers: headers,
      body: opts.json ? JSON.stringify(opts.json) : opts.body
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
        return d;
      });
    }, function () { throw new Error('Could not reach Sundargaan. Please check your internet and try again.'); });
  }

  // Shared with the audition and judge pages (js/auditions.js)
  window.SGAuth = {
    on: function () { return !!CONFIG.apiUrl; },
    api: api,
    url: function (path) { return CONFIG.apiUrl + path; },
    me: function () { return api('/me'); },               // { user: {name, email, picture} | null, judge }
    google: function () {                                 // leaves the page; Google sends the person back here
      if (!CONFIG.apiUrl) return false;
      location.href = CONFIG.apiUrl + '/auth/google?next=' + encodeURIComponent(location.href.split('#')[0]);
      return true;
    },
    logout: function () { return api('/auth/logout', { method: 'POST' }); },
    // What Google sign-in left in the address: a message to show, or ''
    result: function () {
      var h = location.hash, t = h === '#signin-failed' ? 'Google sign-in did not finish. Please try again.'
        : h === '#signin-off' ? 'Google sign-in opens soon. Nothing has been sent or saved.' : '';
      if (t) history.replaceState(null, '', location.pathname + location.search);
      return t;
    }
  };

  /* Donations: wires any donate form (the box on the Directory page, and the top-bar popup).
     The form needs .chip buttons with data-amount, an input named "amount", a submit button and a .join-msg line. */
  window.SGDonate = function (form) {
    if (!form || form.dataset.wired) return;
    form.dataset.wired = '1';
    var amount = 1000, field = form.querySelector('[name="amount"]'), btn = form.querySelector('[type="submit"]'), dmsg = form.querySelector('.join-msg');
    var chips = form.querySelectorAll('.chip[data-amount]');
    var live = !!(CONFIG.upiId || CONFIG.donateLink), SOON = 'Will start taking donations shortly';
    function say(t) { dmsg.textContent = t || ''; }
    function set(n, typed) {
      amount = n;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(!typed && +c.dataset.amount === n)); });
      if (!typed) field.value = '';
      btn.textContent = !live ? SOON : n >= 50 ? 'Donate ₹' + n.toLocaleString('en-IN') : 'Donate';
      say();
    }
    // Until a UPI ID or payment link is set in CONFIG, the button says so instead of asking for money
    if (!live) { btn.textContent = SOON; btn.disabled = true; btn.classList.add('soon-btn'); }
    chips.forEach(function (c) { c.addEventListener('click', function () { set(+c.dataset.amount); }); });
    field.addEventListener('input', function () { set(Math.floor(+field.value) || 0, true); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (amount < 50) return say('Please choose an amount of ₹50 or more.');
      var rupees = '₹' + amount.toLocaleString('en-IN');
      var phoneLike = matchMedia('(pointer: coarse)').matches;
      if (CONFIG.upiId && (phoneLike || !CONFIG.donateLink)) {
        if (phoneLike) {
          location.href = 'upi://pay?pa=' + encodeURIComponent(CONFIG.upiId) + '&pn=' + encodeURIComponent(CONFIG.upiName) +
            '&am=' + amount + '&cu=INR&tn=' + encodeURIComponent('Donation to Sundargaan');
        }
        return say('Pay ' + rupees + ' to UPI ID ' + CONFIG.upiId + ' from any UPI app. Thank you.');
      }
      if (CONFIG.donateLink) {
        window.open(CONFIG.donateLink + (CONFIG.donateLink.indexOf('?') < 0 ? '?' : '&') + 'amount=' + amount, '_blank', 'noopener');
        return say('The payment page opened in a new tab. Thank you.');
      }
      say('Online donations open soon. Thank you for wanting to give ' + rupees + '.');
    });
  };

  window.SGMembers = function () {
    var $ = function (id) { return document.getElementById(id); };
    var form = $('loginForm');
    if (!form) return;
    var msg = $('loginMsg'), mode = 'login';
    function say(el, t) { el.textContent = t || ''; }
    function soon(what) { say(msg, what + ' opens soon. Nothing has been sent or saved. You can use Google for now.'); }
    function step(id) {
      ['stepEmail', 'stepPhone'].forEach(function (s) { $(s).hidden = s !== id; });
      $('joinAlt').hidden = id !== 'stepEmail';
      say(msg);
    }

    // ---- signed in or not
    function show(user) {
      if (!form.isConnected) return;
      var on = !!user;
      $('memberOn').hidden = !on;
      $('stepEmail').hidden = on; $('stepPhone').hidden = true; $('joinAlt').hidden = on;
      $('loginTitle').textContent = on ? 'Welcome back' : (mode === 'signup' ? 'Become a member' : 'Member login');
      if (on) { $('memberName').textContent = user.name || user.email || 'member'; say(msg); }
    }
    var back = SGAuth.result();
    if (back) { say(msg, back); $('join').scrollIntoView(); }
    SGAuth.me().then(function (r) { show(r.user); }, function () {});

    // ---- email and password (not yet)
    $('joinNew').addEventListener('click', function (e) {
      e.preventDefault();
      mode = mode === 'login' ? 'signup' : 'login';
      $('emailBtn').textContent = mode === 'signup' ? 'Create account' : 'Log in';
      this.textContent = mode === 'signup' ? '← I already have an account' : 'Become a member →';
      form.password.autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
      $('loginTitle').textContent = mode === 'signup' ? 'Become a member' : 'Member login';
      say(msg);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('stepEmail').hidden) return;
      form.password.value = '';
      soon('Email login');
    });

    // ---- Google, and WhatsApp (not yet)
    form.querySelectorAll('[data-via]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.via === 'WhatsApp') { step('stepPhone'); form.phone.focus(); return; }
        if (SGAuth.google()) say(msg, 'Opening Google…'); else soon('Google sign-in');
      });
    });
    $('backEmail').addEventListener('click', function (e) { e.preventDefault(); step('stepEmail'); });
    $('phoneBtn').addEventListener('click', function () { soon('WhatsApp sign-in'); });
    $('logout').addEventListener('click', function () {
      SGAuth.logout().then(function () { show(null); step('stepEmail'); }, function (e) { say(msg, e.message); });
    });

    SGDonate($('donateForm'));
  };
})();
