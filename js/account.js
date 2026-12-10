/* Account dashboard. Authentication remains server-side; this only presents the
   signed-in user's Google profile and the access already granted by the API. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { var d = document.createElement('div'); d.textContent = v == null ? '' : String(v); return d.innerHTML; };
  var labels = { submitted: 'Received', shortlisted: 'Shortlisted', selected: 'Selected', declined: 'Not this time' };
  function message(t) { $('accountMessage').textContent = t || ''; }
  function card(title, copy, href, action) {
    return '<article class="account-action"><span class="eyebrow">' + esc(title) + '</span><p>' + esc(copy) + '</p>' +
      '<a class="btn ghost" href="' + href + '">' + esc(action) + '</a></article>';
  }
  function draw(user, judge, audition) {
    $('accountLoading').hidden = true;
    if (!user) { $('accountGuest').hidden = false; return; }
    $('accountPage').hidden = false;
    $('profileName').textContent = user.name || user.email || 'Sundargaan member';
    $('profileEmail').textContent = user.email || '';
    var image = $('profilePicture');
    if (user.picture) { image.src = user.picture; image.alt = (user.name || 'Your') + ' profile photo'; }
    else { image.hidden = true; }
    var html = audition ? card('Your audition', labels[audition.status] || audition.status,
      audition.status === 'selected' ? 'The Sundargaan team will contact you on WhatsApp.' : 'Check your application and its current progress.', 'audition.html', 'View audition')
      : card('Share your voice', 'Start an audition whenever you are ready. You can save it only when you send it.', 'audition.html', 'Start audition');
    if (judge) html += card('Judge workspace', 'Review recordings and add your scores for the current auditions.', 'judge.html', 'Open workspace');
    html += card('Explore the archive', 'Listen to the voices, songs and stories of the Sundarbans.', 'archive.html', 'Visit archive');
    $('accountActions').innerHTML = html;
  }
  $('accountGoogle').addEventListener('click', function () { if (SGAuth.google()) message('Opening Google…'); });
  $('accountLogout').addEventListener('click', function () {
    $('accountLogout').disabled = true;
    SGAuth.logout().then(function () { location.replace('account.html'); }, function (e) { $('accountLogout').disabled = false; alert(e.message); });
  });
  SGAuth.me().then(function (r) {
    if (!r.user) return draw(null, false, null);
    SGAuth.api('/auditions/mine').then(function (a) { draw(r.user, r.judge, a.audition); }, function () { draw(r.user, r.judge, null); });
  }, function () { $('accountLoading').hidden = true; $('accountGuest').hidden = false; message('We could not reach Sundargaan. Please try again.'); });
})();
