/* Members and donations on the home page (#join). index.html calls SGMembers() on every arrival.

   SET-UP: fill in CONFIG below. While a value is empty, that part shows an "opens soon" message
   and nothing is sent anywhere.

   Member accounts use Supabase (supabase.com), which covers all three ways in:
     - email and password
     - Google: Supabase dashboard → Authentication → Providers → Google (needs a Google Cloud OAuth client)
     - WhatsApp: Authentication → Providers → Phone, with Twilio and the WhatsApp channel switched on
   Add the site's address under Authentication → URL Configuration → Redirect URLs.
   supabaseKey is the project's public "anon" key, which is safe to publish; never put the service key here.

   Donations: a UPI ID opens the payer's UPI app on phones; a payment page link (Razorpay, Instamojo…)
   is used on computers, or everywhere when there is no UPI ID. The amount is passed to both. */
(function () {
  var CONFIG = {
    supabaseUrl: '',          // e.g. https://abcdefgh.supabase.co
    supabaseKey: '',          // the public anon key
    upiId: '',                // e.g. sundargaan@okaxis
    upiName: 'Sundargaan',
    donateLink: ''            // e.g. https://rzp.io/l/sundargaan
  };
  var LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  var client, loading;

  function db() {                                   // the Supabase client, loaded only when needed
    if (client) return Promise.resolve(client);
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseKey) return Promise.reject(new Error('off'));
    loading = loading || new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = LIB; s.onload = ok; s.onerror = fail;
      document.head.appendChild(s);
    }).then(function () {
      client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, { auth: { flowType: 'pkce' } });
      return client;
    });
    return loading;
  }

  window.SGMembers = function () {
    var $ = function (id) { return document.getElementById(id); };
    var form = $('loginForm');
    if (!form) return;
    var msg = $('loginMsg'), mode = 'login', phone = '';
    function say(el, t) { el.textContent = t || ''; }
    function soon(what) { say(msg, what + ' opens soon. Nothing has been sent or saved.'); }
    function oops(e) { say(msg, (e && e.message) || 'Something went wrong. Please try again.'); }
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
      if (on) {
        var m = user.user_metadata || {};
        $('memberName').textContent = m.full_name || m.name || user.email || user.phone || 'member';
        say(msg);
      }
    }
    db().then(function (c) {
      c.auth.getSession().then(function (r) { show(r.data.session && r.data.session.user); });
      var sub = c.auth.onAuthStateChange(function (_, s) {
        if (!form.isConnected) { sub.data.subscription.unsubscribe(); return; }
        show(s && s.user);
      });
    }, function () {});

    // ---- email and password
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
      var email = form.email.value.trim(), pass = form.password.value;
      if (!form.email.validity.valid || !email) return say(msg, 'Please enter your email.');
      if (pass.length < 8) return say(msg, 'The password needs at least 8 characters.');
      db().then(function (c) {
        say(msg, mode === 'signup' ? 'Creating your account…' : 'Logging in…');
        var go = mode === 'signup'
          ? c.auth.signUp({ email: email, password: pass, options: { emailRedirectTo: location.origin + location.pathname } })
          : c.auth.signInWithPassword({ email: email, password: pass });
        return go.then(function (r) {
          if (r.error) return oops(r.error);
          form.password.value = '';
          if (mode === 'signup' && !r.data.session) say(msg, 'Almost there: open the link we sent to ' + email + '.');
        });
      }, function () { form.password.value = ''; soon('Member login'); }).catch(oops);
    });

    // ---- Google and WhatsApp
    form.querySelectorAll('[data-via]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.via === 'WhatsApp') { step('stepPhone'); form.phone.focus(); return; }
        db().then(function (c) {
          say(msg, 'Opening Google…');
          return c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })
            .then(function (r) { if (r.error) oops(r.error); });
        }, function () { soon('Google sign-in'); }).catch(oops);
      });
    });
    $('backEmail').addEventListener('click', function (e) {
      e.preventDefault(); phone = ''; $('codeRow').hidden = true; $('phoneBtn').textContent = 'Send code'; step('stepEmail');
    });
    $('phoneBtn').addEventListener('click', function () {
      if (!phone) {                                   // first press: send the code
        var n = form.phone.value.replace(/[\s()-]/g, '');
        if (/^\d{10}$/.test(n)) n = '+91' + n;        // a plain Indian mobile number
        if (!/^\+\d{10,15}$/.test(n)) return say(msg, 'Please enter your WhatsApp number with the country code, like +91 98765 43210.');
        db().then(function (c) {
          say(msg, 'Sending a code to your WhatsApp…');
          return c.auth.signInWithOtp({ phone: n, options: { channel: 'whatsapp' } }).then(function (r) {
            if (r.error) return oops(r.error);
            phone = n; $('codeRow').hidden = false; $('phoneBtn').textContent = 'Verify';
            form.code.focus(); say(msg, 'Code sent to ' + n + ' on WhatsApp.');
          });
        }, function () { soon('WhatsApp sign-in'); }).catch(oops);
        return;
      }
      var code = form.code.value.trim();               // second press: check the code
      if (!/^\d{6}$/.test(code)) return say(msg, 'Please enter the 6-digit code.');
      db().then(function (c) {
        say(msg, 'Checking…');
        return c.auth.verifyOtp({ phone: phone, token: code, type: 'sms' }).then(function (r) {
          if (r.error) return oops(r.error);
          form.code.value = ''; phone = ''; $('codeRow').hidden = true; $('phoneBtn').textContent = 'Send code';
        });
      }).catch(oops);
    });
    $('logout').addEventListener('click', function () {
      db().then(function (c) { return c.auth.signOut(); }).then(function () { show(null); step('stepEmail'); }, oops);
    });

    // ---- donations
    var amount = 1000, field = $('amount'), btn = $('donateBtn'), dmsg = $('donateMsg');
    var chips = $('amounts').querySelectorAll('.chip');
    function set(n, typed) {
      amount = n;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(!typed && +c.dataset.amount === n)); });
      if (!typed) field.value = '';
      btn.textContent = n >= 50 ? 'Donate ₹' + n.toLocaleString('en-IN') : 'Donate';
      say(dmsg);
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { set(+c.dataset.amount); }); });
    field.addEventListener('input', function () { set(Math.floor(+field.value) || 0, true); });
    $('donateForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (amount < 50) return say(dmsg, 'Please choose an amount of ₹50 or more.');
      var rupees = '₹' + amount.toLocaleString('en-IN');
      var phoneLike = matchMedia('(pointer: coarse)').matches;
      if (CONFIG.upiId && (phoneLike || !CONFIG.donateLink)) {
        if (phoneLike) {
          location.href = 'upi://pay?pa=' + encodeURIComponent(CONFIG.upiId) + '&pn=' + encodeURIComponent(CONFIG.upiName) +
            '&am=' + amount + '&cu=INR&tn=' + encodeURIComponent('Donation to Sundargaan');
        }
        return say(dmsg, 'Pay ' + rupees + ' to UPI ID ' + CONFIG.upiId + ' from any UPI app. Thank you.');
      }
      if (CONFIG.donateLink) {
        window.open(CONFIG.donateLink + (CONFIG.donateLink.indexOf('?') < 0 ? '?' : '&') + 'amount=' + amount, '_blank', 'noopener');
        return say(dmsg, 'The payment page opened in a new tab. Thank you.');
      }
      say(dmsg, 'Online donations open soon. Thank you for wanting to give ' + rupees + '.');
    });
  };
})();
