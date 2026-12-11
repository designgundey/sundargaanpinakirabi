/* The interactive hero: flowing water and drifting clouds on the picture, and the 19 block dots.
   Used by the home page and the Directory. A page calls SGHero() after its hero markup:
   <header class="hero"> with <img>, <canvas id="water"> and <div class="pins" id="pins">. */
window.SGHero = function () {
/* Slow, gentle flow on the rivers only. The static <img> stays underneath as the fallback. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = document.getElementById('water');
  var gl = canvas.getContext('webgl', { premultipliedAlpha: false });
  if (!gl) return;

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision mediump float;',
    'uniform sampler2D img;uniform vec2 res,off,size;uniform float t;',
    // water = blue/lilac/teal, not green trees, not orange logo/roots, not black sky
    'float water(vec3 c){float l=dot(c,vec3(.3,.59,.11));',
    ' return smoothstep(-.04,.1,c.b-c.g*.75)*smoothstep(.12,.3,l);}',
    // soft value noise for the night clouds
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+7.;a*=.5;}return v;}',
    'void main(){',
    ' vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);',
    ' vec2 uv=(px-off)/size;',
    ' vec3 base=texture2D(img,uv).rgb;',
    ' vec2 d=vec2(sin(uv.y*38.+t*.55+sin(uv.x*11.+t*.2)*2.2),',
    '             cos(uv.x*31.-t*.45+sin(uv.y*9.-t*.15)*2.4))*.0048;',
    ' d+=vec2(sin(uv.y*90.+uv.x*20.+t*1.1),cos(uv.x*80.-t*1.))*.0013;',
    ' vec3 moved=texture2D(img,uv+d).rgb;',
    ' float m=water(base)*water(moved)*smoothstep(.45,.55,uv.y);',
    ' float shimmer=1.+.1*sin(uv.x*60.+uv.y*25.-t*.9)*sin(uv.y*45.+t*.6);',
    ' vec3 col=mix(base,moved*shimmer,m);',
    // clouds: two layers drifting across the sky, fading out before the logo
    ' vec2 cp=vec2(uv.x*size.x/size.y,uv.y);',
    // organic motion: the clouds are bent by a slow second noise, so they billow and change shape as they drift
    ' vec2 bend=vec2(noise(cp*2.3+vec2(-t*.03,t*.017)),noise(cp*2.3+vec2(5.2-t*.024,1.3-t*.02)))-.5;',
    ' bend+=(vec2(noise(cp*5.1+vec2(t*.05,-t*.04)),noise(cp*5.1+vec2(9.-t*.045,t*.05)))-.5)*.45;',
    ' cp+=bend*.22;',
    ' cp.y+=sin(t*.05+cp.x*1.7)*.012;',
    // minus t on x: the clouds travel from left to right, the nearer layer a little faster
    // smaller, more numerous clouds with lower thresholds, so they spread across the whole sky
    ' float c1=smoothstep(.34,.74,fbm(cp*vec2(3.1,5.2)+vec2(-t*.034,t*.009)));',
    ' float c2=smoothstep(.4,.8,fbm(cp*vec2(5.2,8.6)+vec2(-t*.055+4.,2.-t*.013)));',
    // sky = the dark area down to the mangroves, minus a soft oval kept clear around the logo
    ' float sky=1.-smoothstep(.36,.52,uv.y);',
    ' sky*=1.-smoothstep(.05,.2,dot(base,vec3(.3,.59,.11)));',
    ' sky*=smoothstep(.9,1.6,length((uv-vec2(.51,.45))/vec2(.15,.17)));',
    ' col+=(vec3(.4,.36,.54)*c1*.52+vec3(.58,.48,.44)*c2*.28)*sky;',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {}; ['res', 'off', 'size', 't'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  var img = new Image();
  var pic = document.querySelector('.hero > img');                  // the page's own hero picture (the Directory uses its own)
  img.src = (pic && pic.getAttribute('src')) || 'img/hero.png';
  img.onload = function () {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);

    var heroImg = document.querySelector('.hero > img');   // the picture itself, not the logo in the top bar
    function resize() {
      var dpr = Math.min(devicePixelRatio || 1, 2);
      var W = canvas.clientWidth * dpr, H = canvas.clientHeight * dpr;
      canvas.width = W; canvas.height = H;
      gl.viewport(0, 0, W, H);
      // match the img's object-fit: cover + object-position
      var pos = getComputedStyle(heroImg).objectPosition.split(' ').map(parseFloat);
      var s = Math.max(W / img.width, H / img.height);
      var dw = img.width * s, dh = img.height * s;
      gl.uniform2f(U.res, W, H);
      gl.uniform2f(U.size, dw, dh);
      gl.uniform2f(U.off, (W - dw) * pos[0] / 100, (H - dh) * pos[1] / 100);
    }
    resize();
    addEventListener('resize', resize);

    var visible = true, start = performance.now() - Math.random() * 3000000;   // random starting point, so the sky is different on every visit
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
    function frame(now) {
      if (!canvas.isConnected) { removeEventListener('resize', resize); return; }   // left the home page: stop drawing
      if (visible) {
        gl.uniform1f(U.t, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    canvas.classList.add('on');
  };
})();

/* Artist pins on the hero. Each spot is a place on the picture (as a fraction of its width and height),
   so the pins stay on their islands however the picture is cropped to the window. */
(function () {
  var hero = document.querySelector('.hero'), img = hero.querySelector(':scope > img'), box = document.getElementById('pins');
  var IW = +img.dataset.iw || 1671, IH = +img.dataset.ih || 941;   // size of the hero picture (img/hero.png unless the page says otherwise)
  // Nineteen dots, one for each of the 19 community development blocks of the Indian Sundarbans.
  // Each entry: block, district, then where its dot stands on the picture (x, y, line height).
  // The picture is an illustration, not a map, so the places are chosen to spread across the islands.
  var BLOCKS = [
    ['Hingalganj', 'North 24 Parganas', .29, .69, 112],
    ['Hasnabad', 'North 24 Parganas', .2, .56, 96],
    ['Haroa', 'North 24 Parganas', .07, .61, 78],
    ['Minakhan', 'North 24 Parganas', .13, .73, 84],
    ['Sandeshkhali-I', 'North 24 Parganas', .34, .58, 74],
    ['Sandeshkhali-II', 'North 24 Parganas', .25, .87, 70],
    ['Canning-I', 'South 24 Parganas', .05, .84, 64],
    ['Canning-II', 'South 24 Parganas', .16, .92, 58],
    ['Basanti', 'South 24 Parganas', .4, .85, 82],
    ['Gosaba', 'South 24 Parganas', .53, .81, 70],
    ['Joynagar-I', 'South 24 Parganas', .47, .94, 56],
    ['Joynagar-II', 'South 24 Parganas', .62, .91, 62],
    ['Kultali', 'South 24 Parganas', .63, .71, 104],
    ['Mathurapur-I', 'South 24 Parganas', .71, .61, 84],
    ['Mathurapur-II', 'South 24 Parganas', .76, .81, 78],
    ['Patharpratima', 'South 24 Parganas', .85, .69, 108],
    ['Kakdwip', 'South 24 Parganas', .83, .88, 60],
    ['Namkhana', 'South 24 Parganas', .91, .57, 80],
    ['Sagar', 'South 24 Parganas', .95, .76, 72]
  ];

  function place() {
    if (!box.isConnected) { removeEventListener('resize', place); return; }
    var top = img.offsetTop;                                // the picture may start lower than the top of the hero (the Directory keeps room for its heading)
    var W = img.clientWidth || hero.clientWidth, H = img.clientHeight || hero.clientHeight, s = Math.max(W / IW, H / IH), dw = IW * s, dh = IH * s;
    var pos = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
    var ox = (W - dw) * pos[0] / 100, oy = top + (H - dh) * pos[1] / 100;
    box.querySelectorAll('.pin:not(.gp-pin)').forEach(function (p) {
      var x = ox + p.dataset.x * dw, y = oy + p.dataset.y * dh;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.dotX = x; p.dotY = y - parseFloat(p.style.getPropertyValue('--h'));   // where this pin's dot is, for the hover hand-over below
      p.hidden = x < 40 || x > W - 40 || y > top + H - 20;  // off the edge of the window
      var cols = +getComputedStyle(p.querySelector('.pin-label')).getPropertyValue('--cols') || 1;
      p.classList.toggle('flip', x > W - 390);   // near the right edge: the cards open to the left
    });
  }

  var NOTE = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M6 12.2V3.2l7-1.5v8.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4.2" cy="12.2" r="1.9" fill="currentColor"/><circle cx="11.2" cy="10.5" r="1.9" fill="currentColor"/></svg>';

  Promise.all([SG.people(), SG.load(), fetch('data/blocks.json').then(function (x) { return x.json(); })]).then(function (r) {
    var gp = {};                                           // how many gram panchayats each block has
    r[2].forEach(function (b) { gp[b.block] = b.panchayats.length; });
    function dir(block) { return 'archive.html#' + block.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }   // that block in the Artist Directory
    var sings = {}, by = {};
    r[1].forEach(function (s) { sings[s.artist] = (sings[s.artist] || 0) + 1; });   // how many songs each artist has
    r[0].forEach(function (a) { (by[a.block] = by[a.block] || []).push(a); });   // artists grouped by their block

    // One dot per block. A block with artists steps through them; a block with none says so.
    var groups = BLOCKS.map(function (b) { return { title: b[0], district: b[1], spot: [b[2], b[3], b[4]], list: by[b[0]] || [] }; });

    box.innerHTML = groups.map(function (grp, i) {
      var sp = grp.spot;
      return '<div class="pin' + (grp.list.length ? '' : ' empty') + '" tabindex="0" data-x="' + sp[0] + '" data-y="' + sp[1] + '" style="--h:' + sp[2] + 'px;--d:' + (i * .07).toFixed(2) + 's" aria-label="' + SG.esc(grp.title) + '">' +
        '<a class="dot" href="' + dir(grp.title) + '" aria-label="' + SG.esc(grp.title) + ' block in the Directory"></a>' +     // the dot itself opens this block in the Directory
        '<span class="pin-name" aria-hidden="true">' + SG.esc(grp.title) + '</span>' +     // the block's name, always shown just above its dot
        '<span class="pin-now">' + SG.icons.eq + '<b class="pin-place">' + SG.esc(grp.title) + '</b><span>playing now</span></span>' +     // shown while an artist from this village is playing
        // one card per artist; a village with many artists shows them in two columns
        // one card at a time; with several people, arrows at the top left step through them
        '<div class="pin-label" style="--cols:1">' +
          '<div class="pin-head">' +
            (grp.list.length > 1 ? '<span class="pin-arrows"><button class="pin-prev" aria-label="Previous person">‹</button><button class="pin-next" aria-label="Next person">›</button></span>' : '') +
            '<a class="pin-dir" href="' + dir(grp.title) + '"><b>' + SG.esc(grp.title) + '</b><small>' + (gp[grp.title] || 0) + ' panchayats · Directory →</small></a>' +
            (grp.list.length > 1 ? '<small class="pin-count"></small>' : '') +
          '</div>' +
          '<div class="pin-list">' +
          (grp.list.length ? '' : '<a class="pin-none" href="' + dir(grp.title) + '"><b>' + SG.esc(grp.title) + ' block</b><small>' + SG.esc(grp.district) + '</small><p>' + (gp[grp.title] || 0) + ' gram panchayats. No artists listed here yet.</p><span class="pin-go">Open in the Directory →</span></a>') +
          grp.list.map(function (a, n) {
            // the play button plays; the rest of the card opens the artist's profile
            return '<a class="pin-row" data-name="' + SG.esc(a.name) + '" data-village="' + SG.esc(a.village.split(',')[0].trim()) + '" style="--i:' + n + '" href="artists.html?artist=' + encodeURIComponent(a.name) + '">' +
              '<img loading="lazy" src="' + SG.esc(SG.photo(a.image, 320, 320)) + '" alt="">' +
              // name, location, type of song (then the play button)
              '<span class="pin-text"><b>' + SG.esc(a.name) + '</b>' +
              '<small class="where">' + SG.esc(a.village) + (a.block && a.block !== a.village ? ', ' + SG.esc(a.block) : '') + '</small>' +
              '<small class="kind">' + SG.esc(SG.label(a.genre)) + '</small></span>' +
              // play button with the number of songs listed beside it
              '<span class="pin-foot">' +
                (sings[a.name] ? '<span class="pin-play" role="button" tabindex="0" data-artist-row="' + SG.esc(a.name) + '" aria-label="Play ' + SG.esc(a.name) + '">' + SG.icons.play + '</span>' : '') +
                '<small>' + (sings[a.name] ? sings[a.name] + (sings[a.name] === 1 ? ' song' : ' songs') : 'No songs yet') + '</small>' +
              '</span>' +
              '</a>';
          }).join('') + '</div>' +
        '</div>' +
        '</div>';
    }).join('');
    place();
    addEventListener('resize', place);

    // Moving from one dot to another: an open card can lie over a neighbouring dot and keep itself open.
    // So as soon as the pointer is on a dot, every other pin's card is closed and let go of.
    hero.addEventListener('mousemove', function (e) {
      if (!box.isConnected) return;
      var b = hero.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top, over = null;
      var pins = box.querySelectorAll('.pin');
      pins.forEach(function (p) { if (!p.hidden && Math.hypot(mx - p.dotX, my - p.dotY) < 22) over = p; });
      pins.forEach(function (p) { p.classList.toggle('mute', !!over && p !== over); });
      if (over && document.activeElement && document.activeElement !== document.body && !over.contains(document.activeElement)) document.activeElement.blur();
    });

    // Show one person's card in a pin, and update the "2 / 11" counter
    function show(p, at) {
      var rows = p.querySelectorAll('.pin-row'), count = p.querySelector('.pin-count');
      p.dataset.at = at;
      rows.forEach(function (row, i) { row.classList.toggle('show', i === at); });
      if (count) count.textContent = (at + 1) + ' / ' + rows.length;
    }
    box.querySelectorAll('.pin').forEach(function (p) {
      show(p, 0);
      // Leaving the spot closes its card. A click inside (an arrow, say) leaves keyboard focus behind,
      // which would otherwise hold the card open, so the focus is dropped on the way out.
      p.addEventListener('mouseleave', function () { if (p.contains(document.activeElement)) document.activeElement.blur(); });
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.pin-prev, .pin-next'); if (!b) return;
      var p = b.closest('.pin'), n = p.querySelectorAll('.pin-row').length;
      show(p, ((+p.dataset.at || 0) + (b.classList.contains('pin-next') ? 1 : -1) + n) % n);
    });

    // Every few seconds the tag swaps between "<place> playing now" and "<artist> playing now"
    var turn = 0, swap = setInterval(function () {
      if (!box.isConnected) { clearInterval(swap); return; }
      turn = 1 - turn;
      box.querySelectorAll('.pin.live').forEach(function (p) {
        var t = p.querySelector('.pin-place');
        t.classList.add('off');
        setTimeout(function () { t.textContent = turn ? p.dataset.artist : p.dataset.place; t.classList.remove('off'); }, 350);
      });
    }, 2800);

    // "Playing now": tag the dot of the village whose artist is playing, and bring that artist's card forward
    SG.on(function (now, playing) {
      if (!box.isConnected) return;
      var singer = playing && r[1][now] ? r[1][now].artist : null;
      box.querySelectorAll('.pin').forEach(function (p) {
        var live = false;
        p.querySelectorAll('.pin-row').forEach(function (row, i) {
          var on = row.dataset.name === singer, btn = row.querySelector('.pin-play');
          if (on && !row.classList.contains('current')) show(p, i);
          if (on) {                        // the tag alternates between the place and the artist
            p.dataset.place = row.dataset.village;   // the artist's own village, also for the shared "Other villages" dot
            p.dataset.artist = row.dataset.name;
            p.querySelector('.pin-place').textContent = row.dataset.village;
          }
          row.classList.toggle('current', on);
          if (btn) btn.innerHTML = on ? SG.icons.pause : SG.icons.play;
          if (on) live = true;
        });
        p.classList.toggle('live', live);
      });
    });
    SG.paint();
  });
})();
};
